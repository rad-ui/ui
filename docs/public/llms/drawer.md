# Drawer

> A panel that slides in from an edge, with drag to close.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/drawer

```tsx
import Drawer from '@radui/ui/Drawer'
```

Parts: `Drawer.Root`, `Drawer.Trigger`, `Drawer.Portal`, `Drawer.Overlay`, `Drawer.Content`, `Drawer.Title`, `Drawer.Description`, `Drawer.Close`, `Drawer.Handle`, `Drawer.SwipeZone`, `Drawer.Provider`, `Drawer.VirtualKeyboardProvider`, `Drawer.Indent`, `Drawer.IndentBackground`. Always use the parts: `<Drawer>` on its own is not a component.

## What it does

- Docks to the left, right, top or bottom; the swipe direction follows the side
- Drag to close, with snap points for partially open positions
- Modal by default: focus trapped, scroll locked, Escape and outside press dismiss
- Non-modal mode keeps the page usable with the drawer open
- onOpenChange receives the reason and can cancel a close
- Portal rendering, focus returned to the trigger, data-state for transitions

## Anatomy

```tsx
import Drawer from '@radui/ui/Drawer'

export default () => {
    return (
        <Drawer.Root>
            <Drawer.Trigger>Open drawer</Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Handle />
                    <Drawer.Title>Drawer title</Drawer.Title>
                    <Drawer.Description>Drawer description</Drawer.Description>
                    <Drawer.Close>Close</Drawer.Close>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    )
}
```

## Example

```tsx
'use client'

import Drawer from '@radui/ui/Drawer'

export default function DrawerExample() {
    return (
        <Drawer.Root swipeDirection="right">
            <Drawer.Trigger>Open drawer</Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Handle />
                    <Drawer.Title>Project settings</Drawer.Title>
                    <Drawer.Description>
                        Update workspace details without leaving the current page.
                    </Drawer.Description>
                    <div style={{ padding: '0 1.25rem 1.25rem' }}>
                        <Drawer.Close>Close</Drawer.Close>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    )
}
```

## API

### Drawer.Root

The root component that owns drawer state, modal behavior, snap point state, and child drawer nesting.

- `defaultOpen`: `boolean`. Uncontrolled initial open state. Default: `false`.
- `open`: `boolean`. Controlled open state.
- `onOpenChange`: `(open: boolean, eventDetails: DrawerOpenChangeEventDetails) => void`. Called when the drawer requests an open state change. Call `eventDetails.cancel()` to veto the change, which is how you show a "discard your changes?" confirmation before the drawer closes. The second argument carries the `reason` so you can react to the source of the request.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called once the open or close animation has fully completed.
- `snapPoints`: `DrawerSnapPoint[]`. Resting heights for a vertical drawer. Numbers between 0 and 1 are fractions of the viewport height, numbers above 1 are pixels, and strings accept `px` and `rem` (for example `'148px'` or `'30rem'`). Default: `[]`.
- `defaultSnapPoint`: `DrawerSnapPoint | null`. Initial snap point when uncontrolled. Defaults to the first snap point.
- `snapPoint`: `DrawerSnapPoint | null`. Controlled active snap point. `null` means fully expanded.
- `onSnapPointChange`: `(snapPoint: DrawerSnapPoint | null) => void`. Called when the active snap point changes.
- `snapToSequentialPoints`: `boolean`. Disables velocity-based snap skipping, so the resting point is decided by drag distance alone. You can still drag past several points.
- `modal`: `boolean | 'trap-focus'`. Modal mode. - `true` (default): focus trapped, scroll locked, outside pointer events disabled. - `false`: full document interaction allowed. - `'trap-focus'`: focus trapped, but scroll and outside pointer events remain enabled. Default: `true`.
- `disablePointerDismissal`: `boolean`. When true, outside presses and the Escape key do not close the drawer. Default: `false`.
- `swipeDirection`: `'top' | 'right' | 'bottom' | 'left' | 'up' | 'down'`. The side the drawer is docked on, which is also the direction you drag to dismiss it. `up` and `down` are accepted as aliases for `top` and `bottom`. Default: `'right'`.
- `triggerId`: `string | null`. ID of the trigger associated with this drawer (controlled).
- `defaultTriggerId`: `string | null`. ID of the trigger associated with this drawer (uncontrolled / defaultOpen).
- `actionsRef`: `RefObject<DrawerRootActions | null>`. Ref to imperative actions. - `close()`: closes the drawer programmatically. - `unmount()`: unmounts the drawer. Needed when a close was held open with `eventDetails.preventUnmountOnClose()` for a custom close animation.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### Drawer.Trigger

A button-like part that opens the drawer. Supports `asChild`.

- `disabled`: `boolean`.
- `handle`: `PopupHandle<any>`. Open the dialog connected to this handle, even when rendered outside its Root.
- `payload`: `unknown`. Data for the dialog's content, such as the row this trigger belongs to.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-state` (`closed`, `open`).

### Drawer.Portal

Portals drawer overlay and content outside the normal DOM flow.

- `container`: `Element | null`.
- `forceMount`: `boolean`.
- `keepMounted`: `boolean`.

### Drawer.Overlay

The backdrop layer that can lock scroll and dismiss the drawer. Takes every `div` attribute.

- `forceMount`: `boolean`. Keeps the overlay mounted when the drawer is closed. Default: `false`.

Data attributes: `data-state`.

### Drawer.Content

The positioned drawer panel. Takes every HTML attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keeps content mounted when the drawer is closed. Default: `false`.
- `initialFocus`: `number | RefObject<HTMLElement | null>`. Where focus lands when the drawer opens. `0` focuses the first focusable element, `-1` focuses the popup itself, or pass an element / ref.
- `finalFocus`: `RefObject<HTMLElement | null>`. Element focus returns to on close. Defaults to the trigger.
- `disableSwipeDismiss`: `boolean`. Turns off drag-to-dismiss for this popup. Equivalent to putting `data-swipe-ignore` on it, but as a prop.

Data attributes: `data-child-open` (`true`), `data-expanded` (`false`, `true`), `data-nested-drawer-open` (`true`), `data-nested-drawer-swiping` (`true`), `data-snapping` (`true`), `data-state`, `data-swipe-direction`, `data-swipe-dismiss`, `data-swiping` (`true`).

### Drawer.Title

A heading part for naming the drawer content. Takes every HTML attribute. Supports `asChild`.

- `id`: `string`.

### Drawer.Description

A text part for describing the drawer content. Takes every HTML attribute. Supports `asChild`.

- `id`: `string`.

### Drawer.Close

A button-like part that closes the drawer intentionally. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

### Drawer.Handle

An optional draggable handle that lets users dismiss the drawer by dragging outward.

Data attributes: `data-direction`.

### Drawer.SwipeZone

Takes every `div` attribute.

- `openThreshold`: `number`. How far (px) the user must drag in the open direction before the drawer opens.
- `size`: `number`. Width/height of the hit zone in px (the edge-hugging strip).
- `disabled`: `boolean`. Disables the swipe zone. The hit area is removed when disabled.

Data attributes: `data-direction`.

### Drawer.Provider

### Drawer.VirtualKeyboardProvider

For sheets with text fields on phones. Inside it, while an on-screen keyboard covers part of the page, Drawer.Content gets --drawer-keyboard-inset (the covered height) and data-keyboard-open, and the focused field is scrolled back into view.

### Drawer.Indent

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-active`, `data-slot` (`drawer-indent`).

### Drawer.IndentBackground

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-active`, `data-slot` (`drawer-indent-background`).

## Keyboard

- `Tab`: Moves focus through tabbable controls inside the drawer. Modal drawers keep focus contained until closed.
- `Shift + Tab`: Moves focus backward through tabbable controls inside the drawer. Modal drawers keep focus contained until closed.
- `Enter`: Activates Drawer.Trigger or Drawer.Close when either control has focus.
- `Space`: Activates Drawer.Trigger or Drawer.Close when either control has focus.
- `Escape`: Closes the drawer unless outside dismissal is disabled by the root configuration.

## Types

```ts
type DrawerOpenChangeEventDetails = {
    /** The reason the drawer was asked to open or close. */
    reason: DrawerChangeReason;
    /** Vetoes the pending open state change. */
    cancel: () => void;
    /** True once `cancel` has been called. */
    isCanceled: boolean;
    /**
     * Keeps the drawer mounted through this close, for externally controlled
     * close animations. Release it with `actionsRef.current.unmount()`.
     */
    preventUnmountOnClose: () => void;
    /** The DOM event behind the request, when there was one. */
    event?: Event;
};

type DrawerChangeReason = 'trigger-press' | 'outside-press' | 'escape-key' | 'close-press' | 'imperative-action' | 'swipe' | 'none';

type DrawerSnapPoint = number | string;

type DrawerRootActions = {
    close: () => void;
    unmount: () => void;
};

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
```
