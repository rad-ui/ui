'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { useDataGridColumn, useDataGridContext, useDataGridRow } from '../context/DataGridContext';
import { cellValue } from '../utils/sorting';
import { useGridCell } from '../utils/useGridCell';

const COMPONENT_NAME = 'DataGridCell';

export type DataGridCellProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

const valueText = (value: unknown): React.ReactNode => {
    if (value === null || value === undefined) return null;
    return React.isValidElement(value) || Array.isArray(value) ? value as React.ReactNode : String(value);
};

const DataGridCell = React.forwardRef<HTMLDivElement, DataGridCellProps>(({ children, className, style, ...props }, forwardedRef) => {
    const { rootClass, focus } = useDataGridContext();
    const { row, id, index: rowIndex } = useDataGridRow('Cell');
    const { column, index, pin, pinEdge, pinStyle } = useDataGridColumn('Cell');
    const cell = useGridCell(focus, id, column.id, forwardedRef as React.Ref<HTMLElement>);

    let content = children;
    if (content === undefined) {
        const value = cellValue(column, row);
        content = column.cell ? column.cell({ row, rowId: id, rowIndex, value, columnId: column.id }) : valueText(value);
    }

    return (
        <Primitive.div
            {...props}
            ref={cell.ref}
            role={column.rowHeader ? 'rowheader' : 'gridcell'}
            tabIndex={cell.tabIndex}
            aria-colindex={index + 1}
            data-slot="data-grid-cell"
            data-align={column.align}
            data-pinned={pin}
            data-pinned-edge={pinEdge ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-cell`, className) || undefined}
            style={pinStyle || style ? { ...pinStyle, ...style } : undefined}
        >
            {content}
        </Primitive.div>
    );
});

DataGridCell.displayName = COMPONENT_NAME;

export default DataGridCell;
