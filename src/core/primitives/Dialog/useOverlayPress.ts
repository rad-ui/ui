import * as React from 'react';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { DialogPrimitiveContext } from './context/DialogPrimitiveContext';

type OverlayHandlers = Pick<React.HTMLAttributes<HTMLDivElement>, 'onClick' | 'onPointerDown'>;

/**
 * Handlers for an overlay that closes its dialog when pressed. It closes on the click, not on
 * pointerdown: the overlay unmounts at once when it has no exit animation, and the rest of the
 * press would then land on whatever is under it. The Root ignores presses on the overlay in turn.
 *
 * Only a press that starts and ends on the overlay itself counts, so the content can sit inside
 * it (a scrolling overlay) and a text selection may end on it.
 */
export const useOverlayPress = ({ onClick, onPointerDown }: OverlayHandlers, onPress?: () => void) => {
    const { isOpen, handleOverlayClick, overlayRef } = React.useContext(DialogPrimitiveContext);
    const startedInsideRef = React.useRef(false);

    return {
        overlayRef,
        onPointerDown: composeEventHandlers(onPointerDown, (event: React.PointerEvent<HTMLDivElement>) => {
            startedInsideRef.current = event.target !== event.currentTarget;
        }, { checkForDefaultPrevented: false }),
        onClick: composeEventHandlers(onClick, (event: React.MouseEvent<HTMLDivElement>) => {
            const startedInside = startedInsideRef.current;
            startedInsideRef.current = false;
            if (!isOpen || startedInside || event.target !== event.currentTarget) return;
            onPress?.();
            handleOverlayClick(event.nativeEvent);
        })
    };
};
