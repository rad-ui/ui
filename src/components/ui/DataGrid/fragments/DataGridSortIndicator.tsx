'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { useDataGridColumn, useDataGridContext, useDataGridState } from '../context/DataGridContext';
import type { DataGridSortDirection } from '../types';

const COMPONENT_NAME = 'DataGridSortIndicator';

export type DataGridSortIndicatorProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.span>, 'children' | 'asChild'> & {
    /** Content, or a function of the column's direction and its place among several sorted columns, from 1. */
    children?: React.ReactNode | ((state: { direction?: DataGridSortDirection; priority?: number }) => React.ReactNode);
};

/** Shows the sort direction to sighted users; assistive technology reads it from the header's `aria-sort`. */
const DataGridSortIndicator = React.forwardRef<HTMLSpanElement, DataGridSortIndicatorProps>(({ children, className, ...props }, forwardedRef) => {
    const { rootClass } = useDataGridContext();
    const { sort } = useDataGridState();
    const { column } = useDataGridColumn('SortIndicator');
    const index = sort.findIndex((entry) => entry.columnId === column.id);
    const direction = sort[index]?.direction;
    const priority = direction && sort.length > 1 ? index + 1 : undefined;

    return (
        <Primitive.span
            aria-hidden="true"
            {...props}
            ref={forwardedRef as React.Ref<HTMLElement>}
            data-slot="data-grid-sort-indicator"
            data-sort-direction={direction}
            data-sort-priority={priority}
            className={clsx(rootClass && `${rootClass}-sort-indicator`, className) || undefined}
        >
            {typeof children === 'function' ? children({ direction, priority }) : children}
        </Primitive.span>
    );
});

DataGridSortIndicator.displayName = COMPONENT_NAME;

export default DataGridSortIndicator;
