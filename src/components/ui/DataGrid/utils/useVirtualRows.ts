import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import type { VirtualOptions } from '../context/DataGridContext';
import type { GridFocus } from './gridFocus';
import { RowMetrics } from './rowMetrics';

type Range = { start: number; end: number };

export type VirtualRow = { index: number; marginTop?: number; marginBottom?: number };

/**
 * The rows to render for the current scroll position, laid out in normal flow: padding on the
 * body stands in for the rows above, and the body's height for the ones below. Flow keeps rows
 * from overlapping before they are measured, including in server HTML.
 *
 * The active row is always rendered, so focus and the tab stop survive scrolling away from it.
 */
export const useVirtualRows = (
    virtual: VirtualOptions | undefined,
    rowIds: readonly string[],
    indexById: Map<string, number>,
    activeRowId: string | null,
    focus: GridFocus,
    bodyRef: RefObject<HTMLElement | null>
) => {
    const enabled = virtual !== undefined;
    const estimate = virtual?.estimate ?? 0;
    const measures = enabled && virtual.fixedHeight === undefined;
    const metrics = useMemo(() => new RowMetrics(estimate), [estimate]);
    useMemo(() => metrics.setRows(enabled ? rowIds : [], indexById), [metrics, enabled, rowIds, indexById]);

    // Null until the grid has been measured: on the server, and in the first client render to match it.
    const [range, setRange] = useState<Range | null>(null);
    const [, setMeasureVersion] = useState(0);

    const readRange = useCallback((): Range | null => {
        const { root } = focus;
        const body = bodyRef.current;
        // No height: hidden, or not laid out. Keep what is rendered.
        if (!root || !body || !root.clientHeight || !metrics.count) return null;
        const top = root.getBoundingClientRect().top + root.clientTop - body.getBoundingClientRect().top;
        return { start: metrics.indexAt(top), end: metrics.indexAt(top + root.clientHeight) };
    }, [focus, bodyRef, metrics]);

    const updateRange = useCallback((sync: boolean) => {
        const next = readRange();
        if (!next) return;
        const apply = () => setRange((current) => (current?.start === next.start && current.end === next.end ? current : next));
        // Scroll events come just before the browser paints; rendering now avoids a blank frame.
        if (sync) flushSync(apply);
        else apply();
    }, [readRange]);

    useLayoutEffect(() => {
        const { root } = focus;
        if (!enabled || !root) return;
        const onScroll = () => updateRange(true);
        root.addEventListener('scroll', onScroll, { passive: true });
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => updateRange(false));
        observer?.observe(root);
        return () => {
            root.removeEventListener('scroll', onScroll);
            observer?.disconnect();
        };
    }, [enabled, focus, updateRange]);

    // Rows changed, or some were measured: other rows may be in view now.
    useLayoutEffect(() => {
        if (enabled) updateRange(false);
    });

    useLayoutEffect(() => {
        focus.rowOffset = enabled ? (index) => metrics.offset(index) : null;
        return () => { focus.rowOffset = null; };
    }, [enabled, focus, metrics]);

    // Measuring
    const elements = useRef(new Map<HTMLElement, string>());
    const applyHeights = useCallback((heights: Iterable<[string, number]>) => {
        const { root } = focus;
        const body = bodyRef.current;
        if (!root || !body) return;
        const viewTop = root.getBoundingClientRect().top - body.getBoundingClientRect().top;
        let changed = false;
        let shift = 0;
        for (const [id, height] of heights) {
            const index = indexById.get(id);
            if (index === undefined || !height) continue;
            const above = metrics.offset(index) < viewTop - shift;
            const change = metrics.measure(id, height);
            if (!change) continue;
            changed = true;
            // A row above the view turned out taller or shorter: move with it, so the rows in view stay put.
            if (above) shift += change;
        }
        if (!changed) return;
        if (shift) root.scrollTop += shift;
        setMeasureVersion((version) => version + 1);
    }, [focus, bodyRef, indexById, metrics]);

    const applyRef = useRef(applyHeights);
    applyRef.current = applyHeights;
    const observerRef = useRef<ResizeObserver | null>(null);

    // New rows are measured before the browser paints them.
    useLayoutEffect(() => {
        if (!measures) return;
        applyHeights([...elements.current].map(([element, id]) => [id, element.getBoundingClientRect().height]));
        focus.follow();
    });

    useLayoutEffect(() => {
        if (!measures || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver((entries) => {
            applyRef.current(entries.flatMap<[string, number]>(({ target, borderBoxSize }) => {
                const id = elements.current.get(target as HTMLElement);
                return id !== undefined && target.isConnected ? [[id, borderBoxSize?.[0]?.blockSize ?? target.getBoundingClientRect().height]] : [];
            }));
        });
        observerRef.current = observer;
        elements.current.forEach((_, element) => observer.observe(element));
        return () => {
            observerRef.current = null;
            observer.disconnect();
        };
    }, [measures]);

    /** Called by each row with its element, for as long as it is mounted. */
    const trackRow = useCallback((id: string, element: HTMLElement) => {
        elements.current.set(element, id);
        observerRef.current?.observe(element);
        return () => {
            elements.current.delete(element);
            observerRef.current?.unobserve(element);
        };
    }, []);

    if (!enabled) return { rows: rowIds.map<VirtualRow>((_, index) => ({ index })), bodyStyle: undefined, trackRow: undefined };

    const last = rowIds.length - 1;
    const start = range ? Math.max(0, Math.min(range.start, last) - virtual.overscan) : 0;
    const end = Math.min(last, range ? range.end + virtual.overscan : virtual.initialRows - 1);
    const rows: VirtualRow[] = [];
    for (let index = start; index <= end; index += 1) rows.push({ index });

    let paddingTop = rows.length ? metrics.offset(start) : 0;
    const active = activeRowId === null ? undefined : indexById.get(activeRowId);
    // The gap goes on the active row, so the rows in view don't re-render as it changes.
    if (active !== undefined && active < start) {
        rows.unshift({ index: active, marginBottom: metrics.offset(start) - metrics.offset(active) - metrics.height(active) });
        paddingTop = metrics.offset(active);
    } else if (active !== undefined && active > end) {
        rows.push({ index: active, marginTop: metrics.offset(active) - metrics.offset(end + 1) });
    }

    return {
        rows,
        bodyStyle: { boxSizing: 'border-box' as const, height: metrics.total, paddingTop },
        trackRow: measures ? trackRow : undefined
    };
};
