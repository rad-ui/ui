import React from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { getNodeText } from '~/core/primitives/Combobox/utils/itemLabels';
import type { MenuItemContextProps } from '../contexts/MenuPrimitiveRootContext';
import { useRegisterInFilterGroup } from '../contexts/MenuFilterGroupContext';

type FilterableItem = {
    items: MenuItemContextProps | null;
    /** The item's text, when its children aren't plain text. */
    label?: string | null;
    children: React.ReactNode;
    nodeRef: React.RefObject<HTMLElement | null>;
    index: number;
};

/**
 * Whether the menu's search hides an item. A hidden item stays mounted, so it keeps its state (a
 * checkbox, an open submenu) and its place in the list.
 */
export const useFilterableItem = ({ items, label, children, nodeRef, index }: FilterableItem) => {
    const staticText = label || getNodeText(children).trim();
    // Text that custom components render can only be read from the page.
    const [renderedText, setRenderedText] = React.useState('');
    const filter = items?.filter ?? null;
    const needsRenderedText = Boolean(filter) && !staticText;
    useLayoutEffect(() => {
        if (needsRenderedText) setRenderedText(nodeRef.current?.textContent?.trim() ?? '');
    }, [needsRenderedText, nodeRef, filter]);

    const text = staticText || renderedText;
    const isHidden = Boolean(filter?.query && text && !filter.matches(text));
    useRegisterInFilterGroup(!isHidden);

    const hasSearch = Boolean(items?.hasSearch);
    const onItemsChange = items?.onItemsChange;
    useLayoutEffect(() => {
        if (hasSearch) onItemsChange?.();
    }, [hasSearch, onItemsChange, isHidden, index]);
    return isHidden;
};
