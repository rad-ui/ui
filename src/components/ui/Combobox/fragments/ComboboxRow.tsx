'use client';
import clsx from 'clsx';
import React, { useContext } from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';

export type ComboboxRowProps = React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Row>;

/** A row of options in a `grid` list. */
const ComboboxRow = React.forwardRef<HTMLDivElement, ComboboxRowProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(ComboboxRootContext);
    return (
        <ComboboxPrimitive.Row
            ref={ref}
            className={clsx(rootClass ? `${rootClass}-row` : undefined, className) || undefined}
            data-slot="combobox-row"
            {...props}
        />
    );
});

ComboboxRow.displayName = 'ComboboxRow';

export default ComboboxRow;
