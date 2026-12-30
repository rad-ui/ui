'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useDataGridContext } from '../context/DataGridContext';

export type DataGridStatusRowProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/**
 * A row that holds a message instead of data. A grid may only contain rows, so the message sits
 * in a cell across all columns; the grid's description points at it, so it is read out when
 * focus enters the grid.
 */
const DataGridStatusRow = React.forwardRef<HTMLDivElement, DataGridStatusRowProps & { part: 'empty' | 'loading' }>(({ part, id: idProp, className, children, style, ...props }, forwardedRef) => {
    const { rootClass, columns, setStatusId } = useDataGridContext();
    const generatedId = React.useId();
    const id = idProp ?? generatedId;

    useLayoutEffect(() => {
        setStatusId(id);
        return () => setStatusId(undefined);
    }, [id, setStatusId]);

    return (
        <div role="rowgroup">
            <div role="row">
                <Primitive.div
                    {...props}
                    ref={forwardedRef as React.Ref<HTMLElement>}
                    id={id}
                    role="gridcell"
                    aria-colspan={columns.length || undefined}
                    data-slot={`data-grid-${part}`}
                    className={clsx(rootClass && `${rootClass}-${part}`, className) || undefined}
                    // Stays in the middle of the view when the columns are wider than it.
                    style={{ position: 'sticky', insetInlineStart: 0, boxSizing: 'border-box', ...style }}
                >
                    {children}
                </Primitive.div>
            </div>
        </div>
    );
});

DataGridStatusRow.displayName = 'DataGridStatusRow';

export default DataGridStatusRow;
