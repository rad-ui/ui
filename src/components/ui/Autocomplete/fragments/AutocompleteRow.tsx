'use client';
import clsx from 'clsx';
import React, { useContext } from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import { AutocompleteRootContext } from '../contexts/AutocompleteRootContext';

export type AutocompleteRowProps = React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Row>;

/** A row of suggestions in a `grid` list. */
const AutocompleteRow = React.forwardRef<HTMLDivElement, AutocompleteRowProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(AutocompleteRootContext);
    return (
        <ComboboxPrimitive.Row
            ref={ref}
            className={clsx(rootClass ? `${rootClass}-row` : undefined, className) || undefined}
            data-slot="autocomplete-row"
            {...props}
        />
    );
});

AutocompleteRow.displayName = 'AutocompleteRow';

export default AutocompleteRow;
