import { createContext, useContext, type CSSProperties } from 'react';
import type {
    AnyColumn, DataGridActions, DataGridColumnWidths, DataGridRowState, DataGridSelectionMode, DataGridSort
} from '../types';
import type { GridFocus } from '../utils/gridFocus';
import type { PlacedColumn } from '../utils/columnLayout';

export type RowPressOptions = { extend: boolean; toggle: boolean; event: Event };

/**
 * What cells and rows read. It changes with the columns and options but not with sort, selection
 * or widths, so those don't re-render every cell.
 */
export type DataGridContextValue = {
    rootClass: string;
    focus: GridFocus;
    columns: readonly PlacedColumn[];
    selectionMode: DataGridSelectionMode;
    /** Rows before the first one in `rows`, for server paging. */
    rowOffset: number;
    hasHeader: boolean;
    setHasHeader: (hasHeader: boolean) => void;
    pressRow: (rowId: string, options: RowPressOptions) => void;
    pressRowCheckbox: (rowId: string, options: RowPressOptions) => void;
    toggleAllRows: (event: Event) => void;
    pressSort: (columnId: string, additive: boolean, event: Event) => void;
    /** `undefined` goes back to the column's own width. */
    resizeColumn: (columnId: string, width: number | undefined, reason: 'drag' | 'keyboard' | 'escape-key', event: Event) => void;
    commitColumnWidths: (columnId: string, reason: 'drag' | 'keyboard', event: Event) => void;
    /** The column's width on screen, which can be more than its own when it grows. */
    measureColumn: (columnId: string) => number;
    /** Links the grid to the text of the empty or loading row while that is shown. */
    setStatusId: (id: string | undefined) => void;
    actions: DataGridActions;
};

export type VirtualOptions = {
    fixedHeight?: number;
    estimate: number;
    overscan: number;
    initialRows: number;
};

/** What the parts that show the whole grid's state read. */
export type DataGridStateContextValue = {
    columns: readonly AnyColumn[];
    rows: readonly any[];
    rowIds: readonly string[];
    indexById: Map<string, number>;
    sort: DataGridSort;
    selected: ReadonlySet<string>;
    selectedRows: readonly string[];
    hiddenColumns: readonly string[];
    isRowDisabled?: (row: any) => boolean;
    loading: boolean;
    /** The scrolling element; null until the grid has mounted. */
    rootElement: HTMLElement | null;
    rowHeight?: number;
    virtual?: VirtualOptions;
};

export type DataGridRowContextValue = DataGridRowState & {
    row: any;
    /** Height and gaps from virtualization. */
    style?: CSSProperties;
    /** Set when rows are measured. */
    trackRow?: (id: string, element: HTMLElement) => () => void;
};

export const DataGridContext = createContext<DataGridContextValue | null>(null);
export const DataGridStateContext = createContext<DataGridStateContextValue | null>(null);
export const DataGridWidthsContext = createContext<DataGridColumnWidths>({});
export const DataGridRowContext = createContext<DataGridRowContextValue | null>(null);
export const DataGridColumnContext = createContext<PlacedColumn | null>(null);

const required = <T, >(value: T | null, message: string): T => {
    if (value === null) throw new Error(message);
    return value;
};

export const useDataGridContext = () => required(useContext(DataGridContext), 'DataGrid parts must be used within DataGrid.Root');
export const useDataGridState = () => required(useContext(DataGridStateContext), 'DataGrid parts must be used within DataGrid.Root');
export const useDataGridRow = (part: string) => required(useContext(DataGridRowContext), `DataGrid.${part} must be used within DataGrid.Body`);
export const useDataGridColumn = (part: string) => required(useContext(DataGridColumnContext), `DataGrid.${part} must be used within DataGrid.Header or DataGrid.Row`);
