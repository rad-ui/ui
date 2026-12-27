# Menubar

> An application-style bar of menus.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/menubar

```tsx
import Menubar from '@radui/ui/Menubar'
```

Parts: `Menubar.Root`, `Menubar.Menu`, `Menubar.Trigger`, `Menubar.Content`, `Menubar.Portal`, `Menubar.Backdrop`, `Menubar.Item`, `Menubar.LinkItem`, `Menubar.Sub`, `Menubar.SubTrigger`, `Menubar.Separator`, `Menubar.CheckboxItem`, `Menubar.RadioGroup`, `Menubar.RadioItem`, `Menubar.ItemIndicator`, `Menubar.Group`, `Menubar.GroupLabel`, `Menubar.Arrow`. Always use the parts: `<Menubar>` on its own is not a component.

## What it does

- A horizontal row of menus: ArrowLeft and ArrowRight move between them, ArrowDown opens
- Each menu has the full DropdownMenu item set, including submenus
- Moving the pointer across open triggers switches menus without clicking
- Escape closes the open menu and returns focus to its trigger

## Anatomy

```tsx
import Menubar from "@radui/ui/Menubar"

export default () => {
    return (
        <Menubar.Root>
            <Menubar.Menu>
                <Menubar.Trigger>File</Menubar.Trigger>
                <Menubar.Portal>
                    <Menubar.Content>
                        <Menubar.Item>New</Menubar.Item>
                        <Menubar.Separator />
                        <Menubar.Sub>
                            <Menubar.SubTrigger>Share</Menubar.SubTrigger>
                            <Menubar.Portal>
                                <Menubar.Content>
                                    <Menubar.Item>Nested item</Menubar.Item>
                                </Menubar.Content>
                            </Menubar.Portal>
                        </Menubar.Sub>
                    </Menubar.Content>
                </Menubar.Portal>
            </Menubar.Menu>
        </Menubar.Root>
    )
}
```

## Example

```tsx
"use client"

import Menubar from "@radui/ui/Menubar"

const MenubarExample = () => {
    return (
        <Menubar.Root>
            <Menubar.Menu>
                <Menubar.Trigger>File</Menubar.Trigger>
                <Menubar.Portal>
                    <Menubar.Content>
                        <Menubar.Item label="New File">New File</Menubar.Item>
                        <Menubar.Item label="Open">Open...</Menubar.Item>
                        <Menubar.Separator />
                        <Menubar.Item label="Save">Save</Menubar.Item>
                    </Menubar.Content>
                </Menubar.Portal>
            </Menubar.Menu>
            <Menubar.Menu>
                <Menubar.Trigger>Edit</Menubar.Trigger>
                <Menubar.Portal>
                    <Menubar.Content>
                        <Menubar.Item label="Undo">Undo</Menubar.Item>
                        <Menubar.Item label="Redo">Redo</Menubar.Item>
                        <Menubar.Separator />
                        <Menubar.Item label="Cut">Cut</Menubar.Item>
                        <Menubar.Item label="Copy">Copy</Menubar.Item>
                        <Menubar.Item label="Paste">Paste</Menubar.Item>
                    </Menubar.Content>
                </Menubar.Portal>
            </Menubar.Menu>
            <Menubar.Menu>
                <Menubar.Trigger>View</Menubar.Trigger>
                <Menubar.Portal>
                    <Menubar.Content>
                        <Menubar.Item label="Zoom In">Zoom In</Menubar.Item>
                        <Menubar.Item label="Zoom Out">Zoom Out</Menubar.Item>
                    </Menubar.Content>
                </Menubar.Portal>
            </Menubar.Menu>
        </Menubar.Root>
    )
}

export default MenubarExample
```

## API

### Menubar.Root

The root Menubar container. Takes every HTML attribute.

- `loop`: `boolean`. Determines whether focus should loop around when navigating past the first or last item. Default: `true`.
- `rtl`: `boolean`. Whether the direction of the composite’s navigation is in RTL layout.
- `orientation`: `'horizontal' | 'vertical' | 'both'`. Determines the orientation of the composite.
- `cols`: `number`. Determines the number of columns there are in the composite (i.e. it’s a grid).
- `render`: `RenderProp`. Determines the element to render.
- `disabledIndices`: `number[] | ((index: number) => boolean)`. Determines which items are disabled. The `disabled` or `aria-disabled` attributes are used by default.
- `activeIndex`: `number`. Determines which item is active. Used to externally control the active item.
- `onNavigate`: `(index: number) => void`. Called when the user navigates to a new item. Used to externally control the active item.
- `itemSizes`: `Dimensions[]`. Only for `cols > 1`, specify sizes for grid items. `{ width: 2, height: 2 }` means an item is 2 columns wide and 2 rows tall.
- `dense`: `boolean`. Only relevant for `cols > 1` and items with different sizes, specify if the grid is dense (as defined in the CSS spec for grid-auto-flow).

### Menubar.Menu

One menu of the bar: wraps a Trigger and its Content, and takes that menu's positioning and behaviour props. Takes every `div` attribute.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`.
- `dir`: `'ltr' | 'rtl'`.
- `handle`: `PopupHandle<any>`.
- `triggerId`: `string | null`.
- `defaultTriggerId`: `string | null`.
- `open`: `boolean`.
- `defaultOpen`: `boolean`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called when this menu opens or closes, with the reason and event.
- `onOpenChangeComplete`: `(open: boolean) => void`.
- `actionsRef`: `Ref<PopupActions>`. Ref with close(), to close it from code (reason 'imperative-action').
- `modal`: `boolean`.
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
- `arrowPadding`: `number`.
- `closeParentOnEsc`: `boolean`. On a submenu: Escape closes the whole menu instead of only this submenu. Default: `false`.

Data attributes: `data-active`.

### Menubar.Trigger

Takes every `button` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-active`, `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### Menubar.Content

Takes every `div` attribute.

- `forceMount`: `boolean`.
- `initialFocus`: `number`.
- `finalFocus`: `FinalFocus`.
- `focusManagerDisabled`: `boolean`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-side`, `data-starting-style`, `data-state` (`closed`, `open`).

### Menubar.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`.
- `container`: `HTMLElement | null`.
- `root`: `HTMLElement | null`.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### Menubar.Backdrop

A layer under the open menu, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the menu like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`menubar-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### Menubar.Item

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `closeOnClick`: `boolean`.

Data attributes: `data-disabled`, `data-highlighted`.

### Menubar.LinkItem

A menu item that is a link. Renders an <a> with the item role and styling, moves and highlights with the arrow keys like any item, and navigates like a normal link (modifier keys open a new tab). Accepts every anchor attribute. Takes every `a` attribute. Supports `asChild`.

- `label`: `string`. Text for typeahead, when the link's text isn't plain.
- `disabled`: `boolean`. Disables the item; a disabled link doesn't navigate. Default: `false`.
- `closeOnClick`: `boolean`. Close the menu when the link is followed. Turn it on for client-side router links. Default: `false`.

Data attributes: `data-disabled`, `data-highlighted`, `data-slot` (`menubar-link-item`).

### Menubar.Sub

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

### Menubar.SubTrigger

Takes every `button` attribute. Supports `asChild`.

- `handle`: `PopupHandle<any>`.
- `payload`: `unknown`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### Menubar.Separator

Takes every HTML attribute. Supports `asChild`.

- `color`: `string`.
- `orientation`: `'horizontal' | 'vertical'`.
- `decorative`: `boolean`.

Data attributes: `data-color`, `data-orientation` (`horizontal`, `vertical`).

### Menubar.CheckboxItem

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `defaultChecked`: `boolean`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `checked`: `boolean`.
- `onCheckedChange`: `(checked: boolean) => void`.
- `closeOnClick`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`menubar-checkbox-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### Menubar.RadioGroup

Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `string`.
- `disabled`: `boolean`.
- `value`: `string`.
- `onValueChange`: `(value: string) => void`.

Data attributes: `data-disabled`, `data-slot` (`menubar-radio-group`).

### Menubar.RadioItem

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `onSelect`: `(event: MouseEvent<HTMLButtonElement>) => void`.
- `disabled`: `boolean`.
- `value` (required): `string`.
- `closeOnClick`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-highlighted`, `data-slot` (`menubar-radio-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### Menubar.ItemIndicator

Takes every `span` attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-checked`, `data-slot` (`menubar-item-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### Menubar.Group

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`menubar-group`).

### Menubar.GroupLabel

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`menubar-label`).

### Menubar.Arrow

Takes every HTML attribute.

- `height`: `number`. Height of the arrow.
- `width`: `number`. Width of the arrow.
- `d`: `string`. Custom path string.
- `stroke`: `string`. Stroke (border) color of the arrow.
- `strokeWidth`: `number`. Stroke (border) width of the arrow.
- `tipRadius`: `number`. The corner radius (rounding) of the arrow tip.
- `staticOffset`: `string | number | null`. Forces a static offset over dynamic positioning under a certain condition. If the shift() middleware causes the popover to shift, this value will be ignored.

Data attributes: `data-slot` (`menubar-arrow`).

## Keyboard

- `ArrowRight`: Moves focus to the next top-level menu trigger. If a menu is open, the next menu opens.
- `ArrowLeft`: Moves focus to the previous top-level menu trigger. If a menu is open, the previous menu opens.
- `Home`: Moves focus to the first top-level menu trigger.
- `End`: Moves focus to the last top-level menu trigger.
- `Enter`: Opens or closes the focused menu.
- `Space`: Opens or closes the focused menu.
- `ArrowDown`: Opens the focused menu and moves focus into its items.
- `Escape`: Closes the open menu and restores focus to its top-level trigger.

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
