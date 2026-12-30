'use client';
import React, { forwardRef, useContext } from 'react';
import { DialogPrimitiveContext } from '../context/DialogPrimitiveContext';
import ButtonPrimitive from '~/core/primitives/Button';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';

export type DialogPrimitiveActionProps = React.ComponentPropsWithoutRef<typeof ButtonPrimitive> & {
    children: React.ReactNode;
}

const DialogPrimitiveAction = forwardRef<HTMLButtonElement, DialogPrimitiveActionProps>(({ children, asChild, onClick, ...props }, ref) => {
    const { handleOpenChange, getItemProps } = useContext(DialogPrimitiveContext);
    return (
        <ButtonPrimitive
            ref={ref}
            asChild={asChild}
            {...getItemProps({
                ...props,
                onClick: composeEventHandlers(onClick, (event: React.MouseEvent<HTMLButtonElement>) => {
                    handleOpenChange(false, 'close-press', event.nativeEvent);
                })
            })}
        >
            {children}
        </ButtonPrimitive>
    );
});

DialogPrimitiveAction.displayName = 'DialogPrimitiveAction';

export default DialogPrimitiveAction;
