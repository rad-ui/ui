'use client';
import React from 'react';
import { useDataGridState } from '../context/DataGridContext';
import DataGridStatusRow, { type DataGridStatusRowProps } from './DataGridStatusRow';

const COMPONENT_NAME = 'DataGridEmpty';

export type DataGridEmptyProps = DataGridStatusRowProps;

/** Shown when there are no rows and none are loading. */
const DataGridEmpty = React.forwardRef<HTMLDivElement, DataGridEmptyProps>((props, forwardedRef) => {
    const { rows, loading } = useDataGridState();
    return rows.length === 0 && !loading ? <DataGridStatusRow {...props} ref={forwardedRef} part="empty" /> : null;
});

DataGridEmpty.displayName = COMPONENT_NAME;

export default DataGridEmpty;
