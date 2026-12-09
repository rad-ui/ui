'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import { PopoverContext } from '../context/PopoverContext';
import { PopoverPrimitiveContext } from '~/core/primitives/Popover/context/PopoverPrimitiveContext';

export type PopoverBackdropProps = PopupBackdropProps;

/**
 * A layer under the popover, for dimming or blurring the page behind it. Place it
 * inside Popover.Portal, before the content. It follows the popover's open and exit
 * states; pressing it counts as a press outside, which closes the popover. A popover opened by hovering its trigger lets the pointer through.
 */
const PopoverBackdrop = React.forwardRef<HTMLDivElement, PopoverBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(PopoverContext);
    const { isOpen, openedByHover } = useContext(PopoverPrimitiveContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={isOpen}
            passThrough={Boolean(openedByHover)}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="popover-backdrop"
            {...props}
        />
    );
});

PopoverBackdrop.displayName = 'PopoverBackdrop';

export default PopoverBackdrop;
