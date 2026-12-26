'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { composeRefs } from '~/core/utils/mergeProps';
import { DataGridColumnContext, useDataGridContext } from '../context/DataGridContext';
import type { DataGridColumn as ColumnDefinition } from '../types';
import DataGridColumn from './DataGridColumn';

const COMPONENT_NAME = 'DataGridHeader';

export type DataGridHeaderProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.div>, 'children' | 'asChild'> & {
    /** Renders a column's header, a `DataGrid.Column`. Without it each column gets the default one. */
    children?: (column: ColumnDefinition<any>) => React.ReactNode;
    /** Keeps the header in view while the rows scroll. Defaults to true. */
    sticky?: boolean;
};

const DataGridHeader = React.forwardRef<HTMLDivElement, DataGridHeaderProps>(({ children, sticky = true, className, style, ...props }, forwardedRef) => {
    const { rootClass, focus, columns, setHasHeader } = useDataGridContext();
    const headerRef = React.useRef<HTMLElement | null>(null);
    const ref = React.useMemo(() => composeRefs<HTMLElement>(headerRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);

    useLayoutEffect(() => {
        focus.header = headerRef.current;
        focus.stickyHeader = sticky;
        setHasHeader(true);
        return () => {
            focus.header = null;
            setHasHeader(false);
        };
    }, [focus, sticky, setHasHeader]);

    return (
        <Primitive.div
            {...props}
            ref={ref}
            role="rowgroup"
            data-slot="data-grid-header"
            data-sticky={sticky ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-header`, className) || undefined}
            style={{
                width: 'max(100%, var(--data-grid-width))',
                // Above the pinned cells of the rows that scroll under it.
                ...(sticky ? { position: 'sticky', top: 0, zIndex: 2 } : null),
                ...style
            }}
        >
            <div
                role="row"
                aria-rowindex={1}
                data-slot="data-grid-header-row"
                className={rootClass ? `${rootClass}-header-row` : undefined}
                style={{ display: 'grid', gridTemplateColumns: 'var(--data-grid-columns)' }}
            >
                {columns.map((placed) => (
                    <DataGridColumnContext.Provider key={placed.column.id} value={placed}>
                        {children ? children(placed.column as ColumnDefinition<any>) : <DataGridColumn />}
                    </DataGridColumnContext.Provider>
                ))}
            </div>
        </Primitive.div>
    );
});

DataGridHeader.displayName = COMPONENT_NAME;

export default DataGridHeader;
