'use client';
import React, { forwardRef, useContext } from 'react';
import Primitive from '~/core/primitives/Primitive';
import Floater from '~/core/primitives/Floater';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useControllableState } from '~/core/hooks/useControllableState';
import { useActiveIndex, EMPTY_ACTIVE_INDEX_STORE } from '~/core/utils/activeIndexStore';
import { createValueChangeDetails, ValueChangeDetails } from '~/core/utils/changeDetails';
import { createFilter } from '~/core/utils/filter';
import MenuPrimitiveRootContext, { MenuItemContext } from '../contexts/MenuPrimitiveRootContext';
import { markAsMenuSearchInput } from '../utils/searchPart';

export type MenuPrimitiveSearchProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.input>, 'value' | 'defaultValue'> & {
    /** Controlled text. */
    value?: string;
    /** Initial text when uncontrolled. */
    defaultValue?: string;
    /** Called when the text changes, also with `''` once the menu has closed; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onValueChange?: (value: string, details: ValueChangeDetails) => void;
    /**
     * Decides whether an item shows for the typed text. Gets the item's `label` (or its text) and the
     * typed text. Defaults to a case- and accent-insensitive "contains". `null` turns filtering off.
     */
    filter?: ((label: string, query: string) => boolean) | null;
    /** Locale for the default filter's case folding. */
    locale?: Intl.LocalesArgument;
    /** Highlight the first match while there's text, so Enter picks it. `'always'` also highlights the first item without text. Defaults to true. */
    autoHighlight?: boolean | 'always';
};

/** Presses an item as if it was clicked, keeping modifier keys so a link can open in a new tab. */
const pressItem = (item: HTMLElement, event: React.KeyboardEvent) => {
    item.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey
    }));
};

/**
 * A text input that filters the menu's items. Place it directly inside the menu's (or a submenu's)
 * content. It has focus while the menu is open: the arrow keys move through the items, Enter picks the
 * highlighted one, and Escape closes the menu.
 */
const MenuPrimitiveSearch = forwardRef<HTMLInputElement, MenuPrimitiveSearchProps>(({
    value: valueProp,
    defaultValue = '',
    onValueChange,
    filter,
    locale,
    autoHighlight = true,
    onChange,
    onKeyDown,
    ...props
}, forwardedRef) => {
    const context = useContext(MenuPrimitiveRootContext);
    const items = useContext(MenuItemContext);
    const [value, setValue] = useControllableState<string>(valueProp, defaultValue, onValueChange);
    const query = value ?? '';
    const activeIndex = useActiveIndex(items?.activeIndexStore ?? EMPTY_ACTIVE_INDEX_STORE);
    const activeItem = (activeIndex === null ? null : context?.elementsRef.current[activeIndex]) as HTMLElement | null;
    const ref = Floater.useMergeRefs([context?.searchRef, forwardedRef]);

    const defaultFilter = React.useMemo(() => createFilter({ locale }).contains, [locale]);
    const matchesRef = React.useRef(defaultFilter);
    matchesRef.current = filter ?? defaultFilter;
    const isFiltered = filter !== null;
    const setFilter = context?.setFilter;
    useLayoutEffect(() => {
        setFilter?.({
            query,
            matches: (text) => !isFiltered || matchesRef.current(text, query),
            autoHighlight
        });
    }, [setFilter, query, isFiltered, defaultFilter, autoHighlight]);

    const latestRef = React.useRef({ query, setValue, isOpen: Boolean(context?.isOpen) });
    latestRef.current = { query, setValue, isOpen: Boolean(context?.isOpen) };
    const setHasSearch = context?.setHasSearch;
    const resetText = React.useCallback(() => {
        if (latestRef.current.query) latestRef.current.setValue('', createValueChangeDetails('none'));
    }, []);
    useLayoutEffect(() => {
        setHasSearch?.(true);
        return () => {
            setFilter?.(null);
            // Removed from an open menu, which goes back to moving focus itself. A closed one keeps
            // announcing its popup as it will open.
            if (latestRef.current.isOpen) setHasSearch?.(false);
            resetText();
        };
    }, [setHasSearch, setFilter, resetText]);
    // Force-mounted content keeps the input after closing.
    const isShown = Boolean(context?.transitionMounted);
    React.useEffect(() => {
        if (!isShown) resetText();
    }, [isShown, resetText]);

    // The top-level menu's focus manager focuses the input. A submenu has to do it, except when only
    // hovered, so that passing over its trigger doesn't take focus from the parent.
    const { isNested, isOpen, searchRef, openReasonRef } = context ?? {};
    React.useEffect(() => {
        if (isNested && isOpen && openReasonRef?.current !== 'trigger-hover') {
            searchRef?.current?.focus({ preventScroll: true });
        }
    }, [isNested, isOpen, searchRef, openReasonRef]);

    if (!context) return null;

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const { key } = event;
        // The content closes the menu for these.
        if (key === 'Escape' || key === 'Tab') return;
        // Keys of an unfinished composition belong to the input method.
        if (event.nativeEvent.isComposing || event.which === 229) {
            event.stopPropagation();
            return;
        }
        const isModified = event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;
        const { selectionStart, selectionEnd, value: text } = event.currentTarget;
        const isCaret = selectionStart === selectionEnd;
        const openKey = context.rtl ? 'ArrowLeft' : 'ArrowRight';
        const closeKey = context.rtl ? 'ArrowRight' : 'ArrowLeft';
        const opensSubmenu = Boolean(activeItem?.hasAttribute('aria-haspopup'));
        const take = () => {
            event.preventDefault();
            event.stopPropagation();
        };
        // The trigger opens its submenu for its own open key.
        const openSubmenu = () => activeItem?.dispatchEvent(new KeyboardEvent('keydown', { key: openKey, bubbles: true, cancelable: true }));

        if (key === 'Enter' || (key === ' ' && !text && !isModified)) {
            // Taken even without a highlighted item: Enter must not submit a form around the menu.
            take();
            if (!activeItem) return;
            if (opensSubmenu) openSubmenu();
            else pressItem(activeItem, event);
            return;
        }
        if (key === openKey && !isModified && opensSubmenu && isCaret && selectionEnd === text.length) {
            take();
            openSubmenu();
            return;
        }
        if (key === closeKey && !isModified && isNested && isCaret && selectionStart === 0) {
            take();
            (context.setIsOpen as (open: boolean, reason?: string, event?: Event) => void)(false, 'list-navigation', event.nativeEvent);
            return;
        }
        const isListKey = key === 'ArrowUp' || key === 'ArrowDown' || ((key === 'Home' || key === 'End') && !text);
        // Everything else edits the text; the menus around the input must not act on it.
        if (isModified || !isListKey) event.stopPropagation();
    };

    return (
        <Primitive.input
            type="search"
            role="searchbox"
            placeholder="Search..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-autocomplete="list"
            {...props}
            ref={ref}
            aria-controls={context.listId}
            aria-activedescendant={context.isOpen ? activeItem?.id || undefined : undefined}
            value={query}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                onChange?.(event);
                const next = event.target.value;
                setValue(next, createValueChangeDetails(next ? 'input-change' : 'input-clear', event.nativeEvent));
            }}
            onKeyDown={handleKeyDown}
        />
    );
});

MenuPrimitiveSearch.displayName = 'MenuPrimitiveSearch';
markAsMenuSearchInput(MenuPrimitiveSearch);

export default MenuPrimitiveSearch;
