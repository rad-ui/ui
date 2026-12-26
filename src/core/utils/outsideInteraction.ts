import type { OpenChangeReason } from '~/core/utils/openChangeDetails';

/** Passed to `onPointerDownOutside`, `onFocusOutside` and `onInteractOutside`; `preventDefault()` keeps the popup open. */
export type OutsideInteractionEvent<T extends Event> = {
    originalEvent: T;
    defaultPrevented: boolean;
    preventDefault: () => void;
};

/** Passed to `onOpenAutoFocus` and `onCloseAutoFocus`; `preventDefault()` leaves focus where it is. */
export type AutoFocusEvent = {
    defaultPrevented: boolean;
    preventDefault: () => void;
};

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

const createPreventable = <T extends object>(extra: T): T & AutoFocusEvent => {
    let defaultPrevented = false;
    return {
        ...extra,
        get defaultPrevented() {
            return defaultPrevented;
        },
        preventDefault() {
            defaultPrevented = true;
        }
    };
};

export const createAutoFocusEvent = (): AutoFocusEvent => createPreventable({});

export const createOutsideInteractionEvent = <T extends Event>(originalEvent: T): OutsideInteractionEvent<T> =>
    createPreventable({ originalEvent });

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
