'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useDataGridContext, useDataGridRow } from '../context/DataGridContext';

const COMPONENT_NAME = 'DataGridRowCheckbox';

export type DataGridRowCheckboxProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.button>, 'disabled'>;

/** Selects its row. Give it an `aria-label` that names the row. */
const DataGridRowCheckbox = React.forwardRef<HTMLButtonElement, DataGridRowCheckboxProps>(({ className, onClick, ...props }, forwardedRef) => {
    const { rootClass, pressRowCheckbox } = useDataGridContext();
    const { id, selected, disabled } = useDataGridRow('RowCheckbox');

    return (
        <Primitive.button
            type="button"
            aria-label="Select row"
            {...props}
            ref={forwardedRef as React.Ref<HTMLElement>}
            role="checkbox"
            aria-checked={selected}
            disabled={disabled}
            data-slot="data-grid-row-checkbox"
            data-state={selected ? 'checked' : 'unchecked'}
            data-disabled={disabled ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-checkbox`, className) || undefined}
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => {
                pressRowCheckbox(id, { extend: event.shiftKey && event.detail > 0, toggle: true, event: event.nativeEvent });
            })}
        />
    );
});

DataGridRowCheckbox.displayName = COMPONENT_NAME;

export default DataGridRowCheckbox;
