# Tooltip

> A short hint on hover or focus.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/tooltip

```tsx
import Tooltip from '@radui/ui/Tooltip'
```

Parts: `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`, `Tooltip.Content`, `Tooltip.Viewport`. Always use the parts: `<Tooltip>` on its own is not a component.

## What it does

- Accessible by keyboard and screen readers
- Follows WAI-ARIA tooltip pattern
- Appears on hover or focus
- Automatically positions itself
- Dismissable with Escape key
- Tooltip.Provider shares one hover delay, so moving along a toolbar opens the next tooltip instantly
- Supports CSS enter and exit transitions with data-starting-style and data-ending-style

## Anatomy

```tsx
import Tooltip from "@radui/ui/Tooltip";

export default () => {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>
        {/* Your trigger element */}
      </Tooltip.Trigger>
      <Tooltip.Content>
        {/* Your tooltip content */}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}
```

## Example

```tsx
"use client"

import Button from "@radui/ui/Button"
import Tooltip from "@radui/ui/Tooltip"

// The trigger must be focusable so keyboard users get the tooltip too:
// a Button (or Tooltip.Trigger's own default button) does that for free.
const TooltipExample = () => {
    return (
        <Tooltip.Root>
            <Tooltip.Trigger asChild>
                <Button variant="soft">Hover or focus me</Button>
            </Tooltip.Trigger>
            <Tooltip.Content>
                Hello from the tooltip!
            </Tooltip.Content>
        </Tooltip.Root>
    )
}

export default TooltipExample;
```

## API

### Tooltip.Provider

Shares hover delays between tooltips. Once one has opened, moving to another within timeout opens it instantly. Wrap your app or a toolbar in it.

- `openDelay`: `number`. Delay in ms before a tooltip in the group opens on hover. Default: `600`.
- `closeDelay`: `number`. Delay in ms before a tooltip in the group closes after the pointer leaves. Default: `0`.
- `timeout`: `number`. How long in ms after a tooltip closes that the next one in the group opens instantly, without waiting for `openDelay`. Default: `400`.

### Tooltip.Root

The wrapper component that provides context for the tooltip. Takes every `div` attribute.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`. Content, or a function of the hovered trigger's payload (with `handle`).
- `placement`: `'top' | 'right' | 'bottom' | 'left' | 'top-start' | 'top-end' | 'right-start' | 'right-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end'`. Where the tooltip sits. `side`/`align` on `Tooltip.Content` take precedence. Default: `top`.
- `collisionBoundary`: `Element | null | Array<Element | null>`.
- `collisionPadding`: `number`.
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`. Initial open state when uncontrolled. Default: `false`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state; a two-parameter handler also gets details (`reason`, `event`, `cancel()`).
- `openDelay`: `number`. Delay in ms before the tooltip opens on hover. Focus opens immediately. Defaults to the `Tooltip.Provider` delay, or 0 outside a provider. Default: `0`.
- `closeDelay`: `number`. Delay in ms before the tooltip closes after the pointer leaves. Defaults to the `Tooltip.Provider` delay, or 0 outside a provider. Default: `0`.
- `handle`: `PopupHandle<any>`. Connects triggers rendered anywhere, made with `Tooltip.createHandle()`. The tooltip anchors to whichever is hovered or focused, and its children can be a function of that trigger's payload.
- `triggerId`: `string | null`. With `handle`: the DOM `id` of the detached trigger the popup belongs to while open. It is anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled `triggerId`: the trigger used when the popup opens without one (e.g. `defaultOpen`).
- `trackCursorAxis`: `'both' | 'none' | 'x' | 'y'`. Follow the pointer along this axis while it's over the trigger, instead of anchoring to the trigger. The tooltip then closes as soon as the pointer leaves the trigger. Default: `'none'`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).
- `disabled`: `boolean`. Never open the tooltip, and close it if it is open. Default: `false`.
- `disableHoverablePopup`: `boolean`. Close as soon as the pointer leaves the trigger, instead of letting it move onto the tooltip. Use for tooltips with nothing to read or select. Default: `false`.

Data attributes: `data-slot` (`tooltip-root`).

### Tooltip.Trigger

The element that triggers the tooltip. Must be an interactive element. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.
- `handle`: `PopupHandle<any>`. Open the tooltip connected to this handle, even when rendered outside its Root.
- `payload`: `unknown`. Data for the tooltip's content, such as the cell this trigger belongs to.
- `delay`: `number`. With `handle`, ms the pointer rests before opening. Focus opens immediately. Default: `0`.
- `closeOnClick`: `boolean`. Close the tooltip when the trigger is clicked. Defaults to true. Default: `true`.

Data attributes: `data-closed`, `data-open`, `data-slot` (`tooltip-trigger`), `data-state` (`closed`, `open`).

### Tooltip.Content

The content displayed inside the tooltip. Takes every HTML attribute. Supports `asChild`.

- `showArrow`: `boolean`. Whether to render the floating arrow. Default: `true`.
- `container`: `HTMLElement | null`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`. Preferred side of the trigger. It flips to the other side when there isn't room. Overrides the Root's `placement`.
- `align`: `'center' | 'start' | 'end'`. Alignment against the trigger on the cross axis. Default: `'center'`.
- `sideOffset`: `number`. Distance from the trigger in px. Defaults to 5. Default: `5`.
- `alignOffset`: `number`. Shift along the cross axis in px. Defaults to 0. Default: `0`.
- `anchor`: `FloatingAnchor`. Position against this element, virtual element, ref or function instead of the trigger.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the tooltip. Defaults to `'fixed'`. Default: `'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`. How the tooltip avoids overflowing its boundary (flip, shift or none, per axis).
- `sticky`: `boolean`. Keep the tooltip in view after the trigger scrolls out of the boundary. Default: `false`.
- `arrowPadding`: `number`. Minimum distance in px between the arrow and the tooltip's edges. Defaults to 4. Default: `4`.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-instant`, `data-open`, `data-side`, `data-slot` (`tooltip-arrow`, `tooltip-content`), `data-starting-style`, `data-state` (`closed`, `open`).

### Tooltip.Viewport

Wraps the children inside Content. When one tooltip is shared by several detached triggers (handle) and moves between them while open, the old content stays as an inert copy ([data-previous], data-ending-style) while the new content enters ([data-current], data-starting-style). Carries data-transitioning during the swap and data-activation-direction (left, right down, ...) so the motion can follow the pointer. Takes every `div` attribute.

Data attributes: `data-activation-direction`, `data-current`, `data-ending-style`, `data-previous`, `data-slot` (`tooltip-viewport`), `data-starting-style`, `data-transitioning`.

### Functions

- `Tooltip.createHandle`: `typeof createPopupHandle`. Creates a handle that connects triggers rendered outside Tooltip.Root.

## Keyboard

- `Tab`: Moves focus to the trigger element.
- `Space`: When focus is on the trigger, toggles the tooltip.
- `Enter`: When focus is on the trigger, toggles the tooltip.
- `Escape`: Dismisses an open tooltip.

## Types

```ts
type OpenChangeDetails = {
    reason: OpenChangeReason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current open state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

type OpenChangeReason = 'trigger-press' | 'trigger-hover' | 'trigger-focus' | 'outside-press' | 'escape-key' | 'focus-out' | 'close-press' | 'item-press' | 'list-navigation' | 'imperative-action' | 'none';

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
