'use client';
import React, { forwardRef, useContext } from 'react';
import { DialogPrimitiveContext } from '../context/DialogPrimitiveContext';
import Primitive from '~/core/primitives/Primitive';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import { stateData } from '~/core/utils/stateAttributes';
import { mergeRefs } from '~/core/utils/mergeRefs';

export type DialogPrimitiveViewportProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    /** Keep the viewport in the DOM while the dialog is closed. */
    forceMount?: boolean;
};

/**
 * A container that positions the dialog and scrolls when the dialog is taller
 * than the screen, so long dialogs scroll as a whole instead of being clipped.
 * Wrap the Content in it, inside the Portal. A press on the viewport itself
 * (outside the dialog) is a press outside, which closes a dismissible dialog.
 */
const DialogPrimitiveViewport = forwardRef<HTMLDivElement, DialogPrimitiveViewportProps>(({ forceMount = false, ...props }, ref) => {
    const { isOpen, nested, openChildCount = 0 } = useContext(DialogPrimitiveContext);
    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const transition = useTransitionStatus(isOpen, () => nodeRef.current);
    if (!transition.mounted && !forceMount) return null;

    return (
        <Primitive.div
            ref={mergeRefs(nodeRef, ref)}
            role="presentation"
            {...stateData(isOpen ? 'open' : 'closed')}
            data-nested={nested ? '' : undefined}
            data-nested-dialog-open={openChildCount > 0 ? '' : undefined}
            {...getTransitionAttributes(transition.status)}
            {...props}
            hidden={!transition.mounted ? true : undefined}
        />
    );
});

DialogPrimitiveViewport.displayName = 'DialogPrimitiveViewport';

export default DialogPrimitiveViewport;
