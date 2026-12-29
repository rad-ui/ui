import { useCallback, useMemo, useRef, useSyncExternalStore, type Ref } from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { composeRefs } from '~/core/utils/mergeProps';
import type { GridFocus } from './gridFocus';

/** Joins an element to the grid's keyboard navigation as the cell at `rowId` (null: the header) and `columnId`. */
export const useGridCell = (focus: GridFocus, rowId: string | null, columnId: string, forwardedRef: Ref<HTMLElement>) => {
    const cellRef = useRef<HTMLElement | null>(null);
    const ref = useMemo(() => composeRefs<HTMLElement>(cellRef, forwardedRef), [forwardedRef]);
    const isActive = useCallback(() => focus.isActive(rowId, columnId), [focus, rowId, columnId]);
    const active = useSyncExternalStore(focus.subscribe, isActive, isActive);

    useLayoutEffect(() => {
        if (cellRef.current) return focus.registerCell({ rowId, columnId }, cellRef.current);
    }, [focus, rowId, columnId]);
    // After every render: the content may have gained or lost controls.
    useLayoutEffect(() => {
        if (cellRef.current) focus.syncCell(cellRef.current);
    });

    return { ref, tabIndex: active ? 0 : -1 };
};
