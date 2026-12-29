'use client';
import clsx from 'clsx';
import React, { useContext } from 'react';
import Primitive from '~/core/primitives/Primitive';
import Floater from '~/core/primitives/Floater';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';
import { useActiveIndex } from '~/core/utils/activeIndexStore';
import { AutocompleteRootContext } from '../contexts/AutocompleteRootContext';
import { stateData } from '~/core/utils/stateAttributes';
import { createValueChangeDetails } from '~/core/utils/changeDetails';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useActiveOptionId } from '~/core/primitives/Combobox/hooks/useActiveOptionId';

type AutocompleteInputElement = React.ElementRef<typeof Primitive.input>;
export type AutocompleteInputProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.input>, 'value' | 'defaultValue'>;

/** The text input. Typing opens the suggestions; ArrowDown/ArrowUp move through them and Enter picks one. */
const AutocompleteInput = React.forwardRef<AutocompleteInputElement, AutocompleteInputProps>(({ className, onChange, onKeyDown, onBlur, onClick, disabled: disabledProp, ...props }, forwardedRef) => {
    const { rootClass, autoHighlight = false, openOnInputClick = false, mode = 'list' } = useContext(AutocompleteRootContext);
    const {
        refs,
        isOpen,
        setIsOpen,
        handleSelect,
        activeIndexStore,
        setActiveIndex,
        elementsRef,
        virtualItemRef,
        getReferenceProps,
        setHasSearch,
        setReferenceIsInput,
        search,
        setSearch,
        hiddenIndices,
        disabledIndices,
        labelsRef,
        virtualItems,
        mountedItemsStore,
        getFirstAvailableIndex,
        handleGridKeyDown,
        disabled: rootDisabled
    } = useContext(ComboboxPrimitiveContext);
    const activeIndex = useActiveIndex(activeIndexStore);
    const activeOptionId = useActiveOptionId({ activeIndexStore, mountedItemsStore, elementsRef });
    const disabled = Boolean(disabledProp || rootDisabled);

    // Virtual focus: the input keeps focus and points at the active option.
    React.useEffect(() => {
        setHasSearch(true);
        setReferenceIsInput(true);
        return () => {
            setHasSearch(false);
            setReferenceIsInput(false);
        };
    }, [setHasSearch, setReferenceIsInput]);

    // With autoHighlight, highlight the first visible suggestion as the text narrows the list
    // ('always': also with no text). Otherwise nothing is highlighted until the arrow keys move.
    React.useEffect(() => {
        if (!isOpen) return;
        if (!autoHighlight || (autoHighlight !== 'always' && !search)) {
            setActiveIndex(null);
            return;
        }
        setActiveIndex(getFirstAvailableIndex());
        // Virtualized options come and go as the list scrolls, so `disabledIndices` changes without the list changing.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, search, hiddenIndices, virtualItems ? virtualItems.keys : disabledIndices, elementsRef, setActiveIndex, autoHighlight]);
    // Also before the browser hands over the next key: an Enter that waited while a long list filtered
    // would find the old highlight.
    useLayoutEffect(() => {
        if (isOpen && autoHighlight && search) setActiveIndex(getFirstAvailableIndex());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    // `both` / `inline`: the highlighted suggestion previews in the input without changing the text.
    const previewsInline = mode === 'both' || mode === 'inline';
    const highlightedLabel = previewsInline && isOpen && activeIndex !== null
        ? (virtualItems && labelsRef.current[activeIndex]) || elementsRef.current[activeIndex]?.getAttribute('data-label') || elementsRef.current[activeIndex]?.textContent || null
        : null;
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const { onKeyDown: referenceKeyDown, ...referenceProps } = getReferenceProps({
        ...props,
        value: highlightedLabel ?? search,
        disabled,
        onClick: (event: React.MouseEvent<HTMLInputElement>) => {
            onClick?.(event);
            if (openOnInputClick && !isOpen && !disabled) setIsOpen(true);
        },
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            onChange?.(event);
            setSearch(event.target.value, createValueChangeDetails(event.target.value ? 'input-change' : 'input-clear', event.nativeEvent));
            if (!isOpen) setIsOpen(true);
        },
        onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
            onBlur?.(event);
            // Tabbing away closes the suggestions; clicking one keeps them until it's picked.
            const next = event.relatedTarget as Node | null;
            const floating = refs.floating.current as HTMLElement | null;
            if (!next || !floating?.contains(next)) setIsOpen(false);
        },
        onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            // Enter while composing (Japanese, Chinese...) confirms the text, not a suggestion.
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && isOpen && activeIndex !== null) {
                event.preventDefault();
                handleSelect(activeIndex, event.nativeEvent);
            }
        }
    }) as Record<string, any>;

    const activeId = virtualItems ? activeOptionId : virtualItemRef.current?.id || (isOpen && activeIndex !== null ? elementsRef.current[activeIndex]?.id : undefined);

    return (
        <Primitive.input
            type="text"
            autoComplete="off"
            className={clsx(rootClass ? `${rootClass}-input` : undefined, className) || undefined}
            ref={Floater.useMergeRefs([refs.setReference, forwardedRef, inputRef])}
            {...referenceProps}
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                if (handleGridKeyDown(event)) return;
                referenceKeyDown?.(event);
            }}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-activedescendant={activeId}
            {...stateData(isOpen ? 'open' : 'closed')}
            data-disabled={disabled ? '' : undefined}
            data-slot="autocomplete-input"
        />
    );
});

AutocompleteInput.displayName = 'AutocompleteInput';

export default AutocompleteInput;
