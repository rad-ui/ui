'use client';
import React from 'react';
import { useDataGridState } from '../context/DataGridContext';
import DataGridStatusRow, { type DataGridStatusRowProps } from './DataGridStatusRow';

const COMPONENT_NAME = 'DataGridLoading';

export type DataGridLoadingProps = DataGridStatusRowProps;

/** Shown while the grid is `loading`, below any rows it already has. */
const DataGridLoading = React.forwardRef<HTMLDivElement, DataGridLoadingProps>((props, forwardedRef) => {
    const { loading } = useDataGridState();
    return loading ? <DataGridStatusRow {...props} ref={forwardedRef} part="loading" /> : null;
});

DataGridLoading.displayName = COMPONENT_NAME;

export default DataGridLoading;
