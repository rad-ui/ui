'use client';
import React, { useContext } from 'react';
import { useActiveIndex } from '~/core/utils/activeIndexStore';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import Primitive from '../../Primitive';
import Floater from '../../Floater';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { markAsComboboxSearchPart } from '../contexts/ComboboxSearchPart';
import { createValueChangeDetails } from '~/core/utils/changeDetails';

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
        hiddenIndices,
        disabledIndices,
        multiple,
        readOnly,
        selectedValues,
        removeValue
    } = context;
    const activeIndex = useActiveIndex(activeIndexStore);

    const inputRef = React.useRef<HTMLInputElement>(null);

    // Set hasSearch to true when search component mounts
    React.useEffect(() => {
        setHasSearch(true);
        // Reset navigation state
        setActiveIndex(0);

        return () => {
            setHasSearch(false);
            setSearch('');
        };
    }, [setHasSearch, setActiveIndex, setSearch]);

    // Keep the highlight on the first visible, enabled option as the query narrows the list,
    // so Enter always acts on something the user can see.
    const isFirstRender = React.useRef(true);
    React.useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const unavailable = new Set([...hiddenIndices, ...disabledIndices]);
        const firstAvailable = elementsRef.current.findIndex((element, index) => element != null && !unavailable.has(index));
        setActiveIndex(firstAvailable === -1 ? null : firstAvailable);
    }, [search, hiddenIndices, disabledIndices, elementsRef, setActiveIndex]);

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
            ref={Floater.useMergeRefs([inputRef, forwardedRef])}
            aria-activedescendant={virtualItemRef.current?.id || (activeIndex !== null ? elementsRef.current[activeIndex]?.id : undefined)}
            {...referenceProps}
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
