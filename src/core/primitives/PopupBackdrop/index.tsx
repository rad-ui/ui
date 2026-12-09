'use client';
import React, { forwardRef } from 'react';
import Primitive from '~/core/primitives/Primitive';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import { stateData } from '~/core/utils/stateAttributes';
import { mergeRefs } from '~/core/utils/mergeRefs';

export type PopupBackdropProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    /** Keep the backdrop in the DOM while its popup is closed. */
    forceMount?: boolean;
};

type PopupBackdropInternalProps = PopupBackdropProps & {
    /** Whether the popup the backdrop belongs to is open. */
    open: boolean;
    /** Let the pointer through, for popups opened by hover (so leaving the trigger still closes them). */
    passThrough?: boolean;
};

/**
 * A layer under a popup (popover, menu, select list, hover card...), for dimming or
 * blurring the page behind it. It stays mounted through the popup's exit animation
 * and carries the same open/closed and transition attributes as the popup, so CSS
 * can fade both together. A press on it is a press outside the popup, which closes it.
 *
 * Place it next to the popup's content, inside the popup's Portal.
 */
const PopupBackdrop = forwardRef<HTMLDivElement, PopupBackdropInternalProps>(({ open, passThrough = false, forceMount = false, style, ...props }, ref) => {
    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const transition = useTransitionStatus(open, () => nodeRef.current);
    if (!transition.mounted && !forceMount) return null;

    return (
        <Primitive.div
            ref={mergeRefs(nodeRef, ref)}
            role="presentation"
            {...stateData(open ? 'open' : 'closed')}
            {...getTransitionAttributes(transition.status)}
            {...props}
            hidden={!transition.mounted && forceMount ? true : undefined}
            style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                pointerEvents: passThrough ? 'none' : undefined,
                ...style
            }}
        />
    );
});

PopupBackdrop.displayName = 'PopupBackdrop';

export default PopupBackdrop;
