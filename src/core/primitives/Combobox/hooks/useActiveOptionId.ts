'use client';
import { useCallback, useSyncExternalStore } from 'react';
import type { ComboboxPrimitiveContextType } from '../contexts/ComboboxPrimitiveContext';

const getServerSnapshot = () => undefined;

type Context = Pick<ComboboxPrimitiveContextType, 'activeIndexStore' | 'mountedItemsStore' | 'elementsRef'>;

/** Id of the highlighted option while it's rendered, for `aria-activedescendant`. */
export const useActiveOptionId = ({ activeIndexStore, mountedItemsStore, elementsRef }: Context) => {
    const subscribe = useCallback((listener: () => void) => {
        const unsubscribeActive = activeIndexStore.subscribe(listener);
        const unsubscribeMounted = mountedItemsStore.subscribe(listener);
        return () => {
            unsubscribeActive();
            unsubscribeMounted();
        };
    }, [activeIndexStore, mountedItemsStore]);
    const getSnapshot = () => {
        const index = activeIndexStore.get();
        return index === null ? undefined : elementsRef.current[index]?.id || undefined;
    };
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
