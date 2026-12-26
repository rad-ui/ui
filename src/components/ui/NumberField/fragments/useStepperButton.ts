import React, { useCallback, useEffect, useRef } from 'react';
import { getStepType, NumberFieldContextType, NumberFieldStepDirection } from '../contexts/NumberFieldContext';

const HOLD_DELAY_MS = 400;
const HOLD_INTERVAL_MS = 60;
/** A finger that moves this far (px) is scrolling, not holding. */
const SCROLL_DISTANCE = 8;

// Touch and pen: stepping on press would also fire when a scroll starts on the button, and
// focusing the input would open the on-screen keyboard.
const isTouchLike = (event: React.PointerEvent) => event.pointerType === 'touch' || event.pointerType === 'pen';

/**
 * Press-and-hold stepping for NumberField's increment and decrement buttons.
 * A mouse press steps at once and keeps stepping while held. A tap steps on
 * click, and a finger held still starts repeating. Keyboard and assistive
 * technology activation (a click with no press before it) steps once. Shift
 * uses `largeStep` and Alt/Option `smallStep`, as with the arrow keys.
 */
export function useStepperButton(
    direction: NumberFieldStepDirection,
    enabled: boolean,
    context: Pick<NumberFieldContextType, 'handleStep' | 'notifyCommit' | 'focusInput'> | null
) {
    const reason = direction === 'increment' ? 'increment-press' as const : 'decrement-press' as const;
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    // The press already stepped, so the click that follows it must not.
    const pressSteppedRef = useRef(false);
    const pendingCommitRef = useRef(false);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const contextRef = useRef(context);
    contextRef.current = context;

    const stop = useCallback((event?: Event) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (intervalRef.current) clearInterval(intervalRef.current);
        timeoutRef.current = null;
        intervalRef.current = null;
        touchStartRef.current = null;
        window.removeEventListener('pointerup', stop);
        window.removeEventListener('pointercancel', stop);
        window.removeEventListener('blur', stop);
        if (pendingCommitRef.current) {
            pendingCommitRef.current = false;
            contextRef.current?.notifyCommit({ reason, event });
        }
    }, [reason]);

    useEffect(() => () => stop(), [stop]);

    useEffect(() => {
        if (!enabled) stop();
    }, [enabled, stop]);

    const step = (event: React.MouseEvent) => Boolean(contextRef.current?.handleStep({
        direction,
        type: getStepType(event),
        reason,
        event: event.nativeEvent
    }));

    const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
        if (!enabled || event.button !== 0) return;
        stop();
        const touch = isTouchLike(event);
        pressSteppedRef.current = !touch;
        const repeat = () => {
            pressSteppedRef.current = true;
            if (step(event)) pendingCommitRef.current = true;
            else stop();
        };
        if (touch) {
            touchStartRef.current = { x: event.clientX, y: event.clientY };
        } else {
            context?.focusInput();
            if (!step(event)) return;
            pendingCommitRef.current = true;
        }
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        window.addEventListener('blur', stop);
        timeoutRef.current = setTimeout(() => {
            intervalRef.current = setInterval(repeat, HOLD_INTERVAL_MS);
        }, HOLD_DELAY_MS);
    };

    const onPointerMove = (event: React.PointerEvent) => {
        const start = touchStartRef.current;
        if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > SCROLL_DISTANCE) stop(event.nativeEvent);
    };

    const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        const pressStepped = pressSteppedRef.current;
        pressSteppedRef.current = false;
        // Keyboard and assistive-technology activation dispatches clicks with detail === 0.
        if (!enabled || (pressStepped && event.detail !== 0)) return;
        if (step(event)) contextRef.current?.notifyCommit({ reason, event: event.nativeEvent });
    };

    return {
        onPointerDown,
        onPointerMove,
        onPointerLeave: (event: React.PointerEvent) => stop(event.nativeEvent),
        // A long press on a touch screen would otherwise open the browser's menu.
        onContextMenu: (event: React.MouseEvent) => { if (touchStartRef.current) event.preventDefault(); },
        onClick
    };
}
