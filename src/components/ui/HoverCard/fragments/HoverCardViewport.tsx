'use client';
import React, { useContext, forwardRef } from 'react';
import clsx from 'clsx';
import PopupViewportPrimitive from '~/core/primitives/PopupViewport';
import HoverCardContext from '../contexts/HoverCardContext';

export type HoverCardViewportProps = React.ComponentPropsWithoutRef<'div'>;

/**
 * Place inside HoverCard.Content around its children. When one card is shared by several
 * triggers and moves from one to another while open, the old content animates out
 * (`[data-previous]`) while the new content animates in (`[data-current]`).
 * `data-activation-direction` says which way it moved.
 */
const HoverCardViewport = forwardRef<HTMLDivElement, HoverCardViewportProps>(({ className, ...props }, ref) => {
    const { isOpen: open, floatingContext, rootClass, activeTrigger: handleTrigger } = useContext(HoverCardContext);
    // The handle's trigger changes in the same render as the payload; the floating
    // reference only follows a render later.
    const activeTrigger = (handleTrigger ?? floatingContext?.elements?.domReference ?? null) as Element | null;
    return (
        <PopupViewportPrimitive
            ref={ref}
            open={open}
            activeTrigger={activeTrigger}
            className={clsx(rootClass && `${rootClass}-viewport`, className) || undefined}
            data-slot="hover-card-viewport"
            {...props}
        />
    );
});

HoverCardViewport.displayName = 'HoverCardViewport';

export default HoverCardViewport;
