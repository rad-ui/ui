import type * as React from 'react';
import { AutoFocusEvent, createAutoFocusEvent } from '~/core/utils/outsideInteraction';

/**
 * Where focus goes when a popup closes: `true` its trigger (default), `false` nowhere,
 * a ref, or a function returning an element (or `true`/`false`), read at close time.
 */
export type FinalFocus = boolean | React.RefObject<HTMLElement | null> | (() => HTMLElement | boolean | null | void);

/** For floating-ui's `returnFocus`: a boolean, or a ref whose `current` is resolved when read. */
export const toReturnFocus = (finalFocus: FinalFocus | undefined, fallback = true): boolean | React.MutableRefObject<HTMLElement | null> => {
    if (finalFocus === undefined) return fallback;
    if (typeof finalFocus === 'boolean') return finalFocus;
    if (typeof finalFocus === 'function') {
        return {
            get current() {
                const result = finalFocus();
                return result instanceof HTMLElement ? result : null;
            },
            set current(_value) {}
        } as React.MutableRefObject<HTMLElement | null>;
    }
    return finalFocus as React.MutableRefObject<HTMLElement | null>;
};

/** Moves focus to `finalFocus` now; returns false when it says to leave focus alone. */
export const focusFinal = (finalFocus: FinalFocus | undefined, trigger: HTMLElement | null | undefined): void => {
    if (finalFocus === false) return;
    if (finalFocus === undefined || finalFocus === true) {
        trigger?.focus();
        return;
    }
    if (typeof finalFocus === 'function') {
        const result = finalFocus();
        if (result === false) return;
        (result instanceof HTMLElement ? result : trigger)?.focus();
        return;
    }
    (finalFocus.current ?? trigger)?.focus();
};

/**
 * `returnFocus` for floating-ui that asks `onCloseAutoFocus` first. When it's prevented, focus
 * stays wherever the handler left it. `isClosing` skips reads floating-ui makes while still open.
 */
export const returnFocusWithEvent = (
    getHandler: () => ((event: AutoFocusEvent) => void) | undefined,
    getTarget: () => HTMLElement | null,
    isClosing: () => boolean,
    getContent: () => Element | null = () => null
): React.MutableRefObject<HTMLElement | null> => ({
    get current() {
        const target = getTarget();
        const handler = getHandler();
        if (!handler || !isClosing()) return target;
        const event = createAutoFocusEvent(getContent());
        const before = document.activeElement;
        handler(event);
        if (!event.defaultPrevented) return target;
        const active = document.activeElement;
        if (!(active instanceof HTMLElement)) return null;
        // This is read while React commits the close, and React then puts focus back where it was
        // before the commit. Repeat the handler's own move once the commit is over.
        if (active !== before) {
            queueMicrotask(() => {
                if (active.isConnected && document.activeElement !== active) active.focus({ preventScroll: true });
            });
        }
        return active;
    },
    set current(_value) {}
});

const FIRST_FOCUSABLE = [
    'button:not([disabled])',
    '[href]',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
].join(',');

/** The first focusable element inside a popup's content. */
export const firstFocusable = (content: Element | null | undefined) => content?.querySelector<HTMLElement>(FIRST_FOCUSABLE) ?? null;

/**
 * `initialFocus` for floating-ui that asks `onOpenAutoFocus` first, once per open. When it's
 * prevented, focus stays wherever the handler left it.
 */
export const initialFocusWithEvent = (
    getHandler: () => ((event: AutoFocusEvent) => void) | undefined,
    getTarget: () => HTMLElement | null,
    getContent: () => HTMLElement | null
): React.MutableRefObject<HTMLElement | null> => ({
    get current() {
        const event = createAutoFocusEvent(getContent());
        getHandler()?.(event);
        // Focusing an element outside the document does nothing, which is what floating-ui is told to do.
        return event.defaultPrevented ? document.createElement('span') : getTarget();
    },
    set current(_value) {}
});
