'use client';

import React from 'react';

import DataGridRoot from './fragments/DataGridRoot';
import DataGridHeader from './fragments/DataGridHeader';
import DataGridColumn from './fragments/DataGridColumn';
import DataGridSortTrigger from './fragments/DataGridSortTrigger';
import DataGridSortIndicator from './fragments/DataGridSortIndicator';
import DataGridResizeHandle from './fragments/DataGridResizeHandle';
import DataGridSelectAllCheckbox from './fragments/DataGridSelectAllCheckbox';
import DataGridBody from './fragments/DataGridBody';
import DataGridRow from './fragments/DataGridRow';
import DataGridCell from './fragments/DataGridCell';
import DataGridRowCheckbox from './fragments/DataGridRowCheckbox';
import DataGridEmpty from './fragments/DataGridEmpty';
import DataGridLoading from './fragments/DataGridLoading';

export type DataGridProps = React.HTMLAttributes<HTMLDivElement> & {
    children?: React.ReactNode;
};

type DataGridComponent = React.ForwardRefExoticComponent<DataGridProps & React.RefAttributes<HTMLDivElement>> & {
    Root: typeof DataGridRoot;
    Header: typeof DataGridHeader;
    Column: typeof DataGridColumn;
    SortTrigger: typeof DataGridSortTrigger;
    SortIndicator: typeof DataGridSortIndicator;
    ResizeHandle: typeof DataGridResizeHandle;
    SelectAllCheckbox: typeof DataGridSelectAllCheckbox;
    Body: typeof DataGridBody;
    Row: typeof DataGridRow;
    Cell: typeof DataGridCell;
    RowCheckbox: typeof DataGridRowCheckbox;
    Empty: typeof DataGridEmpty;
    Loading: typeof DataGridLoading;
};

/**
 * An interactive grid of rows and columns: keyboard navigation, sorting, selection, resizing,
 * pinning and virtualization. For a static table of data, use `Table`.
 *
 * Preview: released, but the API may still change in a minor version.
 */
const DataGrid = React.forwardRef<HTMLDivElement, DataGridProps>(function DataGrid(_props, _ref) {
    console.warn('Direct usage of DataGrid is not supported. Please use DataGrid.Root, DataGrid.Header, etc. instead.');
    return null;
}) as DataGridComponent;

DataGrid.displayName = 'DataGrid';

DataGrid.Root = DataGridRoot;
DataGrid.Header = DataGridHeader;
DataGrid.Column = DataGridColumn;
DataGrid.SortTrigger = DataGridSortTrigger;
DataGrid.SortIndicator = DataGridSortIndicator;
DataGrid.ResizeHandle = DataGridResizeHandle;
DataGrid.SelectAllCheckbox = DataGridSelectAllCheckbox;
DataGrid.Body = DataGridBody;
DataGrid.Row = DataGridRow;
DataGrid.Cell = DataGridCell;
DataGrid.RowCheckbox = DataGridRowCheckbox;
DataGrid.Empty = DataGridEmpty;
DataGrid.Loading = DataGridLoading;

export type { DataGridRootProps } from './fragments/DataGridRoot';
export type { DataGridHeaderProps } from './fragments/DataGridHeader';
export type { DataGridColumnProps } from './fragments/DataGridColumn';
export type { DataGridSortTriggerProps } from './fragments/DataGridSortTrigger';
export type { DataGridSortIndicatorProps } from './fragments/DataGridSortIndicator';
export type { DataGridResizeHandleProps } from './fragments/DataGridResizeHandle';
export type { DataGridSelectAllCheckboxProps } from './fragments/DataGridSelectAllCheckbox';
export type { DataGridBodyProps } from './fragments/DataGridBody';
export type { DataGridRowProps } from './fragments/DataGridRow';
export type { DataGridCellProps } from './fragments/DataGridCell';
export type { DataGridRowCheckboxProps } from './fragments/DataGridRowCheckbox';
export type { DataGridEmptyProps } from './fragments/DataGridEmpty';
export type { DataGridLoadingProps } from './fragments/DataGridLoading';
export type {
    DataGridActions, DataGridAlign, DataGridCellContext, DataGridColumn as DataGridColumnDefinition, DataGridColumnWidths,
    DataGridPin, DataGridRowState, DataGridSelectionMode, DataGridSort, DataGridSortDirection
} from './types';
export type {
    DataGridChangeDetails, DataGridResizeChangeDetails, DataGridResizeCommitDetails, DataGridSelectionChangeDetails,
    DataGridSortChangeDetails, DataGridVisibilityChangeDetails
} from './utils/changeDetails';
export { useDataGrid } from './utils/useDataGrid';
export type { UseDataGridResult } from './utils/useDataGrid';
export { sortRows } from './utils/sorting';
// Named part exports let React Server Components use `import * as DataGrid from '@radui/ui/DataGrid'`;
// property access on the default export is undefined across the client boundary.
export {
    DataGridRoot as Root,
    DataGridHeader as Header,
    DataGridColumn as Column,
    DataGridSortTrigger as SortTrigger,
    DataGridSortIndicator as SortIndicator,
    DataGridResizeHandle as ResizeHandle,
    DataGridSelectAllCheckbox as SelectAllCheckbox,
    DataGridBody as Body,
    DataGridRow as Row,
    DataGridCell as Cell,
    DataGridRowCheckbox as RowCheckbox,
    DataGridEmpty as Empty,
    DataGridLoading as Loading
};

export default DataGrid;
