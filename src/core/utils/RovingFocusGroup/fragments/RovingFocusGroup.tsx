import React, { useState, useId, useRef } from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import Primitive from '~/core/primitives/Primitive';

import { RovingFocusGroupContext } from '../context/RovingFocusGroupContext';
import { isItemDisabled } from '../isItemDisabled';

/**
 * Props for the RovingFocusGroup component
 * @property {React.ReactNode} children - Child components (should include RovingFocusItem components)
 * @property {string} [aria-label] - Accessible label for this specific group
 * @property {string} [aria-labelledby] - ID of an element that labels this specific group
 */
type RovingFocusGroupProps = {
    children: React.ReactNode;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /**
     * Merge group props onto the single child element instead of rendering a wrapper `div`.
     * Defaults to `true` only when `children` is exactly one valid (non-Fragment) element.
     */
    asChild?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

/**
 * Group component for the roving focus pattern
 *
 * Manages the state of focusable items within a group and handles focus tracking.
 * Multiple groups can exist within a single RovingFocusRoot.
 * Each group maintains its own list of focusable items and tracks which item has focus.
 *
 * @example
 * <RovingFocusGroup className="flex gap-2" aria-label="Navigation section">
 *   <RovingFocusItem><Button>Item 1</Button></RovingFocusItem>
 *   <RovingFocusItem><Button>Item 2</Button></RovingFocusItem>
 * </RovingFocusGroup>
 */
const RovingFocusGroup = ({
    children,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    asChild: asChildProp,
    ...props
}: RovingFocusGroupProps) => {
    const groupRef = useRef<HTMLDivElement>(null);
    const [focusItems, setFocusItems] = useState<string[]>([]);
    const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
    const focusedItemIdRef = useRef(focusedItemId);
    focusedItemIdRef.current = focusedItemId;
    const groupId = useId();
    
    // Ref registry for direct access to item elements
    const itemRefsMap = useRef(new Map<string, React.RefObject<HTMLElement>>());

    /** The items in document order, read from the DOM so inserted and reordered items are in place. */
    const getOrderedItems = React.useCallback(() => (
        Array.from(itemRefsMap.current.entries())
            .filter(([, ref]) => ref.current)
            .sort(([, { current: a }], [, { current: b }]) => (
                a!.compareDocumentPosition(b!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
            ))
            .map(([itemId]) => itemId)
    ), []);

    // Keep the tab stop on an enabled item, so the group can always be reached with Tab. Without this,
    // removing or disabling the item that had it would leave every item at tabindex="-1".
    const syncTabStop = React.useCallback(() => {
        const isEnabled = (itemId: string | null) => {
            const node = itemId == null ? null : itemRefsMap.current.get(itemId)?.current;
            return Boolean(node && !isItemDisabled(node));
        };
        const next = (current: string | null) => (isEnabled(current) ? current : getOrderedItems().find(isEnabled) ?? null);
        // Set state only for a real change. This runs in a layout effect of `focusItems`, which React may
        // rebuild on every render while an item's removal is pending: setting it each time would never end.
        if (next(focusedItemIdRef.current) !== focusedItemIdRef.current) setFocusedItemId(next);
    }, [getOrderedItems]);

    /**
     * Registers an item's ref in the registry
     * @param id - Unique identifier for the item
     * @param ref - React ref to the item element
     */
    const registerItemRef = React.useCallback((id: string, ref: React.RefObject<HTMLElement>) => {
        itemRefsMap.current.set(id, ref);
    }, []);
    
    /**
     * Unregisters an item's ref from the registry
     * @param id - Unique identifier for the item
     */
    const unregisterItemRef = React.useCallback((id: string) => {
        itemRefsMap.current.delete(id);
        
        // Remove from focusItems to avoid stale IDs
        setFocusItems((prev) => (prev.includes(id) ? prev.filter((itemId) => itemId !== id) : prev));
    }, []);

    /**
     * Adds a new focusable item to the group
     * @param id - Unique identifier for the item
     */
    const addFocusItem = React.useCallback((id: string) => {
        // Recompute items from registered refs in DOM order
        if (typeof window !== 'undefined') {
            setFocusItems((prevItems) => {
                // Only recompute if the item isn't already in the list
                if (prevItems.includes(id)) {
                    return prevItems;
                }
                
                const orderedIds = getOrderedItems();
                
                // Only update if the order has changed
                if (orderedIds.length === prevItems.length && 
                    orderedIds.every((itemId, index) => itemId === prevItems[index])) {
                    return prevItems;
                }
                
                return orderedIds;
            });
            return;
        }
        setFocusItems((prev) => {
            if (prev.includes(id)) return prev;
            return [...prev, id];
        });
    }, [getOrderedItems]);

    // Before paint, so there is no moment without a tab stop.
    useLayoutEffect(() => {
        syncTabStop();
    }, [focusItems, focusedItemId, syncTabStop]);

    const sendValues = {
        focusedItemId,
        setFocusedItemId,
        focusItems,
        setFocusItems,
        addFocusItem,
        groupRef,
        itemRefs: itemRefsMap.current,
        registerItemRef,
        unregisterItemRef,
        getOrderedItems,
        syncTabStop
    };

    // Only slot onto the child when there is exactly one element to slot onto; otherwise render
    // the wrapper div directly (same DOM Primitive would fall back to) without its asChild warning.
    const childArray = React.Children.toArray(children);
    const hasSingleSlottableChild = childArray.length === 1
        && React.isValidElement(childArray[0])
        && childArray[0].type !== React.Fragment;
    const asChild = asChildProp ?? hasSingleSlottableChild;

    return <RovingFocusGroupContext.Provider value={sendValues}>
        <Primitive.div
            id={groupId}
            ref={groupRef}
            role="group"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            asChild={asChild}
            {...props}
        >
            {children}
        </Primitive.div>
    </RovingFocusGroupContext.Provider>;
};

export default RovingFocusGroup;
