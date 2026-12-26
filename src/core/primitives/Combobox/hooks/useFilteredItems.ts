'use client';
import { useContext } from 'react';
import { ComboboxFilteredItemsContext } from '../contexts/ComboboxFilteredItemsContext';

const NO_ITEMS: never[] = [];

/**
 * The entries of the Root's `items` array that match the typed text, in order. Render these (or hand
 * their count to a virtualizer) instead of filtering again. Call it in a component inside the Root.
 */
export const useFilteredItems = <Item = any>(): Item[] => {
    const listItems = useContext(ComboboxFilteredItemsContext);
    return (listItems?.entries ?? NO_ITEMS) as Item[];
};
