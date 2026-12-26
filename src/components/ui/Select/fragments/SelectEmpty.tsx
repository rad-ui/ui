'use client';
import clsx from 'clsx';
import React, { useContext } from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import { markAsComboboxSearchPart } from '~/core/primitives/Combobox/contexts/ComboboxSearchPart';
import { SelectRootContext } from '../contexts/SelectRootContext';

export type SelectEmptyProps = React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Empty>;

/** Shown inside the content when the typed text matches no option, such as "No results". */
const SelectEmpty = React.forwardRef<HTMLDivElement, SelectEmptyProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(SelectRootContext);
    return (
        <ComboboxPrimitive.Empty
            ref={ref}
            className={clsx(rootClass ? `${rootClass}-empty` : undefined, className) || undefined}
            data-slot="select-empty"
            {...props}
        />
    );
});

SelectEmpty.displayName = 'SelectEmpty';
markAsComboboxSearchPart(SelectEmpty);

export default SelectEmpty;
