import React from 'react';

/** Frames to keep trying. Focus normally lands on the first or second. */
const MAX_ATTEMPTS = 10;

/**
 * Moves focus into a popup that was still hidden when it was first focused.
 *
 * A popup is `visibility: hidden` until it's positioned. When its CSS transitions every property (a
 * `transition-duration` without a `transition-property` is enough, as with Tailwind's `duration-100`),
 * `visibility` is transitioned too: the popup stays hidden for one more frame, the browser ignores
 * `focus()`, and focus is left on the trigger. This tries again until it's in the popup, and gives up
 * as soon as something else takes focus.
 */
const useFocusWhenVisible = (
    enabled: boolean,
    getContent: () => HTMLElement | null | undefined,
    getTarget: () => HTMLElement | null | undefined
) => {
    const gettersRef = React.useRef({ getContent, getTarget });
    gettersRef.current = { getContent, getTarget };

    React.useEffect(() => {
        if (!enabled) return;
        const before = document.activeElement;
        let attempts = 0;
        const attempt = () => {
            const content = gettersRef.current.getContent();
            const active = document.activeElement;
            const isElsewhere = active !== before && active !== document.body;
            if (!content || content.contains(active) || isElsewhere) return;
            // The first frame is for the regular focus call.
            if (attempts > 0) gettersRef.current.getTarget()?.focus({ preventScroll: true });
            attempts += 1;
            if (attempts <= MAX_ATTEMPTS) frame = requestAnimationFrame(attempt);
        };
        let frame = requestAnimationFrame(attempt);
        return () => cancelAnimationFrame(frame);
    }, [enabled]);
};

export default useFocusWhenVisible;
