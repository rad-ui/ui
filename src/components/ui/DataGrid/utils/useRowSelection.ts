import { useCallback, useMemo, useRef } from 'react';
import type { DataGridSelectionMode } from '../types';
import type { RowPressOptions } from '../context/DataGridContext';
import { createChangeDetails } from '~/core/utils/changeDetails';
import type { DataGridSelectionChangeDetails } from './changeDetails';
import { useDetailedState } from './useDetailedState';

type Options = {
    mode: DataGridSelectionMode;
    /** Whether a plain row press replaces the selection instead of toggling the row. */
    replace: boolean;
    selectedRows?: readonly string[];
    defaultSelectedRows: readonly string[];
    onSelectedRowsChange?: (rowIds: string[], details: DataGridSelectionChangeDetails) => void;
    rowIds: readonly string[];
    indexById: Map<string, number>;
    isDisabled: (rowId: string) => boolean;
};

const sameIds = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every((id) => b.has(id));

type Reason = DataGridSelectionChangeDetails['reason'];

/**
 * Selected rows. A range (Shift) runs from the last row picked on its own, the anchor; the rows
 * selected before it stay, and moving its other end shrinks it again.
 */
export const useRowSelection = (options: Options) => {
    const [selectedRows, change] = useDetailedState<readonly string[], DataGridSelectionChangeDetails>(
        options.selectedRows,
        options.defaultSelectedRows,
        options.onSelectedRowsChange as ((rowIds: readonly string[], details: DataGridSelectionChangeDetails) => void) | undefined
    );
    const selected = useMemo<ReadonlySet<string>>(() => new Set(selectedRows), [selectedRows]);
    const latest = useRef({ ...options, selected });
    latest.current = { ...options, selected };
    const range = useRef<{ anchor: string; end: string; base: ReadonlySet<string> } | null>(null);
    /** What the last pick or range here came to, to notice a change made or refused elsewhere. */
    const outcome = useRef<ReadonlySet<string> | null>(null);

    const commit = useCallback((next: ReadonlySet<string>, reason: Reason, event: Event) => {
        outcome.current = next;
        if (sameIds(next, latest.current.selected)) return;
        change([...next], createChangeDetails(reason, event));
    }, [change]);

    const pick = useCallback((rowId: string, only: boolean, reason: Reason, event: Event) => {
        const { mode, selected: current, isDisabled } = latest.current;
        if (mode === 'none' || isDisabled(rowId)) return;
        const next = new Set(only || mode === 'single' ? [] : current);
        // `only` keeps a selected row selected; otherwise a second press deselects it.
        if (only || !current.has(rowId)) next.add(rowId);
        else next.delete(rowId);
        range.current = { anchor: rowId, end: rowId, base: only ? new Set() : next };
        commit(next, reason, event);
    }, [commit]);

    /** Selects from the anchor to `rowId`. `from` is the anchor when there is none to continue. */
    const extend = useCallback((rowId: string, from: string | null, reason: Reason, event: Event) => {
        const { rowIds, indexById, isDisabled, selected: current } = latest.current;
        const known = range.current && indexById.has(range.current.anchor) ? range.current : null;
        const start = known ?? { anchor: from ?? rowId, end: rowId, base: current };
        // The app cleared or changed the selection since: build on what is selected now.
        if (!outcome.current || !sameIds(outcome.current, current)) start.base = current;
        const a = indexById.get(start.anchor);
        const b = indexById.get(rowId);
        if (a === undefined || b === undefined) return;
        const next = new Set(start.base);
        for (let index = Math.min(a, b); index <= Math.max(a, b); index += 1) {
            if (!isDisabled(rowIds[index])) next.add(rowIds[index]);
        }
        range.current = { ...start, end: rowId };
        commit(next, reason, event);
    }, [commit]);

    const press = useCallback((rowId: string, { extend: extending, toggle, event }: RowPressOptions, reason: Reason, active: string | null) => {
        const { mode, replace } = latest.current;
        if (extending && mode === 'multiple') extend(rowId, active, reason, event);
        else pick(rowId, replace && !toggle && reason === 'row-press', reason, event);
    }, [extend, pick]);

    /** Shift+Arrow: a range that didn't end at the current row starts a new one there. */
    const extendFrom = useCallback((current: string, rowId: string, event: Event) => {
        if (range.current?.end !== current) range.current = { anchor: current, end: current, base: latest.current.selected };
        extend(rowId, current, 'keyboard', event);
    }, [extend]);

    /** Rows outside `rows` (other server pages) and disabled rows keep their state. */
    const setAll = useCallback((select: boolean, reason: Reason, event: Event) => {
        const { rowIds, isDisabled, selected: current } = latest.current;
        const next = new Set(current);
        rowIds.forEach((id) => {
            if (isDisabled(id)) return;
            if (select) next.add(id);
            else next.delete(id);
        });
        range.current = null;
        commit(next, reason, event);
    }, [commit]);

    const toggleAll = useCallback((event: Event) => {
        const { rowIds, isDisabled, selected: current } = latest.current;
        setAll(rowIds.some((id) => !isDisabled(id) && !current.has(id)), 'select-all', event);
    }, [setAll]);

    return { selectedRows, selected, pick, press, extendFrom, setAll, toggleAll };
};
