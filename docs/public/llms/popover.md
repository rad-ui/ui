# Popover

> A floating surface anchored to a trigger.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/popover

```tsx
import Popover from '@radui/ui/Popover'
```

Parts: `Popover.Root`, `Popover.Trigger`, `Popover.Anchor`, `Popover.Portal`, `Popover.Backdrop`, `Popover.Content`, `Popover.Viewport`, `Popover.Close`, `Popover.Arrow`, `Popover.Title`, `Popover.Description`. Always use the parts: `<Popover>` on its own is not a component.

## What it does

- Positions against the trigger with viewport collision handling
- Escape, outside pointer press and outside focus all dismiss
- Controlled and uncontrolled open state via open, defaultOpen and onOpenChange
- Optional modal mode that traps focus while open
- Focus returns to the trigger when the popover closes

## Anatomy

```tsx
import Popover from "@radui/ui/Popover";

export default () => {
    return (
        <Popover.Root>
            <Popover.Trigger>Open popover</Popover.Trigger>
            <Popover.Portal>
                <Popover.Content>
                    <Popover.Close>Close</Popover.Close>
                    <Popover.Arrow />
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    )
}
```

## Example

```tsx
"use client";

import Popover from "@radui/ui/Popover";
import Button from "@radui/ui/Button";

const PopoverExample = () => {
    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                <Button>Open popover</Button>
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content sideOffset={12}>
                    <Popover.Arrow />
                    <Popover.Close asChild>
                        <Button>Close</Button>
                    </Popover.Close>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    )
}

export default PopoverExample
```

## API

### Popover.Root

The root component for the Popover. Owns the open state and the parts rendered inside it. Takes every `div` attribute. Supports `asChild`.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`.
- `handle`: `PopupHandle<any>`. Connects triggers rendered outside the Root, made with createHandle(). Children can then be a function of the opening trigger's payload.
- `triggerId`: `string | null`. With handle: the DOM id of the detached trigger the popup belongs to while open. It's anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled triggerId: the trigger used when the popup opens without one, e.g. with defaultOpen.
- `open`: `boolean`. Controls the open state of the popover when used as a controlled component.
- `defaultOpen`: `boolean`. Initial open state when uncontrolled. Default: `false`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state. A handler with a second parameter also gets details: reason (trigger-press, outside-press, escape-key, focus-out, close-press…), event, and cancel() to keep the current state.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called with true after the open animation finishes and with false after the close animation finishes (immediately when nothing animates).
- `actionsRef`: `Ref<PopupActions>`. Ref with close(), to close it from code (reason 'imperative-action').
- `modal`: `boolean | 'trap-focus'`. true traps focus and marks outside content inert while open; 'trap-focus' traps focus but the page still takes pointer input. Default: `false`.
- `openOnHover`: `boolean`. Also open while the pointer rests on the trigger. Clicking still toggles. Default: `false`.
- `hoverOpenDelay`: `number`. With openOnHover, ms before opening. Default: `300`.
- `hoverCloseDelay`: `number`. With openOnHover, ms after the pointer leaves before closing. Default: `0`.

Data attributes: `data-closed`, `data-open`, `data-slot` (`popover-root`), `data-state` (`closed`, `open`).

### Popover.Trigger

The button that toggles the popover open and closed. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `disabled`: `boolean`.
- `handle`: `PopupHandle<any>`. Open the Root connected to this handle, from anywhere in the page.
- `payload`: `unknown`. Data for the content, such as the row this trigger belongs to.
- `description`: `string`.
- `required`: `boolean`.
- `delay`: `number`. With hover opening, ms before it opens.
- `openOnHover`: `boolean`. Also open while the pointer rests on this trigger; overrides the Root's openOnHover.
- `closeDelay`: `number`. With hover opening, ms before it closes.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-slot` (`popover-trigger`), `data-state` (`closed`, `open`).

### Popover.Anchor

Positions the popover against a specific element instead of the trigger. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`popover-anchor`).

### Popover.Portal

Renders the popover content into a portal so it escapes the trigger's overflow and stacking context.

- `container`: `Element | null`. Custom DOM node used as the portal mount point.
- `forceMount`: `boolean`. Keeps the portal mounted even before the popover has opened once. Default: `false`.

### Popover.Backdrop

A layer under the open popover, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the popover like any outside press. Backdrops of hover-opened popups let the pointer through. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`popover-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### Popover.Content

The floating surface. Positions itself against the trigger and owns dismissal behaviour. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keeps the content mounted so exit animations can run. Default: `false`.
- `initialFocus`: `PopoverFocusTarget`. Where focus goes on open: true the first tabbable element, false stay on the trigger, a ref, or a function returning one of those. Defaults to the first tabbable element when modal.
- `finalFocus`: `PopoverFocusTarget`. Where focus goes on close: true the trigger, false nowhere, a ref, or a function (resolved at close). Default: `true`.
- `align`: `'center' | 'start' | 'end'`. Alignment along the trigger edge. Default: `'center'`.
- `alignOffset`: `number`. Offset in pixels applied along the alignment axis. Default: `0`.
- `avoidCollisions`: `boolean`. Flips the side to keep the content inside the viewport. Default: `true`.
- `collisionBoundary`: `Element | null | Array<Element | null>`. Element(s) the content is kept inside of.
- `collisionPadding`: `number | Partial<Record<PopoverSide, number>>`. Minimum distance kept between the content and the boundary. Default: `0`.
- `hideWhenDetached`: `boolean`. Hides the content when the trigger is no longer visible. Default: `false`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`. Preferred side of the trigger to render against. Default: `'bottom'`.
- `sideOffset`: `number`. Distance in pixels between the trigger and the content. Default: `0`.
- `sticky`: `boolean | 'partial' | 'always'`. Keeps the content aligned to the trigger while scrolling within the boundary. Default: `'partial'`.
- `anchor`: `FloatingAnchor`. Element, virtual element (anything with getBoundingClientRect), ref or function to position against instead of the trigger.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the floating element. Default: `'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`. How it avoids overflowing its boundary: side flip/shift/none, align flip/shift/none, and whether to fall back to the other axis.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.
- `arrowPadding`: `number`. Padding between the arrow and the content edges. Default: `0`.
- `onOpenAutoFocus`: `(event: { defaultPrevented: boolean; preventDefault: () => void }) => void`. Called when focus moves into the content on open. Call preventDefault to keep focus on the trigger.
- `onCloseAutoFocus`: `(event: { defaultPrevented: boolean; preventDefault: () => void }) => void`. Called when focus returns to the trigger on close.
- `onEscapeKeyDown`: `(event: KeyboardEvent) => void`. Called when Escape is pressed inside the popover.
- `onPointerDownOutside`: `(event: PopoverOutsideInteractionEvent<PointerEvent>) => void`. Called on an outside pointer press.
- `onFocusOutside`: `(event: PopoverOutsideInteractionEvent<FocusEvent>) => void`. Called when focus moves outside the popover.
- `onInteractOutside`: `(event: PopoverOutsideInteractionEvent<PointerEvent | FocusEvent>) => void`. Called for any outside interaction, pointer or focus.

Data attributes: `data-align` (`center`), `data-closed`, `data-ending-style`, `data-open`, `data-side`, `data-slot` (`popover-content`), `data-starting-style`, `data-state` (`closed`, `open`).

### Popover.Viewport

Wraps the children inside Content. When one popover is shared by several detached triggers (handle) and moves between them while open, the old content stays as an inert copy ([data-previous], data-ending-style) while the new content enters ([data-current], data-starting-style). Carries data-transitioning during the swap and data-activation-direction (left, right down, ...) so the motion can follow the pointer. Takes every `div` attribute.

Data attributes: `data-activation-direction`, `data-current`, `data-ending-style`, `data-previous`, `data-slot` (`popover-viewport`), `data-starting-style`, `data-transitioning`.

### Popover.Close

Closes the popover and returns focus to the trigger. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

Data attributes: `data-slot` (`popover-close`).

### Popover.Arrow

An optional pointer that tracks the trigger. Render it inside Content. Takes every HTML attribute. Supports `asChild`.

- `height`: `number`. Height of the arrow.
- `width`: `number`. Width of the arrow.
- `d`: `string`. Custom path string.
- `stroke`: `string`. Stroke (border) color of the arrow.
- `strokeWidth`: `number`. Stroke (border) width of the arrow.
- `tipRadius`: `number`. The corner radius (rounding) of the arrow tip.
- `staticOffset`: `string | number | null`. Forces a static offset over dynamic positioning under a certain condition. If the shift() middleware causes the popover to shift, this value will be ignored.

Data attributes: `data-slot` (`popover-arrow`).

### Popover.Title

Heading that names the popover. Content references it via aria-labelledby unless you pass aria-label or aria-labelledby. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`popover-title`).

### Popover.Description

Text that describes the popover. Content references it via aria-describedby. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`popover-description`).

### Functions

- `Popover.createHandle`: `typeof createPopupHandle`. Creates a handle that connects triggers rendered outside Popover.Root.

## Keyboard

- `Escape`: Closes the popover and returns focus to the trigger.
- `Tab`: Moves focus to the next focusable element inside the popover content.
- `Shift + Tab`: Moves focus to the previous focusable element inside the popover content.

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

type PopoverFocusTarget = boolean | RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null);

type PopoverSide = 'top' | 'right' | 'bottom' | 'left';

type FloatingAnchor = Element | VirtualElement | RefObject<Element | VirtualElement | null> | (() => Element | VirtualElement | null) | null;

type CollisionAvoidance = {
    side?: 'flip' | 'shift' | 'none';
    align?: 'flip' | 'shift' | 'none';
    fallbackAxisSide?: 'start' | 'end' | 'none';
};

type PopoverOutsideInteractionEvent<T extends Event> = {
    originalEvent: T;
    defaultPrevented: boolean;
    preventDefault: () => void;
};
```
