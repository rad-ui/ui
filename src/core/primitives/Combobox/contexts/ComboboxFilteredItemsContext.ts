import { createContext } from 'react';
import type { ListItems } from '../utils/listItems';

/**
 * The Root's `items` that match the typed text. It has its own context because it changes only with the
 * items and the text: the Root's full context changes on every arrow key.
 */
export const ComboboxFilteredItemsContext = createContext<ListItems | null>(null);
