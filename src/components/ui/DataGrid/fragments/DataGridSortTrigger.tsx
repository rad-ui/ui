'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useDataGridColumn, useDataGridContext } from '../context/DataGridContext';
import DataGridSortIndicator from './DataGridSortIndicator';

const COMPONENT_NAME = 'DataGridSortTrigger';

export type DataGridSortTriggerProps = React.ComponentPropsWithoutRef<typeof Primitive.button>;

/** Sorts by its column: ascending, then descending, then off. */
const DataGridSortTrigger = React.forwardRef<HTMLButtonElement, DataGridSortTriggerProps>(({ children, className, onClick, onKeyDown, ...props }, forwardedRef) => {
    const { rootClass, pressSort } = useDataGridContext();
    const { column } = useDataGridColumn('SortTrigger');
    // Not every browser puts the modifier keys on the click it makes from Enter or Space.
    const additiveKeyRef = React.useRef(false);

    return (
        <Primitive.button
            type="button"
            {...props}
            ref={forwardedRef as React.Ref<HTMLElement>}
            data-slot="data-grid-sort-trigger"
            className={clsx(rootClass && `${rootClass}-sort-trigger`, className) || undefined}
            onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent) => {
                additiveKeyRef.current = event.shiftKey || event.ctrlKey || event.metaKey;
            })}
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => {
                const fromKey = event.detail === 0 && additiveKeyRef.current;
                additiveKeyRef.current = false;
                pressSort(column.id, event.shiftKey || event.ctrlKey || event.metaKey || fromKey, event.nativeEvent);
            })}
        >
            {children ?? (
                <>
                    {column.header ?? column.id}
                    <DataGridSortIndicator />
                </>
            )}
        </Primitive.button>
    );
});

DataGridSortTrigger.displayName = COMPONENT_NAME;

export default DataGridSortTrigger;
