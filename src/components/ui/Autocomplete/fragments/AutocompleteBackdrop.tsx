'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import { AutocompleteRootContext } from '../contexts/AutocompleteRootContext';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';

export type AutocompleteBackdropProps = PopupBackdropProps;

/**
 * A layer under the suggestion list, for dimming or blurring the page behind it. Place it
 * inside Autocomplete.Portal, before the content. It follows the suggestion list's open and exit
 * states; pressing it counts as a press outside, which closes the suggestion list.
 */
const AutocompleteBackdrop = React.forwardRef<HTMLDivElement, AutocompleteBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(AutocompleteRootContext);
    const { isOpen } = useContext(ComboboxPrimitiveContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={Boolean(isOpen)}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="autocomplete-backdrop"
            {...props}
        />
    );
});

AutocompleteBackdrop.displayName = 'AutocompleteBackdrop';

export default AutocompleteBackdrop;
