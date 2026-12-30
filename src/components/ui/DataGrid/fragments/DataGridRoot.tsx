'use client';
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useDirection } from '~/core/hooks/useDirection';
import { composeRefs } from '~/core/utils/mergeProps';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import {
    DataGridContext, DataGridStateContext, DataGridWidthsContext,
    type DataGridContextValue, type DataGridStateContextValue
} from '../context/DataGridContext';
import type {
    AnyColumn, DataGridActions, DataGridColumn, DataGridColumnWidths, DataGridSelectionMode, DataGridSort
} from '../types';
import {
    createColumnChangeDetails,
    type DataGridResizeChangeDetails, type DataGridResizeCommitDetails, type DataGridSelectionChangeDetails,
    type DataGridSortChangeDetails, type DataGridVisibilityChangeDetails
} from '../utils/changeDetails';
import { clampWidth, columnWidth, layoutVariables, placeColumns } from '../utils/columnLayout';
import { GridFocus } from '../utils/gridFocus';
import { nextSort, sortOrder } from '../utils/sorting';
import { useDetailedState } from '../utils/useDetailedState';
import { useGridKeyboard } from '../utils/useGridKeyboard';
import { useRowSelection } from '../utils/useRowSelection';

const COMPONENT_NAME = 'DataGrid';

const NO_SORT: DataGridSort = [];
const NO_IDS: string[] = [];
const NO_WIDTHS: DataGridColumnWidths = {};

const defaultRowId = (row: any, index: number): string => (row?.id === undefined || row?.id === null ? String(index) : String(row.id));

export type DataGridRootProps<Row> = Omit<React.ComponentPropsWithoutRef<'div'>, 'dir' | 'role'> & {
    /** The rows to show. Keep the array stable between renders: a new one is sorted again. */
    rows: readonly Row[];
    /** The columns, in order. Keep the array stable between renders. */
    columns: readonly DataGridColumn<Row>[];
    /** A row's unique id. Defaults to `row.id`, else the row's index. */
    getRowId?: (row: Row, index: number) => string;

    /** Sorted columns, most important first (controlled). */
    sort?: DataGridSort;
    defaultSort?: DataGridSort;
    onSortChange?: (sort: DataGridSort, details: DataGridSortChangeDetails) => void;
    /** `multiple` lets Shift, Ctrl or Cmd with a header press sort by several columns. Defaults to `single`. */
    sortMode?: 'single' | 'multiple';
    /** `rows` are already sorted, for example by a server: `sort` is only shown and reported. */
    manualSorting?: boolean;
    /** Locale for sorting text. Set it when rendering on a server, whose own locale may differ. */
    locale?: string;

    /** Defaults to `none`. */
    selectionMode?: DataGridSelectionMode;
    /** Ids of the selected rows (controlled). */
    selectedRows?: readonly string[];
    defaultSelectedRows?: readonly string[];
    onSelectedRowsChange?: (rowIds: string[], details: DataGridSelectionChangeDetails) => void;
    /** What pressing a row does: `toggle` it (default), `replace` the selection, or `none`. */
    rowPressSelection?: 'toggle' | 'replace' | 'none';
    /** Disabled rows can be read and focused but not selected. */
    isRowDisabled?: (row: Row) => boolean;

    /** Widths of the columns the user resized, by column id (controlled). */
    columnWidths?: DataGridColumnWidths;
    defaultColumnWidths?: DataGridColumnWidths;
    /** Called on every step of a resize. */
    onColumnWidthsChange?: (widths: DataGridColumnWidths, details: DataGridResizeChangeDetails) => void;
    /** Called once when a resize ends, for saving. */
    onColumnWidthsCommit?: (widths: DataGridColumnWidths, details: DataGridResizeCommitDetails) => void;

    /** Ids of the hidden columns (controlled). */
    hiddenColumns?: readonly string[];
    defaultHiddenColumns?: readonly string[];
    onHiddenColumnsChange?: (columnIds: string[], details: DataGridVisibilityChangeDetails) => void;

    /** All the rows there are, when `rows` is only one page of them. `-1` when unknown. */
    rowCount?: number;
    /** How many rows come before `rows`, for server paging. */
    rowOffset?: number;

    /** Rows are being fetched: shows `DataGrid.Loading` and marks the grid busy. */
    loading?: boolean;

    /** Renders only the rows in view. The grid needs a height for this. */
    virtualized?: boolean;
    /** Height of every row in pixels. Leave it out to size rows by their content. */
    rowHeight?: number;
    /** With `virtualized` and no `rowHeight`: a typical height, used until a row is measured. Defaults to 40. */
    estimatedRowHeight?: number;
    /** With `virtualized`: extra rows to render above and below the view. Defaults to 5. */
    overscan?: number;
    /** With `virtualized`: rows to render on the server and before the grid is measured. Defaults to 20. */
    initialRenderedRows?: number;

    /** Reading direction. In `rtl`, Left and Right swap. Defaults to the DirectionProvider's. */
    dir?: 'ltr' | 'rtl';
    actionsRef?: React.Ref<DataGridActions>;
    customRootClass?: string;
    asChild?: boolean;
};

const DataGridRootImpl = <Row, >({
    rows, columns, getRowId = defaultRowId,
    sort: sortProp, defaultSort = NO_SORT, onSortChange, sortMode = 'single', manualSorting = false, locale,
    selectionMode = 'none', selectedRows: selectedRowsProp, defaultSelectedRows = NO_IDS, onSelectedRowsChange,
    rowPressSelection = 'toggle', isRowDisabled,
    columnWidths: columnWidthsProp, defaultColumnWidths = NO_WIDTHS, onColumnWidthsChange, onColumnWidthsCommit,
    hiddenColumns: hiddenColumnsProp, defaultHiddenColumns = NO_IDS, onHiddenColumnsChange,
    rowCount, rowOffset = 0, loading = false,
    virtualized = false, rowHeight, estimatedRowHeight = 40, overscan = 5, initialRenderedRows = 20,
    dir: dirProp, actionsRef, customRootClass = '', className, style, children,
    onKeyDown, onFocus, onBlur, onMouseDown,
    'aria-describedby': describedBy,
    ...props
}: DataGridRootProps<Row>, forwardedRef: React.ForwardedRef<HTMLDivElement>) => {
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(dirProp);
    const [focus] = useState(() => new GridFocus());
    const [hasHeader, setHasHeader] = useState(true);
    const [rootElement, setRootElement] = useState<HTMLElement | null>(null);
    const [statusId, setStatusId] = useState<string | undefined>();

    // State
    const [sort, changeSort, readSort] = useDetailedState<DataGridSort, DataGridSortChangeDetails>(sortProp, defaultSort, onSortChange);
    const [widths, changeWidths, readWidths] = useDetailedState<DataGridColumnWidths, DataGridResizeChangeDetails>(columnWidthsProp, defaultColumnWidths, onColumnWidthsChange);
    const [hidden, changeHidden, readHidden] = useDetailedState<readonly string[], DataGridVisibilityChangeDetails>(
        hiddenColumnsProp,
        defaultHiddenColumns,
        onHiddenColumnsChange as ((ids: readonly string[], details: DataGridVisibilityChangeDetails) => void) | undefined
    );

    // Rows and columns as shown. Ids come from the unsorted rows, so an index id survives sorting.
    const order = useMemo(() => (manualSorting ? null : sortOrder(rows, columns as readonly AnyColumn[], sort, locale)), [rows, columns, sort, locale, manualSorting]);
    const sortedRows = useMemo(() => order?.map((index) => rows[index]) ?? rows, [order, rows]);
    const rowIds = useMemo(() => {
        const ids = rows.map(getRowId);
        return order?.map((index) => ids[index]) ?? ids;
        // An inline getRowId must not rebuild everything on each render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order, rows]);
    const indexById = useMemo(() => new Map(rowIds.map((id, index) => [id, index])), [rowIds]);
    const placed = useMemo(() => placeColumns(columns as readonly AnyColumn[], hidden), [columns, hidden]);
    const variables = useMemo(() => layoutVariables(placed, widths), [placed, widths]);
    focus.setModel({ rowIds, indexById, columns: placed, hasHeader });

    const isDisabled = (rowId: string) => {
        const index = indexById.get(rowId);
        return index !== undefined && Boolean(isRowDisabled?.(sortedRows[index]));
    };
    const selection = useRowSelection({
        mode: selectionMode,
        replace: rowPressSelection === 'replace',
        selectedRows: selectedRowsProp,
        defaultSelectedRows,
        onSelectedRowsChange,
        rowIds,
        indexById,
        isDisabled
    });

    const latest = useRef({ placed, sortMode, rowPressSelection, onColumnWidthsCommit });
    latest.current = { placed, sortMode, rowPressSelection, onColumnWidthsCommit };

    // What the resize in progress has come to, for the commit at its end.
    const resized = useRef<DataGridColumnWidths | null>(null);
    const resizeColumn = useCallback<DataGridContextValue['resizeColumn']>((columnId, width, reason, event) => {
        const column = latest.current.placed.find((entry) => entry.column.id === columnId)?.column;
        const current = readWidths();
        if (!column) return;
        if (reason === 'escape-key') resized.current = null;
        const next = { ...current };
        if (width === undefined) delete next[columnId];
        else next[columnId] = Math.round(clampWidth(column, width));
        if (next[columnId] === current[columnId]) return;
        const details = createColumnChangeDetails(reason, event, columnId);
        changeWidths(next, details);
        if (!details.isCanceled) resized.current = reason === 'escape-key' ? null : next;
    }, [changeWidths, readWidths]);
    const commitColumnWidths = useCallback<DataGridContextValue['commitColumnWidths']>((columnId, reason, event) => {
        const final = resized.current;
        resized.current = null;
        if (final) latest.current.onColumnWidthsCommit?.(final, { reason, event, columnId });
    }, []);

    const measureColumn = useCallback((columnId: string) => {
        const entry = latest.current.placed.find(({ column }) => column.id === columnId);
        // Rendered width first: a growing column is wider than the width it asks for.
        return focus.cellWidth(columnId) || (entry ? columnWidth(entry.column, readWidths()) : 0);
    }, [focus, readWidths]);

    const actions = useMemo<DataGridActions>(() => ({
        focusCell: (rowId, columnId) => focus.focusCell({ rowId, columnId }),
        scrollToRow: (rowId) => focus.scrollToRow(rowId),
        setColumnHidden: (columnId, hide) => {
            const current = readHidden();
            if (current.includes(columnId) === hide) return;
            changeHidden(
                hide ? [...current, columnId] : current.filter((id) => id !== columnId),
                createColumnChangeDetails('imperative-action', undefined, columnId)
            );
        }
    }), [focus, changeHidden, readHidden]);
    useImperativeHandle(actionsRef, () => actions, [actions]);

    const { press, toggleAll } = selection;
    const context = useMemo<DataGridContextValue>(() => ({
        rootClass,
        focus,
        columns: placed,
        selectionMode,
        rowOffset,
        hasHeader,
        setHasHeader,
        pressRow: (rowId, options) => {
            if (latest.current.rowPressSelection !== 'none') press(rowId, options, 'row-press', focus.getActiveRowId());
        },
        pressRowCheckbox: (rowId, options) => press(rowId, options, 'checkbox-press', focus.getActiveRowId()),
        toggleAllRows: toggleAll,
        pressSort: (columnId, additive, event) => {
            const multiple = additive && latest.current.sortMode === 'multiple';
            changeSort(nextSort(readSort(), columnId, multiple), createColumnChangeDetails('trigger-press', event, columnId));
        },
        resizeColumn,
        commitColumnWidths,
        measureColumn,
        setStatusId,
        actions
    }), [rootClass, focus, placed, selectionMode, rowOffset, hasHeader, press, toggleAll, changeSort, readSort, resizeColumn, commitColumnWidths, measureColumn, actions]);

    const state = useMemo<DataGridStateContextValue>(() => ({
        columns: columns as readonly AnyColumn[],
        rows: sortedRows,
        rowIds,
        indexById,
        sort,
        selected: selection.selected,
        selectedRows: selection.selectedRows,
        hiddenColumns: hidden,
        isRowDisabled: isRowDisabled as ((row: any) => boolean) | undefined,
        loading,
        rootElement,
        rowHeight,
        virtual: virtualized
            ? { fixedHeight: rowHeight, estimate: rowHeight ?? estimatedRowHeight, overscan, initialRows: initialRenderedRows }
            : undefined
    }), [columns, sortedRows, rowIds, indexById, sort, selection.selected, selection.selectedRows, hidden, isRowDisabled, loading, rootElement, rowHeight, virtualized, estimatedRowHeight, overscan, initialRenderedRows]);

    // Focus
    const rootRef = useRef<HTMLElement | null>(null);
    const ref = useMemo(() => composeRefs<HTMLElement>(rootRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);
    useLayoutEffect(() => {
        focus.root = rootRef.current;
        // The header's own effect ran first, so without one there is no header at all.
        if (!focus.header) setHasHeader(false);
        // Parts mount before the grid's element is known; the body needs it to follow the scroll.
        setRootElement(rootRef.current);
        focus.reconcile();
    }, [focus, rowIds, placed, hasHeader]);
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        return focus.observe(root);
    }, [focus]);

    const keyboard = useGridKeyboard({
        focus,
        rtl: dir === 'rtl',
        selectionMode,
        selection,
        resizeColumn,
        measureColumn,
        commitColumnWidths
    });

    const count = rowCount ?? rows.length;
    return (
        <DataGridContext.Provider value={context}>
            <DataGridStateContext.Provider value={state}>
                <DataGridWidthsContext.Provider value={widths}>
                    <Primitive.div
                        {...props}
                        ref={ref}
                        role="grid"
                        dir={dir}
                        // The grid scrolls, and some browsers make scrollers a tab stop of their own.
                        tabIndex={-1}
                        aria-rowcount={count < 0 ? -1 : count + (hasHeader ? 1 : 0)}
                        aria-colcount={placed.length}
                        aria-multiselectable={selectionMode === 'multiple' ? true : undefined}
                        aria-busy={loading ? true : undefined}
                        aria-describedby={[describedBy, statusId].filter(Boolean).join(' ') || undefined}
                        data-loading={loading ? '' : undefined}
                        data-empty={!loading && rows.length === 0 ? '' : undefined}
                        className={clsx(rootClass && `${rootClass}-root`, className) || undefined}
                        style={{
                            overflow: 'auto',
                            // The grid holds its own place when rows above the view are measured.
                            ...(virtualized ? { overflowAnchor: 'none' } : null),
                            ...variables,
                            ...style
                        } as React.CSSProperties}
                        onKeyDown={composeEventHandlers(onKeyDown, keyboard.onKeyDown)}
                        onFocus={composeEventHandlers(onFocus, keyboard.onFocus)}
                        onBlur={composeEventHandlers(onBlur, keyboard.onBlur)}
                        onMouseDown={composeEventHandlers(onMouseDown, keyboard.onMouseDown)}
                    >
                        {children}
                    </Primitive.div>
                </DataGridWidthsContext.Provider>
            </DataGridStateContext.Provider>
        </DataGridContext.Provider>
    );
};

const DataGridRoot = React.forwardRef(DataGridRootImpl) as unknown as {
    <Row>(props: DataGridRootProps<Row> & React.RefAttributes<HTMLDivElement>): React.ReactElement;
    displayName?: string;
};

DataGridRoot.displayName = COMPONENT_NAME;

export default DataGridRoot;
