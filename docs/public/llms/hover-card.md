# HoverCard

> A preview card on hover or focus.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/hover-card

```tsx
import HoverCard from '@radui/ui/HoverCard'
```

Parts: `HoverCard.Root`, `HoverCard.Trigger`, `HoverCard.Portal`, `HoverCard.Backdrop`, `HoverCard.Content`, `HoverCard.Viewport`, `HoverCard.Arrow`. Always use the parts: `<HoverCard>` on its own is not a component.

## What it does

- Opens after a delay on hover and closes after a delay on leave
- Stays open while the pointer moves into the card
- Collision-aware positioning with an optional arrow; portal rendering

## Anatomy

```tsx
import HoverCard from "@radui/ui/HoverCard"

export default () => {
    return (
        <HoverCard.Root>
            <HoverCard.Trigger>@ada</HoverCard.Trigger>
            <HoverCard.Portal>
                <HoverCard.Content>Profile preview</HoverCard.Content>
            </HoverCard.Portal>
        </HoverCard.Root>
    )
}
```

## Example

```tsx
"use client"

import HoverCard from "@radui/ui/HoverCard"

const HoverCardExample = () => {
    return (
        <HoverCard.Root openDelay={100} closeDelay={200}>
            <HoverCard.Trigger>
                <a href="#" className="underline font-medium">@radui</a>
            </HoverCard.Trigger>
            <HoverCard.Portal>
                <HoverCard.Content>
                    <div className="w-[240px] space-y-2">
                        <div className="font-semibold text-[var(--rad-ui-text-primary)]">Rad UI</div>
                        <p className="text-sm text-[var(--rad-ui-text-secondary)]">A headless component library for React. Build accessible UIs with full styling control.</p>
                        <p className="text-xs text-[var(--rad-ui-text-muted)]">Joined December 2021</p>
                    </div>
                </HoverCard.Content>
            </HoverCard.Portal>
        </HoverCard.Root>
    )
}

export default HoverCardExample
```

## API

### HoverCard.Root

The root HoverCard component. Takes every `div` attribute.

- `children`: `ReactNode | ((state: { payload: unknown }) => ReactNode)`. Content, or a function of the hovered trigger's payload (with `handle`).
- `handle`: `PopupHandle<any>`. Connects triggers rendered anywhere, made with `HoverCard.createHandle()`. The card anchors to whichever is hovered or focused, and its children can be a function of that trigger's payload.
- `triggerId`: `string | null`. With `handle`: the DOM `id` of the detached trigger the popup belongs to while open. It is anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled `triggerId`: the trigger used when the popup opens without one (e.g. `defaultOpen`).
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`. Initial open state (uncontrolled). Default: `false`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state; a two-parameter handler also gets details (`reason`, `event`, `cancel()`).
- `openDelay`: `number`. Delay in ms before opening. Default: `100`.
- `closeDelay`: `number`. Delay in ms before closing. Default: `200`.
- `collisionBoundary`: `Element | null | Array<Element | null>`.
- `collisionPadding`: `number`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).

Data attributes: `data-slot` (`hover-card-root`).

### HoverCard.Trigger

Wraps the element (usually a link) that opens the card on hover or focus. Takes every HTML attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`. Open the card connected to this handle, even when rendered outside its Root.
- `payload`: `unknown`. Data for the card's content, such as the user this link points to.
- `delay`: `number`. ms before opening from this trigger. Overrides the Root's `openDelay`.
- `closeDelay`: `number`. ms before closing after leaving this trigger. Overrides the Root's `closeDelay`.

Data attributes: `data-closed`, `data-open`, `data-slot` (`hover-card-trigger`), `data-state` (`closed`, `open`).

### HoverCard.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `root`: `HTMLElement | ShadowRoot | MutableRefObject<HTMLElement | ShadowRoot | null> | null`. Specifies the root node the portal container will be appended to.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.
- `container`: `HTMLElement | null`. Element to portal into. Defaults to the Theme's portal root, then the Theme container, then `document.body`.
- `forceMount`: `boolean`. Keep the content mounted while closed, e.g. for exit animations.
- `rootElement`: `HTMLElement | MutableRefObject<HTMLElement | null>`.

### HoverCard.Backdrop

A layer under the open hover card, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the hover card like any outside press. Backdrops of hover-opened popups let the pointer through. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`hover-card-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### HoverCard.Content

The floating card panel that appears on hover. Accepts a size prop to control padding and max-width. Takes every `div` attribute.

- `size`: `string`. Controls the padding, max-width, and font size of the card. One of: small, medium, large.
- `forceMount`: `boolean`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`. Preferred side of the trigger. It flips to the other side when there isn't room. Defaults to `bottom`. Default: `'bottom'`.
- `align`: `'center' | 'start' | 'end'`. Alignment against the trigger on the cross axis. Defaults to `center`. Default: `'center'`.
- `sideOffset`: `number`. Distance from the trigger in px. Defaults to 10 (room for the arrow). Default: `10`.
- `alignOffset`: `number`. Shift along the cross axis in px. Defaults to 0. Default: `0`.
- `anchor`: `FloatingAnchor`. Position against this element, virtual element, ref or function instead of the trigger.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the card. Defaults to `'fixed'`. Default: `'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`. How the card avoids overflowing its boundary (flip, shift or none, per axis).
- `sticky`: `boolean`. Keep the card in view after the trigger scrolls out of the boundary. Default: `false`.
- `arrowPadding`: `number`. Minimum distance in px between the arrow and the card's edges. Default: `0`.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-side`, `data-size`, `data-slot` (`hover-card-content`), `data-starting-style`, `data-state` (`closed`, `open`).

### HoverCard.Viewport

Wraps the children inside Content. When one hover card is shared by several detached triggers (handle) and moves between them while open, the old content stays as an inert copy ([data-previous], data-ending-style) while the new content enters ([data-current], data-starting-style). Carries data-transitioning during the swap and data-activation-direction (left, right down, ...) so the motion can follow the pointer. Takes every `div` attribute.

Data attributes: `data-activation-direction`, `data-current`, `data-ending-style`, `data-previous`, `data-slot` (`hover-card-viewport`), `data-starting-style`, `data-transitioning`.

### HoverCard.Arrow

Takes every HTML attribute.

- `height`: `number`. Height of the arrow.
- `width`: `number`. Width of the arrow.
- `d`: `string`. Custom path string.
- `stroke`: `string`. Stroke (border) color of the arrow.
- `strokeWidth`: `number`. Stroke (border) width of the arrow.
- `tipRadius`: `number`. The corner radius (rounding) of the arrow tip.
- `staticOffset`: `string | number | null`. Forces a static offset over dynamic positioning under a certain condition. If the shift() middleware causes the popover to shift, this value will be ignored.

Data attributes: `data-slot` (`hover-card-arrow`).

### Functions

- `HoverCard.createHandle`: `<P = unknown>() => PopupHandle<P>`. Creates a handle that connects triggers rendered outside HoverCard.Root.

## Keyboard

- `Tab`: Preserves the browser's normal tab order; HoverCard does not move focus when the trigger receives or loses focus.
- `Escape`: Dismisses the hover card when it is open.

## Types

```ts
type PopupHandle<P = unknown> = {
    open: (payload?: P, trigger?: HTMLElement | null) => void;
    close: () => void;
    getState: () => PopupHandleState<P>;
    subscribe: (listener: () => void) => () => void;
    /** Opens as if the trigger with this DOM `id` was used: its payload, anchored to it. Returns false if no such trigger is connected. */
    openTrigger: (id: string) => boolean;
    /** Internal: triggers register so `openTrigger` can find them. */
    registerTrigger: (trigger: RegisteredTrigger<P>) => () => void;
    /** Internal: whether the node is inside one of the connected triggers. */
    ownsTarget?: (target: EventTarget | null) => boolean;
    /** Internal: the hover options of the connected trigger with this element. */
    getTriggerHover?: (element: Element | null) => HandleTriggerHover | undefined;
};

type PopupHandleState<P> = {
    open: boolean;
    payload: P | undefined;
    /** The trigger that opened it, so focus can return there. */
    trigger: HTMLElement | null;
};

type RegisteredTrigger<P> = {
    element: HTMLElement | null;
    payload: P | undefined;
    hover?: HandleTriggerHover;
};

type HandleTriggerHover = {
    openOnHover?: boolean;
    delay?: number;
    closeDelay?: number;
};

type OpenChangeDetails = {
    reason: OpenChangeReason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current open state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

type OpenChangeReason = 'trigger-press' | 'trigger-hover' | 'trigger-focus' | 'outside-press' | 'escape-key' | 'focus-out' | 'close-press' | 'item-press' | 'list-navigation' | 'imperative-action' | 'none';

type PopupActions = {
    /** Closes the popup, with reason `'imperative-action'`. Exit animations still play. */
    close: () => void;
};

type FloatingAnchor = Element | VirtualElement | RefObject<Element | VirtualElement | null> | (() => Element | VirtualElement | null) | null;

type CollisionAvoidance = {
    side?: 'flip' | 'shift' | 'none';
    align?: 'flip' | 'shift' | 'none';
    fallbackAxisSide?: 'start' | 'end' | 'none';
};
```
