'use client';
import React, { useContext, forwardRef } from 'react';
import clsx from 'clsx';
import PopupViewportPrimitive from '~/core/primitives/PopupViewport';
import { PopoverPrimitiveContext } from '~/core/primitives/Popover/context/PopoverPrimitiveContext';
import { PopoverContext } from '../context/PopoverContext';

export type PopoverViewportProps = React.ComponentPropsWithoutRef<'div'>;

/**
 * Place inside Popover.Content around its children. When one popover is shared by several
 * triggers and moves from one to another while open, the old content animates out
 * (`[data-previous]`) while the new content animates in (`[data-current]`).
 * `data-activation-direction` says which way it moved.
 */
const PopoverViewport = forwardRef<HTMLDivElement, PopoverViewportProps>(({ className, ...props }, ref) => {
    const { isOpen: open, triggerNode: activeTrigger } = useContext(PopoverPrimitiveContext);
    const { rootClass } = useContext(PopoverContext);
    return (
        <PopupViewportPrimitive
            ref={ref}
            open={open}
            activeTrigger={activeTrigger}
            className={clsx(rootClass && `${rootClass}-viewport`, className) || undefined}
            data-slot="popover-viewport"
            {...props}
        />
    );
});

PopoverViewport.displayName = 'PopoverViewport';

export default PopoverViewport;
