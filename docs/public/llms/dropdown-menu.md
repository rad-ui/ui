# DropdownMenu

> A menu opened from a button, with submenus.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/dropdown-menu

```tsx
import DropdownMenu from '@radui/ui/DropdownMenu'
```

Parts: `DropdownMenu.Root`, `DropdownMenu.Trigger`, `DropdownMenu.Content`, `DropdownMenu.Portal`, `DropdownMenu.Backdrop`, `DropdownMenu.Item`, `DropdownMenu.LinkItem`, `DropdownMenu.Sub`, `DropdownMenu.SubTrigger`, `DropdownMenu.Separator`, `DropdownMenu.CheckboxItem`, `DropdownMenu.RadioGroup`, `DropdownMenu.RadioItem`, `DropdownMenu.ItemIndicator`, `DropdownMenu.Group`, `DropdownMenu.GroupLabel`, `DropdownMenu.Arrow`. Always use the parts: `<DropdownMenu>` on its own is not a component.

## What it does

- Items, checkbox items, radio groups, labels, separators and nested submenus
- Arrow keys move through items, typeahead jumps, Enter and Space activate, Escape closes
- Submenus open on hover or ArrowRight and close on ArrowLeft
- Collision-aware positioning with side, align and offsets; portal rendering
- Shared handles let one menu serve many triggers

## Anatomy

```tsx
import DropdownMenu from "@radui/ui/DropdownMenu"

export default () => {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger>Menu</DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content>
                    <DropdownMenu.Item>Item</DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Sub>
                        <DropdownMenu.SubTrigger>More</DropdownMenu.SubTrigger>
                        <DropdownMenu.Portal>
                            <DropdownMenu.Content>
                                <DropdownMenu.Item>Nested item</DropdownMenu.Item>
                            </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Sub>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    )
}
```

## Example

```tsx
"use client"

import DropdownMenu from "@radui/ui/DropdownMenu"

const HamburgerIcon = () => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M1.5 3C1.22386 3 1 3.22386 1 3.5C1 3.77614 1.22386 4 1.5 4H13.5C13.7761 4 14 3.77614 14 3.5C14 3.22386 13.7761 3 13.5 3H1.5ZM1 7.5C1 7.22386 1.22386 7 1.5 7H13.5C13.7761 7 14 7.22386 14 7.5C14 7.77614 13.7761 8 13.5 8H1.5C1.22386 8 1 7.77614 1 7.5ZM1 11.5C1 11.2239 1.22386 11 1.5 11H13.5C13.7761 11 14 11.2239 14 11.5C14 11.7761 13.7761 12 13.5 12H1.5C1.22386 12 1 11.7761 1 11.5Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
)

const DropdownMenuExample = () => {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger aria-label="Open menu"><HamburgerIcon /></DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content>
                    <DropdownMenu.Item label="Profile">Profile</DropdownMenu.Item>
                    <DropdownMenu.Item label="Settings">Settings</DropdownMenu.Item>
                    <DropdownMenu.Item label="Notifications">Notifications</DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item label="Logout">Logout</DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    )
}

export default DropdownMenuExample
```

## API

### DropdownMenu.Root

The root DropdownMenu component. Takes every `div` attribute.

- `dir`: `'ltr' | 'rtl'`.
- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`.
- `handle`: `PopupHandle<any>`. Connects detached triggers made with DropdownMenu.createHandle(); children can be a function of the opening trigger's payload.
- `triggerId`: `string | null`. With handle: the DOM id of the detached trigger the popup belongs to while open. It's anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled triggerId: the trigger used when the popup opens without one, e.g. with defaultOpen.
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`. Initial open state (uncontrolled). Default: `false`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Callback when open state changes.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called with true after the open animation finishes and with false after the close animation finishes (immediately when nothing animates).
- `actionsRef`: `Ref<PopupActions>`. Ref with close(), to close it from code (reason 'imperative-action').
- `modal`: `boolean`. While open, an outside press only closes the menu, page scroll is locked and the rest of the page is hidden from assistive technology. Default: `false`.
- `align`: `'center' | 'start' | 'end'`. Alignment against the trigger. Overrides placement. Default: `'start'`.
- `alignOffset`: `number`. Shift along the cross axis in px. Default: `0`.
- `collisionBoundary`: `Element | null | Array<Element | null>`.
- `collisionPadding`: `number`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`. Preferred side of the trigger. Flips when there isn't room. Overrides placement.
- `sideOffset`: `number`. Distance from the trigger in px. Default: `4`.
- `sticky`: `boolean`. Keep it in view after the trigger scrolls out of the boundary. Default: `false`.
- `placement`: `'top' | 'right' | 'bottom' | 'left' | 'top-start' | 'top-end' | 'right-start' | 'right-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end'`.
- `anchor`: `FloatingAnchor`. Element, virtual element (anything with getBoundingClientRect), ref or function to position against instead of the trigger.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the floating element. Default: `'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`. How it avoids overflowing its boundary: side flip/shift/none, align flip/shift/none, and whether to fall back to the other axis.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.
- `highlightItemOnHover`: `boolean`. Highlight items as the pointer moves over them. Default: `true`.
- `onItemHighlighted`: `(item: HTMLElement | undefined, details: { index: number | null }) => void`. Called when the highlighted item changes, with the item element and its index.
- `loop`: `boolean`.
- `rtl`: `boolean`.
- `crossAxisOffset`: `number`.
- `mainAxisOffset`: `number`.
- `avoidCollision`: `boolean`.
- `openOnHover`: `boolean`. Also open while the pointer rests on the trigger. Clicking still toggles. Default: `false`.
- `hoverOpenDelay`: `number`. With openOnHover, ms before opening. Default: `100`.
- `hoverCloseDelay`: `number`. With openOnHover, ms after the pointer leaves before closing. Default: `0`.
- `arrowPadding`: `number`. Minimum px between the arrow and the menu's rounded corners. Default: `4`.
- `closeParentOnEsc`: `boolean`. On a submenu: Escape closes the whole menu instead of only this submenu. Default: `false`.

### DropdownMenu.Trigger

Takes every `button` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### DropdownMenu.Content

Takes every `div` attribute.

- `forceMount`: `boolean`.
- `initialFocus`: `number`.
- `finalFocus`: `FinalFocus`.
- `focusManagerDisabled`: `boolean`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-side`, `data-starting-style`, `data-state` (`closed`, `open`).

### DropdownMenu.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`.
- `container`: `HTMLElement | null`.
- `root`: `HTMLElement | null`.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### DropdownMenu.Backdrop

A layer under the open menu, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the menu like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`dropdown-menu-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### DropdownMenu.Item

A single menu item. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`. Called when the item is selected. The menu then closes; call event.preventDefault() or set closeOnClick={false} to keep it open.
- `disabled`: `boolean`. Disables the item. Default: `false`.
- `closeOnClick`: `boolean`. Close the whole menu when this item is chosen. Set to false to keep it open. Default: `true`.

Data attributes: `data-disabled`, `data-highlighted`.

### DropdownMenu.LinkItem

A menu item that is a link. Renders an <a> with the item role and styling, moves and highlights with the arrow keys like any item, and navigates like a normal link (modifier keys open a new tab). Accepts every anchor attribute. Takes every `a` attribute. Supports `asChild`.

- `label`: `string`. Text for typeahead, when the link's text isn't plain.
- `disabled`: `boolean`. Disables the item; a disabled link doesn't navigate. Default: `false`.
- `closeOnClick`: `boolean`. Close the menu when the link is followed. Turn it on for client-side router links. Default: `false`.

Data attributes: `data-disabled`, `data-highlighted`, `data-slot` (`dropdown-menu-link-item`).

### DropdownMenu.Sub

Takes every `div` attribute.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`.
- `dir`: `'ltr' | 'rtl'`.
- `handle`: `PopupHandle<any>`.
- `triggerId`: `string | null`.
- `defaultTriggerId`: `string | null`.
- `open`: `boolean`.
- `defaultOpen`: `boolean`.
- `onOpenChange`: `((open: boolean) => void) & ((open: boolean, details: OpenChangeDetails) => void)`.
- `onOpenChangeComplete`: `(open: boolean) => void`.
- `actionsRef`: `Ref<PopupActions>`.
- `modal`: `boolean`.
- `align`: `'center' | 'start' | 'end'`.
- `alignOffset`: `number`.
- `collisionBoundary`: `Element | null | Array<Element | null>`.
- `collisionPadding`: `number`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`.
- `sideOffset`: `number`.
- `sticky`: `boolean`.
- `placement`: `'top' | 'right' | 'bottom' | 'left' | 'top-start' | 'top-end' | 'right-start' | 'right-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end'`.
- `anchor`: `FloatingAnchor`.
- `positionMethod`: `'absolute' | 'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`.
- `disableAnchorTracking`: `boolean`.
- `highlightItemOnHover`: `boolean`.
- `onItemHighlighted`: `(item: HTMLElement | undefined, details: { index: number | null }) => void`.
- `loop`: `boolean`.
- `rtl`: `boolean`.
- `crossAxisOffset`: `number`.
- `mainAxisOffset`: `number`.
- `avoidCollision`: `boolean`.
- `openOnHover`: `boolean`.
- `hoverOpenDelay`: `number`.
- `hoverCloseDelay`: `number`.
- `arrowPadding`: `number`.
- `closeParentOnEsc`: `boolean`.

### DropdownMenu.SubTrigger

Takes every `button` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### DropdownMenu.Separator

Takes every HTML attribute. Supports `asChild`.

- `color`: `string`.
- `orientation`: `'horizontal' | 'vertical'`.
- `decorative`: `boolean`.

Data attributes: `data-color`, `data-orientation` (`horizontal`, `vertical`).

### DropdownMenu.CheckboxItem

CheckboxItem: a menu item that toggles, like "Show grid". It keeps the menu open unless closeOnClick is set. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `defaultChecked`: `boolean`. Initial checked state. Default: `false`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `checked`: `boolean`. Controlled checked state.
- `onCheckedChange`: `(checked: boolean) => void`. Called with the new checked state.
- `closeOnClick`: `boolean`. Close the menu after toggling. Default: `false`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`dropdown-menu-checkbox-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### DropdownMenu.RadioGroup

RadioGroup: groups radio items so one is checked. Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `string`. Initial value.
- `disabled`: `boolean`. Disable every item. Default: `false`.
- `value`: `string`. Controlled value.
- `onValueChange`: `(value: string) => void`. Called with the new value.

Data attributes: `data-disabled`, `data-slot` (`dropdown-menu-radio-group`).

### DropdownMenu.RadioItem

RadioItem: one choice in a RadioGroup. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `value` (required): `string`. The value it selects.
- `closeOnClick`: `boolean`. Close the menu after selecting. Default: `false`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`dropdown-menu-radio-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### DropdownMenu.ItemIndicator

ItemIndicator: shows its children, such as a check icon, while its checkbox or radio item is checked. Takes every `span` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep it rendered while unchecked. Default: `false`.

Data attributes: `data-checked`, `data-slot` (`dropdown-menu-item-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### DropdownMenu.Group

Group and GroupLabel: a GroupLabel inside a Group names it for screen readers. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`dropdown-menu-group`).

### DropdownMenu.GroupLabel

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`dropdown-menu-label`).

### DropdownMenu.Arrow

Takes every HTML attribute.

- `height`: `number`. Height of the arrow.
- `width`: `number`. Width of the arrow.
- `d`: `string`. Custom path string.
- `stroke`: `string`. Stroke (border) color of the arrow.
- `strokeWidth`: `number`. Stroke (border) width of the arrow.
- `tipRadius`: `number`. The corner radius (rounding) of the arrow tip.
- `staticOffset`: `string | number | null`. Forces a static offset over dynamic positioning under a certain condition. If the shift() middleware causes the popover to shift, this value will be ignored.

Data attributes: `data-slot` (`dropdown-menu-arrow`).

### Functions

- `DropdownMenu.createHandle`: `<P = unknown>() => PopupHandle<P>`. Creates a handle that connects triggers rendered outside DropdownMenu.Root.

## Keyboard

- `Enter`: Opens the menu from the trigger, or activates the focused menu item.
- `Space`: Opens the menu from the trigger, or activates the focused menu item.
- `ArrowDown`: Opens the menu and moves focus to the first item, or advances to the next item.
- `ArrowUp`: Moves focus to the previous item while the menu is open.
- `Escape`: Closes the menu and returns focus to the trigger.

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

type FinalFocus = boolean | RefObject<HTMLElement | null> | (() => HTMLElement | boolean | null | void);
```
