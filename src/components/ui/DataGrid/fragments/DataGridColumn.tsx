'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { useDataGridColumn, useDataGridContext, useDataGridState } from '../context/DataGridContext';
import { useGridCell } from '../utils/useGridCell';
import DataGridResizeHandle from './DataGridResizeHandle';
import DataGridSortTrigger from './DataGridSortTrigger';

const COMPONENT_NAME = 'DataGridColumn';

export type DataGridColumnProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

const DataGridColumn = React.forwardRef<HTMLDivElement, DataGridColumnProps>(({ children, className, style, ...props }, forwardedRef) => {
    const { rootClass, focus } = useDataGridContext();
    const { sort } = useDataGridState();
    const { column, index, pin, pinEdge, pinStyle } = useDataGridColumn('Column');
    const cell = useGridCell(focus, null, column.id, forwardedRef as React.Ref<HTMLElement>);
    const direction = sort.find((entry) => entry.columnId === column.id)?.direction;

    return (
        <Primitive.div
            // Without it the name would take in the resize handle's: "Name Resize Name", read out for each cell.
            aria-label={props['aria-labelledby'] ? undefined : column.label ?? (typeof column.header === 'string' ? column.header : undefined)}
            {...props}
            ref={cell.ref}
            role="columnheader"
            tabIndex={cell.tabIndex}
            aria-colindex={index + 1}
            // "none" tells assistive technology the column can be sorted.
            aria-sort={direction ?? (column.sortable ? 'none' : undefined)}
            data-slot="data-grid-column"
            data-align={column.align}
            data-pinned={pin}
            data-pinned-edge={pinEdge ? '' : undefined}
            data-sort-direction={direction}
            className={clsx(rootClass && `${rootClass}-column`, className) || undefined}
            // The resize handle is placed against this element.
            style={{ position: 'relative', ...pinStyle, ...style }}
        >
            {children ?? (
                <>
                    {column.sortable ? <DataGridSortTrigger /> : column.header}
                    {column.resizable && <DataGridResizeHandle />}
                </>
            )}
        </Primitive.div>
    );
});

DataGridColumn.displayName = COMPONENT_NAME;

export default DataGridColumn;
