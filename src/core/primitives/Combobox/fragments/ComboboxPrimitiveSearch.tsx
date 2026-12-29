'use client';
import React, { useContext } from 'react';
import { useActiveIndex } from '~/core/utils/activeIndexStore';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import Primitive from '../../Primitive';
import Floater from '../../Floater';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { markAsComboboxSearchPart } from '../contexts/ComboboxSearchPart';
import { createValueChangeDetails } from '~/core/utils/changeDetails';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useActiveOptionId } from '../hooks/useActiveOptionId';

const ComboboxPrimitiveSearch = React.forwardRef<
    React.ElementRef<typeof Primitive.input>,
    { className?: string } & React.ComponentPropsWithoutRef<typeof Primitive.input>
>(({ className, ...props }, forwardedRef) => {
    const context = useContext(ComboboxPrimitiveContext);
    const {
        refs,
        handleSelect,
        activeIndexStore,
        elementsRef,
        virtualItemRef,
        getReferenceProps,
        setHasSearch,
        search,
        setSearch,
        setActiveIndex,
        virtualItems,
        mountedItemsStore,
        getFirstAvailableIndex,
        handleGridKeyDown,
        inline,
        grid,
        disabled,
        hiddenIndices,
        disabledIndices,
        multiple,
        readOnly,
        selectedValues,
        removeValue
    } = context;
    const activeIndex = useActiveIndex(activeIndexStore);
    const activeOptionId = useActiveOptionId({ activeIndexStore, mountedItemsStore, elementsRef });

    const inputRef = React.useRef<HTMLInputElement>(null);

    // Set hasSearch to true when search component mounts
    React.useEffect(() => {
        setHasSearch(true);
        // Reset navigation state
        setActiveIndex(virtualItems ? virtualItems.firstEnabled : 0);

        return () => {
            setHasSearch(false);
            setSearch('');
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount; the effect below follows the options
    }, [setHasSearch, setActiveIndex, setSearch]);

    // Keep the highlight on the first visible, enabled option as the query narrows the list,
    // so Enter always acts on something the user can see.
    const isFirstRender = React.useRef(true);
    React.useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        setActiveIndex(getFirstAvailableIndex());
        // Virtualized options come and go as the list scrolls, so `disabledIndices` changes without the list changing.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, hiddenIndices, virtualItems ? virtualItems.keys : disabledIndices, elementsRef, setActiveIndex]);
    // Also before the browser hands over the next key: an Enter that waited while a long list filtered
    // would find the old highlight. (Opening the list resets the highlight after this one.)
    useLayoutEffect(() => {
        if (search) setActiveIndex(getFirstAvailableIndex());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        props.onKeyDown?.(event);
        // Enter and Backspace while composing (Japanese, Chinese...) belong to the input method.
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        if (activeIndex !== null && event.key === KEYBOARD_KEYS.ENTER) {
            event.preventDefault();
            handleSelect(activeIndex, event.nativeEvent);
        }
        // Backspace in an empty search removes the last chip, as in tag inputs.
        if (multiple && !readOnly && event.key === 'Backspace' && !search && selectedValues.length) {
            removeValue(selectedValues[selectedValues.length - 1], event.nativeEvent);
        }
    };

    const { onKeyDown: referenceKeyDown, onKeyUp: referenceKeyUp, ...referenceProps } = getReferenceProps({
        ...props,
        value: search,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value, createValueChangeDetails(e.target.value ? 'input-change' : 'input-clear', e.nativeEvent)),
        onKeyDown: handleKeyDown
    }) as Record<string, any>;

    // The trigger's click interaction treats Space/Enter as "toggle the popup". Inside a text
    // field those keys are text entry and option selection, so they bypass it.
    const isTextEntryKey = (key: string) => key === KEYBOARD_KEYS.SPACE || key === KEYBOARD_KEYS.ENTER;

    return (
        <Primitive.input
            // @ts-ignore
            type="search"
            className={className}
            placeholder="Search..."
            // An inline list has no trigger, so the input is what the list belongs to.
            ref={Floater.useMergeRefs([inputRef, inline ? refs.setReference : null, forwardedRef])}
            aria-activedescendant={virtualItemRef.current?.id || (activeIndex !== null ? elementsRef.current[activeIndex]?.id : undefined)}
            {...referenceProps}
            // A grid popup leaves the role to us; Floating UI only sets it for a listbox.
            {...(grid && { role: 'combobox' })}
            {...(virtualItems && { 'aria-activedescendant': activeOptionId })}
            disabled={props.disabled ?? (disabled || undefined)}
            // These would toggle the popup, as on the trigger: a click in the text would close the list.
            onPointerDown={props.onPointerDown}
            onMouseDown={props.onMouseDown}
            onClick={props.onClick}
            aria-autocomplete="list"
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                if (isTextEntryKey(event.key)) {
                    handleKeyDown(event);
                    return;
                }
                if (handleGridKeyDown(event)) return;
                referenceKeyDown?.(event);
            }}
            onKeyUp={(event: React.KeyboardEvent<HTMLInputElement>) => {
                if (isTextEntryKey(event.key)) {
                    props.onKeyUp?.(event);
                    return;
                }
                referenceKeyUp?.(event);
            }}
        />
    );
});

ComboboxPrimitiveSearch.displayName = 'ComboboxPrimitiveSearch';
markAsComboboxSearchPart(ComboboxPrimitiveSearch);

export default ComboboxPrimitiveSearch;
