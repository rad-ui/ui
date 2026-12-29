'use client';
import React, { forwardRef, useContext, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { DrawerContext } from '../context/DrawerContext';
import { DialogPrimitiveContext } from '~/core/primitives/Dialog/context/DialogPrimitiveContext';
import Floater from '~/core/primitives/Floater';
import { useOverlayPress } from '~/core/primitives/Dialog/useOverlayPress';
import { stateData } from '~/core/utils/stateAttributes';

type DrawerOverlayElement = React.ElementRef<'div'>;

export type DrawerOverlayProps = React.ComponentPropsWithoutRef<'div'> & {
    className?: string;
    forceMount?: boolean;
};

// Must match $close-duration in drawer.clarity.scss
const EXIT_DURATION_MS = 400;

const DrawerOverlay = forwardRef<DrawerOverlayElement, DrawerOverlayProps>(({
    className = '',
    forceMount = false,
    onClick,
    onPointerDown,
    style,
    ...props
}, ref) => {
    const { rootClass, modal, disablePointerDismissal, markIntentionalClose } = useContext(DrawerContext);
    const { isOpen } = useContext(DialogPrimitiveContext);

    const { overlayRef, ...pressHandlers } = useOverlayPress({ onClick, onPointerDown }, () => {
        if (!disablePointerDismissal) markIntentionalClose('outside-press');
    });
    const mergedRef = Floater.useMergeRefs([overlayRef, ref]);
    const [isVisible, setIsVisible] = useState(isOpen);
    const [dataState, setDataState] = useState<'open' | 'closed'>(isOpen ? 'open' : 'closed');
    const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);

        if (isOpen) {
            setIsVisible(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setDataState('open'));
            });
        } else {
            setDataState('closed');
            exitTimerRef.current = setTimeout(() => {
                setIsVisible(false);
            }, EXIT_DURATION_MS);
        }

        return () => {
            if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        };
    }, [isOpen]);

    if (!isVisible && !forceMount) return null;

    // modal=false or 'trap-focus': don't lock scroll
    const lockScroll = modal === true;

    return (
            <Floater.Overlay
                lockScroll={isOpen && lockScroll}
                ref={mergedRef}
                {...pressHandlers}
                {...stateData(dataState)}
                // When modal=false, overlay is invisible (no backdrop) but still present for z-index stacking
                style={modal === false ? { ...style, pointerEvents: 'none', background: 'transparent' } : style}
                className={clsx(rootClass && `${rootClass}-overlay`, className)}
                {...props}
            />
    );
});

DrawerOverlay.displayName = 'DrawerOverlay';

export default DrawerOverlay;
