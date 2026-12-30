import type { OpenChangeReason } from '~/core/utils/openChangeDetails';

/**
 * Passed to `onPointerDownOutside`, `onFocusOutside` and `onInteractOutside`; `preventDefault()` keeps
 * the popup open. `target` is the element outside, and the DOM event is `originalEvent`.
 */
export type OutsideInteractionEvent<T extends Event> = CustomEvent<{ originalEvent: T }> & {
    originalEvent: T;
};

/** Passed to `onOpenAutoFocus` and `onCloseAutoFocus`; `preventDefault()` leaves focus where it is. `target` is the content. */
export type AutoFocusEvent = Event;

/** What a popup's Content can listen to before the popup closes. */
export type DismissHandlers = {
    /** Escape was pressed. `preventDefault()` keeps the popup open. */
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    /** The pointer went down outside the content. `preventDefault()` keeps the popup open. */
    onPointerDownOutside?: (event: OutsideInteractionEvent<PointerEvent>) => void;
    /** Focus moved outside the content. `preventDefault()` keeps the popup open. */
    onFocusOutside?: (event: OutsideInteractionEvent<FocusEvent>) => void;
    /** Either of the above two. `preventDefault()` keeps the popup open. */
    onInteractOutside?: (event: OutsideInteractionEvent<PointerEvent | FocusEvent>) => void;
};

const define = <T extends Event, E extends object>(event: T, values: E): T & E => {
    for (const [name, value] of Object.entries(values)) Object.defineProperty(event, name, { value, enumerable: true });
    return event as T & E;
};

export const createAutoFocusEvent = (content?: Element | null): AutoFocusEvent =>
    define(new Event('autofocus', { cancelable: true }), { target: content ?? null });

export const createOutsideInteractionEvent = <T extends Event>(originalEvent: T): OutsideInteractionEvent<T> =>
    define(new CustomEvent('outsideinteraction', { cancelable: true, detail: { originalEvent } }), { originalEvent, target: originalEvent.target });

/** Reports an outside press to the Content's handlers. False when one of them prevented it. */
export const allowsOutsidePress = (handlers: DismissHandlers, event: Event): boolean => {
    const outsideEvent = createOutsideInteractionEvent(event as PointerEvent);
    handlers.onPointerDownOutside?.(outsideEvent);
    handlers.onInteractOutside?.(outsideEvent);
    return !outsideEvent.defaultPrevented;
};

/** Reports an Escape or focus-out close to the Content's handlers. False when one of them prevented it. */
export const allowsClose = (handlers: DismissHandlers, reason: OpenChangeReason, event?: Event): boolean => {
    if (reason === 'escape-key' && event) {
        handlers.onEscapeKeyDown?.(event as KeyboardEvent);
        return !event.defaultPrevented;
    }
    if (reason === 'focus-out' && event) {
        const outsideEvent = createOutsideInteractionEvent(event as FocusEvent);
        handlers.onFocusOutside?.(outsideEvent);
        handlers.onInteractOutside?.(outsideEvent);
        return !outsideEvent.defaultPrevented;
    }
    return true;
};
