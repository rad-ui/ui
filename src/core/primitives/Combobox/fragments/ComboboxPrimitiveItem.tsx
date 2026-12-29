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

export interface ComboboxPrimitiveItemProps {
    children: React.ReactNode;
    /** A string, or any other value (see the Root's `itemToStringValue`). */
    value: any;
    label?: string;
    disabled?: boolean;
    className?: string;
    [key: string]: any;
}

const ComboboxPrimitiveItem = React.forwardRef<
    React.ElementRef<typeof Primitive.div>,
    ComboboxPrimitiveItemProps & React.ComponentPropsWithoutRef<typeof Primitive.div>
>(({ children, value: itemValue, label, disabled, className, style, onClick, onKeyDown, ...props }, forwardedRef) => {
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
        itemValues
    } = context;
    const value = itemValues.keyOf(itemValue);
    const itemRef = React.useRef<HTMLButtonElement>(null);
    // Prefer the visible text so the trigger, typeahead, and search all match what users see.
    const itemLabel = label || getItemText(children).trim() || itemValues.labelOf(value) || value;
    const { ref, index } = Floater.useListItem({ label: itemLabel });

    const isHidden = hiddenIndices.includes(index);
    const isActive = useIsActiveIndex(activeIndexStore, index);
    const isSelected = multiple ? selectedValues.includes(value) : selectedIndex === index || selectedValue === value;

    const itemState = React.useMemo(() => ({ selected: isSelected, active: isActive, disabled: Boolean(disabled) }), [isSelected, isActive, disabled]);

    // Ids are namespaced per root so several comboboxes with the same option values never
    // produce duplicate ids (which would break aria-activedescendant).
    const itemId = typeof itemValue === 'string' && value ? `${idPrefix}-option-${value}` : `${idPrefix}-item-${index}`;

    // With a search field, focus stays in the input (virtual focus), so options are never tab stops.
    const itemTabIndex = disabled || hasSearch ? -1 : isActive ? 0 : -1;

    const groupContext = useComboboxGroupContext();

    // Group registration
    React.useEffect(() => {
        if (groupContext?.registerItem) {
            return groupContext.registerItem(itemId, !isHidden);
        }
    }, [groupContext, itemId, isHidden]);

    // Value and label registration
    React.useEffect(() => {
        valuesRef.current[index] = value;
        labelsRef.current[index] = itemLabel;
        displayLabelsRef.current[index] = itemLabel;
        return () => {
            delete valuesRef.current[index];
            delete labelsRef.current[index];
            delete displayLabelsRef.current[index];
        };
    }, [displayLabelsRef, index, value, itemLabel, labelsRef, valuesRef]);
    React.useEffect(() => {
        bumpLabelsVersion();
        return () => {
            bumpLabelsVersion();
        };
    }, [index, itemLabel, value, bumpLabelsVersion]);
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

    return (
        <Primitive.div
            ref={Floater.useMergeRefs([ref, itemRef, setSelectedItemNode, forwardedRef])}
            id={itemId}
            role="option"
            className={className}
            // Last, so an item with its own `display` is still hidden when the search filters it out.
            style={isHidden ? { ...style, display: 'none' } : style}
            data-value={value}
            data-label={itemLabel}
            data-active={isActive}
            aria-selected={isSelected}
            aria-disabled={disabled ? true : undefined}
            data-disabled={disabled ? '' : undefined}
            {...getItemProps({
                ...props,
                tabIndex: itemTabIndex,
                onClick: composeEventHandlers(onClick, (event: React.MouseEvent<HTMLDivElement>) => {
                    if (!disabled) handleSelect(index, event.nativeEvent);
                }),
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
