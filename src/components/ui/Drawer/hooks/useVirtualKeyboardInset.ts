'use client';
import { useEffect } from 'react';

const isTextEntry = (element: Element | null): element is HTMLElement => {
    if (!(element instanceof HTMLElement)) return false;
    if (element.isContentEditable || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) return true;
    return element instanceof HTMLInputElement && !['button', 'checkbox', 'radio', 'range', 'submit', 'reset', 'file', 'color', 'image'].includes(element.type);
};

/**
 * While `enabled`, tracks how much of the layout viewport an on-screen keyboard covers
 * (from `window.visualViewport`) and writes it to `--drawer-keyboard-inset` on `element`,
 * plus `data-keyboard-open`. Keeps the focused field inside `element` in view.
 */
const useVirtualKeyboardInset = (element: HTMLElement | null, enabled: boolean) => {
    useEffect(() => {
        if (!enabled || !element) return;
        const win = element.ownerDocument.defaultView;
        const viewport = win?.visualViewport;
        if (!win || !viewport) return;

        let frame = 0;
        const revealFocused = () => {
            const focused = element.ownerDocument.activeElement;
            if (isTextEntry(focused) && element.contains(focused)) {
                focused.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
        };
        const update = () => {
            // Below a few px it's browser chrome (address bar), not a keyboard.
            const inset = Math.round(win.innerHeight - viewport.height - viewport.offsetTop);
            if (inset > 40) {
                element.style.setProperty('--drawer-keyboard-inset', `${inset}px`);
                element.setAttribute('data-keyboard-open', '');
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(revealFocused);
            } else {
                element.style.removeProperty('--drawer-keyboard-inset');
                element.removeAttribute('data-keyboard-open');
            }
        };
        const onFocusIn = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                if (element.hasAttribute('data-keyboard-open')) revealFocused();
            });
        };

        update();
        viewport.addEventListener('resize', update);
        viewport.addEventListener('scroll', update);
        element.addEventListener('focusin', onFocusIn);
        return () => {
            cancelAnimationFrame(frame);
            viewport.removeEventListener('resize', update);
            viewport.removeEventListener('scroll', update);
            element.removeEventListener('focusin', onFocusIn);
            element.style.removeProperty('--drawer-keyboard-inset');
            element.removeAttribute('data-keyboard-open');
        };
    }, [element, enabled]);
};

export default useVirtualKeyboardInset;
