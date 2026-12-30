# ContextMenu

> A menu opened with a right click or long press.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/context-menu

```tsx
import ContextMenu from '@radui/ui/ContextMenu'
```

Parts: `ContextMenu.Root`, `ContextMenu.Trigger`, `ContextMenu.Content`, `ContextMenu.Portal`, `ContextMenu.Backdrop`, `ContextMenu.Item`, `ContextMenu.LinkItem`, `ContextMenu.Sub`, `ContextMenu.SubTrigger`, `ContextMenu.Separator`, `ContextMenu.CheckboxItem`, `ContextMenu.RadioGroup`, `ContextMenu.RadioItem`, `ContextMenu.ItemIndicator`, `ContextMenu.Group`, `ContextMenu.GroupLabel`, `ContextMenu.Arrow`. Always use the parts: `<ContextMenu>` on its own is not a component.

## What it does

- Opens on right-click, the Menu key or Shift+F10
- Opens on a 500ms touch long press, including iOS Safari, which never fires contextmenu
- Full keyboard navigation with sub-menus and typeahead
- Supports CSS enter and exit transitions with data-starting-style and data-ending-style

## Anatomy

```tsx
import ContextMenu from "@radui/ui/ContextMenu"

export default () => {
    return (
        <ContextMenu.Root>
            <ContextMenu.Trigger>Right click</ContextMenu.Trigger>
            <ContextMenu.Portal>
                <ContextMenu.Content>
                    <ContextMenu.Item>Copy</ContextMenu.Item>
                    <ContextMenu.Separator />
                    <ContextMenu.Sub>
                        <ContextMenu.SubTrigger>More</ContextMenu.SubTrigger>
                        <ContextMenu.Portal>
                            <ContextMenu.Content>
                                <ContextMenu.Item>Nested item</ContextMenu.Item>
                            </ContextMenu.Content>
                        </ContextMenu.Portal>
                    </ContextMenu.Sub>
                </ContextMenu.Content>
            </ContextMenu.Portal>
        </ContextMenu.Root>
    )
}
```

## Example

```tsx
"use client"

import ContextMenu from "@radui/ui/ContextMenu"

const ContextMenuExample = () => {
    return (
        <ContextMenu.Root>
            <ContextMenu.Trigger>
                <div className="flex items-center justify-center w-[280px] h-[100px] border-2 border-dashed rounded-lg text-gray-950 cursor-context-menu select-none">
                    Right-click here
                </div>
            </ContextMenu.Trigger>
            <ContextMenu.Portal>
                <ContextMenu.Content>
                    <ContextMenu.Item label="Copy">Copy</ContextMenu.Item>
                    <ContextMenu.Item label="Paste">Paste</ContextMenu.Item>
                    <ContextMenu.Separator />
                    <ContextMenu.Item label="Delete">Delete</ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Portal>
        </ContextMenu.Root>
    )
}

export default ContextMenuExample
```

## API

### ContextMenu.Root

The root ContextMenu component. Takes every `div` attribute.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`.
- `variant`: `string`.
- `size`: `string`.
- `dir`: `'ltr' | 'rtl'`.
- `handle`: `PopupHandle<any>`.
- `triggerId`: `string | null`.
- `defaultTriggerId`: `string | null`.
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Callback when open state changes.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called with true after the open animation finishes and with false after the close animation finishes (immediately when nothing animates).
- `actionsRef`: `Ref<PopupActions>`. Ref with close(), to close it from code (reason 'imperative-action').
- `modal`: `boolean`. While open, an outside press only closes the menu, page scroll is locked and the rest of the page is hidden from assistive technology. Default: `false`.
- `align`: `'center' | 'start' | 'end'`.
- `alignOffset`: `number`.
- `collisionBoundary`: `Element | null | Array<Element | null>`.
- `collisionPadding`: `number`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`.
- `sideOffset`: `number`.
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
- `openOnHover`: `boolean`.
- `hoverOpenDelay`: `number`.
- `hoverCloseDelay`: `number`.
- `arrowPadding`: `number`. Minimum px between the arrow and the menu's rounded corners. Default: `4`.
- `closeParentOnEsc`: `boolean`. On a submenu: Escape closes the whole menu instead of only this submenu. Default: `false`.

### ContextMenu.Trigger

Takes every `span` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### ContextMenu.Content

Takes every `div` attribute.

- `variant`: `'soft' | 'outline' | 'default'`. Visual style variant of the content panel.
- `size`: `'small' | 'medium' | 'large'`. Size of the content panel.
- `forceMount`: `boolean`.
- `initialFocus`: `number`.
- `finalFocus`: `FinalFocus`.
- `focusManagerDisabled`: `boolean`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-side`, `data-size`, `data-starting-style`, `data-state` (`closed`, `open`), `data-variant`.

### ContextMenu.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`.
- `container`: `HTMLElement | null`.
- `root`: `HTMLElement | null`.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### ContextMenu.Backdrop

A layer under the open menu, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the menu like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`context-menu-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### ContextMenu.Item

A single context menu item. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`. Called when the item is selected. The menu then closes; call event.preventDefault() or set closeOnClick={false} to keep it open.
- `disabled`: `boolean`. Disables the item. Default: `false`.
- `closeOnClick`: `boolean`. Close the whole menu when this item is chosen. Set to false to keep it open. Default: `true`.

Data attributes: `data-disabled`, `data-highlighted`.

### ContextMenu.LinkItem

A menu item that is a link. Renders an <a> with the item role and styling, moves and highlights with the arrow keys like any item, and navigates like a normal link (modifier keys open a new tab). Accepts every anchor attribute. Takes every `a` attribute. Supports `asChild`.

- `label`: `string`. Text for typeahead, when the link's text isn't plain.
- `disabled`: `boolean`. Disables the item; a disabled link doesn't navigate. Default: `false`.
- `closeOnClick`: `boolean`. Close the menu when the link is followed. Turn it on for client-side router links. Default: `false`.

Data attributes: `data-disabled`, `data-highlighted`, `data-slot` (`context-menu-link-item`).

### ContextMenu.Sub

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

### ContextMenu.SubTrigger

Takes every `button` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### ContextMenu.Separator

Takes every HTML attribute. Supports `asChild`.

- `color`: `string`.
- `orientation`: `'horizontal' | 'vertical'`.
- `decorative`: `boolean`.

Data attributes: `data-color`, `data-orientation` (`horizontal`, `vertical`).

### ContextMenu.CheckboxItem

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `defaultChecked`: `boolean`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `checked`: `boolean`.
- `onCheckedChange`: `(checked: boolean) => void`.
- `closeOnClick`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`context-menu-checkbox-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### ContextMenu.RadioGroup

Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `string`.
- `disabled`: `boolean`.
- `value`: `string`.
- `onValueChange`: `(value: string) => void`.

Data attributes: `data-disabled`, `data-slot` (`context-menu-radio-group`).

### ContextMenu.RadioItem

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `value` (required): `string`.
- `closeOnClick`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`context-menu-radio-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### ContextMenu.ItemIndicator

Takes every `span` attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-checked`, `data-slot` (`context-menu-item-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### ContextMenu.Group

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`context-menu-group`).

### ContextMenu.GroupLabel

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`context-menu-label`).

### ContextMenu.Arrow

Takes every HTML attribute.

- `height`: `number`. Height of the arrow.
- `width`: `number`. Width of the arrow.
- `d`: `string`. Custom path string.
- `stroke`: `string`. Stroke (border) color of the arrow.
- `strokeWidth`: `number`. Stroke (border) width of the arrow.
- `tipRadius`: `number`. The corner radius (rounding) of the arrow tip.
- `staticOffset`: `string | number | null`. Forces a static offset over dynamic positioning under a certain condition. If the shift() middleware causes the popover to shift, this value will be ignored.

Data attributes: `data-slot` (`context-menu-arrow`).

## Keyboard

- `Enter`: Activates the focused menu item.
- `Space`: Activates the focused menu item.
- `ArrowDown`: Moves focus to the next enabled item.
- `ArrowUp`: Moves focus to the previous enabled item.
- `Escape`: Closes the context menu and returns focus to the trigger context.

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
