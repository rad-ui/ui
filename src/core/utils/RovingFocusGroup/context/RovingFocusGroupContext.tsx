import { createContext, RefObject } from 'react';

/**
 * Type definition for the RovingFocusGroup context values
 * @property {string|null} focusedItemId - ID of the currently focused item
 * @property {Function} setFocusedItemId - Function to update the focused item ID
 * @property {string[]} focusItems - Array of all item IDs in the focus group
 * @property {Function} setFocusItems - Function to update the array of focus items
 * @property {Function} addFocusItem - Function to add a new item to the focus group
 * @property {RefObject<HTMLDivElement>|null} groupRef - Reference to the group container element
 * @property {Map<string, RefObject<HTMLElement>>} itemRefs - Map of item IDs to their refs
 * @property {Function} registerItemRef - Function to register an item's ref
 * @property {Function} unregisterItemRef - Function to unregister an item's ref
 * @property {Function} getOrderedItems - The registered item ids in document order, read when called
 * @property {Function} syncTabStop - Moves the tab stop to an enabled item when its item is gone or disabled
 */
export type RovingFocusGroupContextTypes = {
  focusedItemId: string | null;
  setFocusedItemId: (id: string | null) => void;
  focusItems: string[];
  setFocusItems: React.Dispatch<React.SetStateAction<string[]>>;
  addFocusItem: (id: string) => void;
  groupRef: RefObject<HTMLDivElement> | null;
  itemRefs: Map<string, RefObject<HTMLElement>>;
  registerItemRef: (id: string, ref: RefObject<HTMLElement>) => void;
  unregisterItemRef: (id: string) => void;
  getOrderedItems: () => string[];
  syncTabStop: () => void;
}

/**
 * Context that manages the state for a single RovingFocusGroup
 * Tracks which items are in the group and which one is currently focused
 * Used by child RovingFocusItem components to coordinate focus management
 */
export const RovingFocusGroupContext = createContext<RovingFocusGroupContextTypes>({
    focusedItemId: null,
    setFocusedItemId: () => {},
    focusItems: [],
    setFocusItems: () => {},
    addFocusItem: () => {},
    groupRef: null,
    itemRefs: new Map(),
    registerItemRef: () => {},
    unregisterItemRef: () => {},
    getOrderedItems: () => [],
    syncTabStop: () => {}
});
