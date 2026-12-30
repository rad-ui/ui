'use client';
import React, { forwardRef, useContext } from 'react';
import Floater from '~/core/primitives/Floater';
import { DialogPrimitiveContext } from '../context/DialogPrimitiveContext';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import { useOverlayPress } from '../useOverlayPress';
import { stateData } from '~/core/utils/stateAttributes';

export type DialogPrimitiveOverlayProps = React.ComponentPropsWithoutRef<typeof Floater.Overlay> & {
    asChild?: boolean;
    forceMount?: boolean;
};

const DialogPrimitiveOverlay = forwardRef<HTMLDivElement, DialogPrimitiveOverlayProps>(({
    asChild = false,
    forceMount = false,
    children,
    onClick,
    onPointerDown,
    ...props
}, ref) => {
    const { isOpen, modal = true, nested } = useContext(DialogPrimitiveContext);
    // Only a fully modal dialog locks scroll and lets the overlay take pointer input.
    const blocksPage = modal === true;

    const { overlayRef, ...pressHandlers } = useOverlayPress({ onClick, onPointerDown });
    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const mergedRef = Floater.useMergeRefs([nodeRef, overlayRef, ref]);
    const transition = useTransitionStatus(isOpen, () => nodeRef.current);
    const shouldRender = transition.mounted || forceMount;
    const dataState = isOpen ? 'open' : 'closed';

    return (
        <>
            {shouldRender && (
                <Floater.Overlay
                    ref={mergedRef}
                    lockScroll={isOpen && blocksPage}
                    {...pressHandlers}
                    {...stateData(dataState)}
                    // A dialog opened inside another: themes keep this overlay transparent so the
                    // page doesn't darken again, while it still catches outside clicks.
                    data-nested={nested ? '' : undefined}
                    {...getTransitionAttributes(transition.status)}
                    {...props}
                    style={blocksPage ? props.style : { ...props.style, pointerEvents: 'none' }}
                >
                    {children}
                </Floater.Overlay>
            )}
        </>
    );
});

DialogPrimitiveOverlay.displayName = 'DialogPrimitiveOverlay';

export default DialogPrimitiveOverlay;
