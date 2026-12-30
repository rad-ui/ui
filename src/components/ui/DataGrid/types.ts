import type { ReactNode } from 'react';

export type DataGridRowId = string;
export type DataGridSortDirection = 'ascending' | 'descending';
/** Sorted columns, most important first. */
export type DataGridSort = { columnId: string; direction: DataGridSortDirection }[];
export type DataGridSelectionMode = 'none' | 'single' | 'multiple';
export type DataGridPin = 'start' | 'end';
export type DataGridAlign = 'start' | 'center' | 'end';
/** Column widths in pixels, by column id. */
export type DataGridColumnWidths = Record<string, number>;

export type DataGridCellContext<Row, Value = unknown> = {
    row: Row;
    rowId: DataGridRowId;
    /** Position of the row in the rows on screen order (after sorting), from 0. */
    rowIndex: number;
    value: Value;
    columnId: string;
};

export type DataGridColumnBase = {
    /** Unique among the columns. */
    id: string;
    /** Header content. */
    header?: ReactNode;
    /** Plain-text name, for labels such as the resize handle's. Defaults to `header` when that is a string, else `id`. */
    label?: string;
    /** Width in pixels before the user resizes the column. Defaults to 150. */
    width?: number;
    /** Smallest width in pixels. Defaults to 48. */
    minWidth?: number;
    /** Largest width in pixels. */
    maxWidth?: number;
    /** Share of the leftover width this column takes, like `flex-grow`. Pinned and resized columns ignore it. */
    grow?: number;
    /** Keeps the column in view at the start or end edge while the others scroll. */
    pin?: DataGridPin;
    align?: DataGridAlign;
    /** The user can sort by this column. Needs an `accessor` unless sorting is manual. */
    sortable?: boolean;
    /** The user can resize this column. */
    resizable?: boolean;
    /** This column names the row: its cells become row headers, read out as the user moves between rows. */
    rowHeader?: boolean;
};

type ColumnValue<Row, Value> = {
    /** Cell content. Defaults to the value as text. */
    cell?: (context: DataGridCellContext<Row, Value>) => ReactNode;
    /** Ascending order of two values, for sorting. Empty values (null, undefined, NaN) always go last. */
    compare?: (a: NonNullable<Value>, b: NonNullable<Value>) => number;
};

type KeyColumn<Row> = {
    [Key in keyof Row & string]: DataGridColumnBase & ColumnValue<Row, Row[Key]> & {
        /** The row's key, or a function of the row, that gives this column's value. */
        accessor: Key;
    };
}[keyof Row & string];

type ComputedColumn<Row> = DataGridColumnBase & ColumnValue<Row, any> & {
    /** The row's key, or a function of the row, that gives this column's value. */
    accessor?: (row: Row) => unknown;
};

export type DataGridColumn<Row> = KeyColumn<Row> | ComputedColumn<Row>;

/** A column as the parts use it, whatever the row type. */
export type AnyColumn = DataGridColumnBase & {
    accessor?: string | ((row: any) => unknown);
    cell?: (context: DataGridCellContext<any, any>) => ReactNode;
    compare?: (a: any, b: any) => number;
};

/** What a `DataGrid.Body` render function is told about each row. */
export type DataGridRowState = {
    id: DataGridRowId;
    /** Position after sorting, from 0. */
    index: number;
    selected: boolean;
    disabled: boolean;
};

export type DataGridActions = {
    /** Focuses a cell, scrolling to it. `rowId: null` is the header row. */
    focusCell: (rowId: DataGridRowId | null, columnId: string) => void;
    /** Scrolls a row into view without moving focus. */
    scrollToRow: (rowId: DataGridRowId) => void;
    /** Shows or hides a column, with reason `'imperative-action'`. */
    setColumnHidden: (columnId: string, hidden: boolean) => void;
};
