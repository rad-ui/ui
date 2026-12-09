'use client';
import React, { forwardRef, useContext } from 'react';
import clsx from 'clsx';
import DialogPrimitive from '~/core/primitives/Dialog';
import { DialogContext } from '../context/DialogContext';

export type DialogViewportProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Viewport>;

/**
 * Positions the dialog and scrolls when it is taller than the screen. Wrap
 * Dialog.Content in it, inside Dialog.Portal (after Dialog.Overlay).
 */
const DialogViewport = forwardRef<HTMLDivElement, DialogViewportProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(DialogContext);
    return (
        <DialogPrimitive.Viewport
            ref={ref}
            className={clsx(rootClass && `${rootClass}-viewport`, className) || undefined}
            data-slot="dialog-viewport"
            {...props}
        />
    );
});

DialogViewport.displayName = 'DialogViewport';

export default DialogViewport;
