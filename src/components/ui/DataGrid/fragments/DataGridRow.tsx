'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { composeRefs } from '~/core/utils/mergeProps';
import { DataGridColumnContext, useDataGridContext, useDataGridRow } from '../context/DataGridContext';
import type { DataGridColumn as ColumnDefinition } from '../types';
import { isInteractivePress } from '../utils/widgets';
import DataGridCell from './DataGridCell';

const COMPONENT_NAME = 'DataGridRow';

export type DataGridRowProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.div>, 'children' | 'asChild'> & {
    /** Renders the row's cell for a column, a `DataGrid.Cell`. Without it each cell gets the default one. */
    children?: (column: ColumnDefinition<any>) => React.ReactNode;
};

const DataGridRow = React.forwardRef<HTMLDivElement, DataGridRowProps>(({ children, className, style, onClick, ...props }, forwardedRef) => {
    const { rootClass, focus, columns, selectionMode, rowOffset, hasHeader, pressRow } = useDataGridContext();
    const { id, index, selected, disabled, style: layoutStyle, trackRow } = useDataGridRow('Row');
    const rowRef = React.useRef<HTMLElement | null>(null);
    const ref = React.useMemo(() => composeRefs<HTMLElement>(rowRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);

    useLayoutEffect(() => {
        if (trackRow && rowRef.current) return trackRow(id, rowRef.current);
    }, [trackRow, id]);

    const selectable = selectionMode !== 'none';
    return (
        <Primitive.div
            {...props}
            ref={ref}
            role="row"
            aria-rowindex={rowOffset + index + (hasHeader ? 2 : 1)}
            // Left out for a row that can't be selected, which is how ARIA says so.
            aria-selected={selectable && (selected || !disabled) ? selected : undefined}
            aria-disabled={disabled || undefined}
            data-slot="data-grid-row"
            data-state={selectable ? (selected ? 'selected' : 'unselected') : undefined}
            data-disabled={disabled ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-row`, className) || undefined}
            style={{ boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'var(--data-grid-columns)', ...layoutStyle, ...style }}
            // The keyboard way to select is on the grid: Space, and Shift with the arrow keys.
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => {
                const row = event.currentTarget;
                // Not for a click in a popup opened from this row, which bubbles here through React.
                if (!selectable || !row.contains(event.target as Node) || isInteractivePress(event.target, row, focus.managed)) return;
                // Dragging to select text ends in a click too.
                const text = row.ownerDocument.getSelection?.();
                if (!event.shiftKey && text?.isCollapsed === false && (row.contains(text.anchorNode) || row.contains(text.focusNode))) return;
                pressRow(id, { extend: event.shiftKey, toggle: event.ctrlKey || event.metaKey, event: event.nativeEvent });
                const cell = event.shiftKey && focus.cellOf(event.target);
                if (cell) focus.focusCell(cell.position);
            })}
        >
            {columns.map((placed) => (
                <DataGridColumnContext.Provider key={placed.column.id} value={placed}>
                    {children ? children(placed.column as ColumnDefinition<any>) : <DataGridCell />}
                </DataGridColumnContext.Provider>
            ))}
        </Primitive.div>
    );
});

DataGridRow.displayName = COMPONENT_NAME;

export default DataGridRow;
