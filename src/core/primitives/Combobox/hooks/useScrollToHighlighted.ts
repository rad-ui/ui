'use client';
import { useContext, useRef } from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';

/**
 * Calls `scrollToIndex` with the highlighted option's index when it may be out of view: when the list
 * opens on its selected option, and when keys or typing move the highlight. Pass a virtualizer's
 * scroll function. The pointer never causes a scroll. Call it in the component that renders the options.
 */
export const useScrollToHighlighted = (scrollToIndex: (index: number) => void) => {
    const { activeIndexStore, pointerIndexRef, virtualItems, isPositioned, isOpen } = useContext(ComboboxPrimitiveContext);
    const scrollRef = useRef(scrollToIndex);
    scrollRef.current = scrollToIndex;
    const keys = virtualItems?.keys;

    // Runs again once the popup is positioned, since its height isn't known before that.
    useLayoutEffect(() => {
        if (!isOpen || !activeIndexStore) return;
        const scroll = () => {
            const index = activeIndexStore.get();
            if (index !== null && index !== pointerIndexRef.current) scrollRef.current(index);
        };
        scroll();
        return activeIndexStore.subscribe(scroll);
    }, [activeIndexStore, pointerIndexRef, keys, isPositioned, isOpen]);
};
