import type { DataGridActions, DataGridColumn, DataGridColumnWidths, DataGridSort } from '../types';
import { useContext } from 'react';
import { DataGridWidthsContext, useDataGridContext, useDataGridState } from '../context/DataGridContext';

export type UseDataGridResult<Row> = {
    /** Every column, hidden ones included. */
    columns: readonly DataGridColumn<Row>[];
    /** The rows in the order shown. */
    rows: readonly Row[];
    sort: DataGridSort;
    selectedRows: readonly string[];
    hiddenColumns: readonly string[];
    columnWidths: DataGridColumnWidths;
    loading: boolean;
    actions: DataGridActions;
};

/** The surrounding grid's state and actions, for your own parts such as a column menu. */
export const useDataGrid = <Row = any, >(): UseDataGridResult<Row> => {
    const { actions } = useDataGridContext();
    const { columns, rows, sort, selectedRows, hiddenColumns, loading } = useDataGridState();
    const columnWidths = useContext(DataGridWidthsContext);
    return { columns: columns as readonly DataGridColumn<Row>[], rows, sort, selectedRows, hiddenColumns, columnWidths, loading, actions };
};
