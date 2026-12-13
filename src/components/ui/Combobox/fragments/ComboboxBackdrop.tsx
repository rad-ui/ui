'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';

export type ComboboxBackdropProps = PopupBackdropProps;

/**
 * A layer under the list, for dimming or blurring the page behind it. Place it
 * inside Combobox.Portal, before the content. It follows the list's open and exit
 * states; pressing it counts as a press outside, which closes the list.
 */
const ComboboxBackdrop = React.forwardRef<HTMLDivElement, ComboboxBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const { isOpen } = useContext(ComboboxPrimitiveContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={Boolean(isOpen)}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="combobox-backdrop"
            {...props}
        />
    );
});

ComboboxBackdrop.displayName = 'ComboboxBackdrop';

export default ComboboxBackdrop;
