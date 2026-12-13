'use client';
import React, { forwardRef } from 'react';
import usePopupViewport from '~/core/hooks/usePopupViewport';

export type PopupViewportPrimitiveProps = React.ComponentPropsWithoutRef<'div'> & {
    open: boolean;
    activeTrigger: Element | null;
};

/**
 * Animates a shared popup's content when it moves between triggers: the old content
 * leaves as an inert snapshot (`[data-previous]`) while the new content enters
 * (`[data-current]`). The element carries `data-transitioning` during the swap and
 * `data-activation-direction` ("left", "right down"...) for direction-aware motion.
 */
const PopupViewportPrimitive = forwardRef<HTMLDivElement, PopupViewportPrimitiveProps>(({ open, activeTrigger, children, ...props }, ref) => {
    const viewport = usePopupViewport({ open, activeTrigger, children });
    return (
        <div
            ref={ref}
            data-transitioning={viewport.transitioning ? '' : undefined}
            data-activation-direction={viewport.activationDirection?.trim() || undefined}
            {...props}
        >
            {viewport.children}
        </div>
    );
});

PopupViewportPrimitive.displayName = 'PopupViewportPrimitive';

export default PopupViewportPrimitive;
