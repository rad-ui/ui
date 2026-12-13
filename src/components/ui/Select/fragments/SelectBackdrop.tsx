'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import { SelectRootContext } from '../contexts/SelectRootContext';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';

export type SelectBackdropProps = PopupBackdropProps;

/**
 * A layer under the list, for dimming or blurring the page behind it. Place it
 * inside Select.Portal, before the content. It follows the list's open and exit
 * states; pressing it counts as a press outside, which closes the list.
 */
const SelectBackdrop = React.forwardRef<HTMLDivElement, SelectBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(SelectRootContext);
    const { isOpen } = useContext(ComboboxPrimitiveContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={Boolean(isOpen)}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="select-backdrop"
            {...props}
        />
    );
});

SelectBackdrop.displayName = 'SelectBackdrop';

export default SelectBackdrop;
