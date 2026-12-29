'use client';

import React, { useContext } from 'react';
import { useIsActiveIndex } from '~/core/utils/activeIndexStore';
import { ComboboxItemContext, ComboboxItemStateContext } from '../contexts/ComboboxPrimitiveContext';
import Primitive from '../../Primitive';
import Floater from '../../Floater';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { useComboboxGroupContext } from '../contexts/ComboboxGroupContext';
import { getItemText, markAsComboboxItemPart } from '../utils/itemLabels';
import { ComboboxRowContext } from '../contexts/ComboboxRowContext';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';

export interface ComboboxPrimitiveItemProps {
    children: React.ReactNode;
    /** A string, or any other value (see the Root's `itemToStringValue`). */
    value: any;
    label?: string;
    /** When the list is `virtualized`: position in `useFilteredItems()`. Only needed when two options have the same value. */
    index?: number;
    disabled?: boolean;
    className?: string;
    [key: string]: any;
}

const ComboboxPrimitiveItem = React.forwardRef<
    React.ElementRef<typeof Primitive.div>,
    ComboboxPrimitiveItemProps & React.ComponentPropsWithoutRef<typeof Primitive.div>
>(({ children, value: itemValue, label, index: indexProp, disabled: disabledProp, className, style, onClick, onKeyDown, ...props }, forwardedRef) => {
    const context = useContext(ComboboxItemContext);

    if (!context) {
        console.error('ComboboxPrimitiveItem must be used within a ComboboxPrimitive');
        return null;
    }

    const {
        handleSelect,
        isTypingRef,
        getItemProps,
        activeIndexStore,
        selectedIndex,
        selectedValue,
        selectedItemRef,
        hasSearch,
        search,
        hiddenIndices,
        disabledIndices,
        setDisabledIndices,
        labelsRef,
        displayLabelsRef,
        valuesRef,
        bumpLabelsVersion,
        idPrefix,
        multiple,
        selectedValues,
        itemValues,
        virtualItems,
        elementsRef,
        mountedItemsStore,
        isPointerMoveRef,
        rowIdsRef,
        grid,
        columns,
        usesVirtualFocus
    } = context;
    const value = itemValues.keyOf(itemValue);
    const itemRef = React.useRef<HTMLButtonElement>(null);
    // A virtualized option knows its place from the data; the order of the few rendered ones says nothing.
    const isVirtual = virtualItems !== null;
    const virtualIndex = virtualItems ? indexProp ?? virtualItems.indexByKey.get(value) ?? -1 : -1;
    const disabled = Boolean(disabledProp || virtualItems?.isDisabled(virtualIndex)) || undefined;
    // Prefer the visible text so the trigger, typeahead, and search all match what users see.
    const itemLabel = virtualItems?.labels[virtualIndex] ?? (label || getItemText(children).trim() || itemValues.labelOf(value) || value);
    const { ref, index: listIndex } = Floater.useListItem({ label: itemLabel });
    const index = isVirtual ? virtualIndex : listIndex;

    const isHidden = isVirtual ? index === -1 : hiddenIndices.includes(index);
    const isActive = useIsActiveIndex(activeIndexStore, index);
    const isSelected = multiple ? selectedValues.includes(value) : (!isVirtual && selectedIndex === index) || selectedValue === value;

    const itemState = React.useMemo(() => ({ selected: isSelected, active: isActive, disabled: Boolean(disabled) }), [isSelected, isActive, disabled]);

    // Ids are namespaced per root so several comboboxes with the same option values never
    // produce duplicate ids (which would break aria-activedescendant).
    const itemId = virtualItems
        ? `${idPrefix}-option-${virtualItems.sourceIndices[index] ?? value}`
        : typeof itemValue === 'string' && value ? `${idPrefix}-option-${value}` : `${idPrefix}-item-${index}`;

    // With a search field, focus stays in the input (virtual focus), so options are never tab stops.
    const itemTabIndex = disabled || usesVirtualFocus ? -1 : isActive ? 0 : -1;

    const groupContext = useComboboxGroupContext();

    // Group registration
    React.useEffect(() => {
        if (groupContext?.registerItem) {
            return groupContext.registerItem(itemId, !isHidden);
        }
    }, [groupContext, itemId, isHidden]);

    const row = useContext(ComboboxRowContext);
    React.useEffect(() => row?.registerItem(itemId, !isHidden), [row, itemId, isHidden]);
    const rowId = row?.rowId;
    useLayoutEffect(() => {
        if (index === -1) return;
        const rowIds = rowIdsRef.current;
        rowIds[index] = rowId;
        return () => { if (rowIds[index] === rowId) rowIds[index] = undefined; };
    }, [rowIdsRef, index, rowId]);

    // Rendered options put themselves at their own place in the full list.
    useLayoutEffect(() => {
        const node = itemRef.current;
        if (!isVirtual || index === -1 || !node) return;
        const elements = elementsRef.current;
        const notify = () => mountedItemsStore.set((mountedItemsStore.get() ?? 0) + 1);
        elements[index] = node;
        notify();
        return () => {
            // Leaves the array's length alone: it's the number of options.
            if (elements[index] === node) delete elements[index];
            notify();
        };
    }, [isVirtual, index, itemId, elementsRef, mountedItemsStore]);

    // Value and label registration
    React.useEffect(() => {
        if (isVirtual) return;
        valuesRef.current[index] = value;
        labelsRef.current[index] = itemLabel;
        displayLabelsRef.current[index] = itemLabel;
        return () => {
            delete valuesRef.current[index];
            delete labelsRef.current[index];
            delete displayLabelsRef.current[index];
        };
    }, [isVirtual, displayLabelsRef, index, value, itemLabel, labelsRef, valuesRef]);
    React.useEffect(() => {
        if (isVirtual) return;
        bumpLabelsVersion();
        return () => {
            bumpLabelsVersion();
        };
    }, [isVirtual, index, itemLabel, value, bumpLabelsVersion]);
    // Disabled indices management
    React.useEffect(() => {
        const currentIndex = index;
        setDisabledIndices(prev => {
            if (disabled && prev.includes(currentIndex)) return prev;
            if (!disabled && !prev.includes(currentIndex)) return prev;

            const next = new Set(prev);
            if (disabled) {
                next.add(currentIndex);
            } else {
                next.delete(currentIndex);
            }
            return Array.from(next).sort((a, b) => a - b);
        });

        return () => {
            setDisabledIndices(prev => {
                if (!prev.includes(currentIndex)) return prev;
                const next = new Set(prev);
                next.delete(currentIndex);
                return Array.from(next).sort((a, b) => a - b);
            });
        };
    }, [index, disabled, setDisabledIndices]);

    const setSelectedItemNode = React.useCallback((node: HTMLElement | null) => {
        if (isSelected && !hasSearch) {
            selectedItemRef.current = node;
        } else if (selectedItemRef.current === node) {
            selectedItemRef.current = null;
        }
    }, [hasSearch, isSelected, selectedItemRef]);

    // Focus belongs to the search input or the list, which points at the options. Pressing one would
    // move focus onto it (Floating UI's click handler does too), where typing goes nowhere and focus
    // is lost once the option unmounts.
    const handleClick = composeEventHandlers(onClick, (event: React.MouseEvent<HTMLDivElement>) => {
        if (!disabled) handleSelect(index, event.nativeEvent);
    });
    const keepFocusProps = usesVirtualFocus && {
        onMouseDown: composeEventHandlers(props.onMouseDown, (event: React.MouseEvent) => event.preventDefault()),
        onClick: handleClick
    };

    return (
        <Primitive.div
            ref={Floater.useMergeRefs([isVirtual ? null : ref, itemRef, setSelectedItemNode, forwardedRef])}
            id={itemId}
            role={grid ? 'gridcell' : 'option'}
            className={className}
            // Last, so an item with its own `display` is still hidden when the search filters it out.
            style={isHidden ? { ...style, display: 'none' } : style}
            data-value={value}
            data-label={itemLabel}
            data-active={isActive}
            aria-selected={isSelected}
            aria-disabled={disabled ? true : undefined}
            data-disabled={disabled ? '' : undefined}
            aria-setsize={virtualItems && !grid ? virtualItems.count : undefined}
            aria-posinset={virtualItems && !grid && !isHidden ? index + 1 : undefined}
            aria-colindex={grid && columns && virtualItems && !isHidden ? index % columns + 1 : undefined}
            {...getItemProps({
                ...props,
                tabIndex: itemTabIndex,
                // Around Floating UI's own handler, which highlights the option.
                ...(isVirtual && {
                    onMouseMoveCapture: (event: React.MouseEvent<HTMLDivElement>) => {
                        isPointerMoveRef.current = true;
                        props.onMouseMoveCapture?.(event);
                    },
                    onMouseMove: (event: React.MouseEvent<HTMLDivElement>) => {
                        isPointerMoveRef.current = false;
                        props.onMouseMove?.(event);
                    }
                }),
                onClick: handleClick,
                onKeyDown: composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLDivElement>) => {
                    if (disabled) return;
                    if (event.key === KEYBOARD_KEYS.ENTER) {
                        event.preventDefault();
                        handleSelect(index, event.nativeEvent);
                    }

                    if (event.key === KEYBOARD_KEYS.SPACE && !isTypingRef.current) {
                        event.preventDefault();
                        handleSelect(index, event.nativeEvent);
                    }
                })
            })}
            {...keepFocusProps}
        >
            <ComboboxItemStateContext.Provider value={itemState}>
                {children}
            </ComboboxItemStateContext.Provider>
        </Primitive.div>
    );
});

ComboboxPrimitiveItem.displayName = 'ComboboxPrimitiveItem';
markAsComboboxItemPart(ComboboxPrimitiveItem);

export default ComboboxPrimitiveItem;
