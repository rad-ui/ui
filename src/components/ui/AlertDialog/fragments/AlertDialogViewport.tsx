'use client';
import React, { forwardRef, useContext } from 'react';
import clsx from 'clsx';
import DialogPrimitive from '~/core/primitives/Dialog';
import { AlertDialogContext } from '../contexts/AlertDialogContext';

export type AlertDialogViewportProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Viewport>;

/**
 * Positions the dialog and scrolls when it is taller than the screen. Wrap
 * AlertDialog.Content in it, inside AlertDialog.Portal (after AlertDialog.Overlay).
 */
const AlertDialogViewport = forwardRef<HTMLDivElement, AlertDialogViewportProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(AlertDialogContext);
    return (
        <DialogPrimitive.Viewport
            ref={ref}
            className={clsx(rootClass && `${rootClass}-viewport`, className) || undefined}
            data-slot="alert-dialog-viewport"
            {...props}
        />
    );
});

AlertDialogViewport.displayName = 'AlertDialogViewport';

export default AlertDialogViewport;
