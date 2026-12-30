'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useDataGridContext, useDataGridState } from '../context/DataGridContext';

const COMPONENT_NAME = 'DataGridSelectAllCheckbox';

export type DataGridSelectAllCheckboxProps = React.ComponentPropsWithoutRef<typeof Primitive.button>;

/** Selects every row in `rows` that isn't disabled, or clears them when all are selected. */
const DataGridSelectAllCheckbox = React.forwardRef<HTMLButtonElement, DataGridSelectAllCheckboxProps>(({ className, onClick, disabled, ...props }, forwardedRef) => {
    const { rootClass, selectionMode, toggleAllRows } = useDataGridContext();
    const { rows, rowIds, selected, isRowDisabled } = useDataGridState();
    const { total, chosen } = React.useMemo(() => {
        const selectable = rowIds.filter((_, index) => !isRowDisabled?.(rows[index]));
        return { total: selectable.length, chosen: selectable.filter((id) => selected.has(id)).length };
    }, [rows, rowIds, selected, isRowDisabled]);
    const checked = total > 0 && chosen === total;
    const mixed = !checked && chosen > 0;
    const isDisabled = disabled || selectionMode !== 'multiple' || total === 0;

    return (
        <Primitive.button
            type="button"
            aria-label="Select all rows"
            {...props}
            ref={forwardedRef as React.Ref<HTMLElement>}
            role="checkbox"
            aria-checked={mixed ? 'mixed' : checked}
            disabled={isDisabled}
            data-slot="data-grid-select-all-checkbox"
            data-state={mixed ? 'indeterminate' : checked ? 'checked' : 'unchecked'}
            data-disabled={isDisabled ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-checkbox`, className) || undefined}
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => toggleAllRows(event.nativeEvent))}
        />
    );
});

DataGridSelectAllCheckbox.displayName = COMPONENT_NAME;

export default DataGridSelectAllCheckbox;
