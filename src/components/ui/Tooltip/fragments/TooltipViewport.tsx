'use client';
import React, { useContext, forwardRef } from 'react';
import clsx from 'clsx';
import PopupViewportPrimitive from '~/core/primitives/PopupViewport';
import TooltipContext from '../context/TooltipContext';

export type TooltipViewportProps = React.ComponentPropsWithoutRef<'div'>;

/**
 * Place inside Tooltip.Content around its children. When one tooltip is shared by several
 * triggers and moves from one to another while open, the old content animates out
 * (`[data-previous]`) while the new content animates in (`[data-current]`).
 * `data-activation-direction` says which way it moved.
 */
const TooltipViewport = forwardRef<HTMLDivElement, TooltipViewportProps>(({ className, ...props }, ref) => {
    const tooltip = useContext(TooltipContext);
    const open = tooltip?.isOpen ?? false;
    const rootClass = tooltip?.rootClass ?? '';
    // The handle's trigger changes in the same render as the payload; the floating
    // reference only follows a render later.
    const activeTrigger = (tooltip?.activeTrigger ?? tooltip?.context?.elements?.domReference ?? null) as Element | null;
    return (
        <PopupViewportPrimitive
            ref={ref}
            open={open}
            activeTrigger={activeTrigger}
            className={clsx(rootClass && `${rootClass}-viewport`, className) || undefined}
            data-slot="tooltip-viewport"
            {...props}
        />
    );
});

TooltipViewport.displayName = 'TooltipViewport';

export default TooltipViewport;
