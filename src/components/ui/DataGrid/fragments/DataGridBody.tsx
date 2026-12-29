'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { composeRefs } from '~/core/utils/mergeProps';
import { DataGridRowContext, useDataGridContext, useDataGridState, type DataGridRowContextValue } from '../context/DataGridContext';
import type { DataGridRowState } from '../types';
import { useVirtualRows } from '../utils/useVirtualRows';
import DataGridRow from './DataGridRow';

const COMPONENT_NAME = 'DataGridBody';

type RenderRow = (row: any, state: DataGridRowState) => React.ReactNode;

export type DataGridBodyProps<Row = any> = Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> & {
    /** Renders a row, a `DataGrid.Row`. Without it each row gets the default one. */
    children?: (row: Row, state: DataGridRowState) => React.ReactNode;
};

const noActiveRow = () => null;

type RowSlotProps = DataGridRowState & Pick<DataGridRowContextValue, 'row' | 'trackRow'> & {
    height?: number;
    marginTop?: number;
    marginBottom?: number;
    render?: RenderRow;
};

/** Gives one row its context. Memoized: scrolling and selecting only render the rows they change. */
const RowSlot = React.memo(function RowSlot({ row, id, index, selected, disabled, trackRow, height, marginTop, marginBottom, render }: RowSlotProps) {
    const value = React.useMemo<DataGridRowContextValue>(() => ({
        row, id, index, selected, disabled, trackRow, style: { height, marginTop, marginBottom }
    }), [row, id, index, selected, disabled, trackRow, height, marginTop, marginBottom]);
    return (
        <DataGridRowContext.Provider value={value}>
            {render ? render(row, { id, index, selected, disabled }) : <DataGridRow />}
        </DataGridRowContext.Provider>
    );
});

const DataGridBodyImpl = ({ children, className, style, ...props }: DataGridBodyProps, forwardedRef: React.ForwardedRef<HTMLDivElement>) => {
    const { rootClass, focus } = useDataGridContext();
    const { rows, rowIds, indexById, selected, isRowDisabled, rootElement, rowHeight, virtual } = useDataGridState();
    const bodyRef = React.useRef<HTMLElement | null>(null);
    const ref = React.useMemo(() => composeRefs<HTMLElement>(bodyRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);
    // Only a virtualized body places the active row itself.
    const getActiveRowId = virtual ? focus.getActiveRowId : noActiveRow;
    const activeRowId = React.useSyncExternalStore(focus.subscribe, getActiveRowId, getActiveRowId);
    const isEmpty = !rows.length;
    const layout = useVirtualRows(virtual, rowIds, indexById, activeRowId, focus, rootElement, bodyRef);

    useLayoutEffect(() => {
        focus.body = bodyRef.current;
        return () => { focus.body = null; };
        // The element comes and goes with the rows.
    }, [focus, isEmpty]);

    // The empty and loading parts take the place of a body with nothing in it.
    if (isEmpty) return null;
    return (
        <Primitive.div
            {...props}
            ref={ref}
            role="rowgroup"
            data-slot="data-grid-body"
            className={clsx(rootClass && `${rootClass}-body`, className) || undefined}
            style={{ width: 'max(100%, var(--data-grid-width))', ...layout.bodyStyle, ...style }}
        >
            {layout.rows.map(({ index, marginTop, marginBottom }) => (
                <RowSlot
                    key={rowIds[index]}
                    row={rows[index]}
                    id={rowIds[index]}
                    index={index}
                    selected={selected.has(rowIds[index])}
                    disabled={Boolean(isRowDisabled?.(rows[index]))}
                    trackRow={layout.trackRow}
                    height={rowHeight}
                    marginTop={marginTop}
                    marginBottom={marginBottom}
                    render={children}
                />
            ))}
        </Primitive.div>
    );
};

const DataGridBody = React.forwardRef(DataGridBodyImpl) as unknown as {
    <Row = any>(props: DataGridBodyProps<Row> & React.RefAttributes<HTMLDivElement>): React.ReactElement | null;
    displayName?: string;
};

DataGridBody.displayName = COMPONENT_NAME;

export default DataGridBody;
