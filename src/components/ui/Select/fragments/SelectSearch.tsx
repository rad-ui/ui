'use client';
import clsx from 'clsx';
import React, { useContext } from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import { markAsComboboxSearchPart } from '~/core/primitives/Combobox/contexts/ComboboxSearchPart';
import { SelectRootContext } from '../contexts/SelectRootContext';

type SelectSearchElement = React.ElementRef<typeof ComboboxPrimitive.Search>;
export type SelectSearchProps = React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Search>;

/**
 * A text input that filters the options. Place it directly inside Select.Content. It has focus while
 * the list is open; the arrow keys, Home, End and Enter act on the options, and Escape closes the list.
 */
const SelectSearch = React.forwardRef<SelectSearchElement, SelectSearchProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(SelectRootContext);
    return (
        <ComboboxPrimitive.Search
            ref={ref}
            className={clsx(rootClass ? `${rootClass}-search` : undefined, className) || undefined}
            data-slot="select-search"
            {...props}
        />
    );
});

SelectSearch.displayName = 'SelectSearch';
markAsComboboxSearchPart(SelectSearch);

export default SelectSearch;
