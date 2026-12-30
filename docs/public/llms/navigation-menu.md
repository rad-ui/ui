# NavigationMenu

> Site navigation with dropdown panels.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/navigation-menu

```tsx
import NavigationMenu from '@radui/ui/NavigationMenu'
```

Parts: `NavigationMenu.Root`, `NavigationMenu.Item`, `NavigationMenu.Trigger`, `NavigationMenu.Content`, `NavigationMenu.Link`, `NavigationMenu.Viewport`, `NavigationMenu.Backdrop`, `NavigationMenu.Icon`. Always use the parts: `<NavigationMenu>` on its own is not a component.

## What it does

- Triggers open content panels in a shared viewport that animates between them
- Opens on hover with delays, and on Enter, Space or ArrowDown
- Arrow keys move between triggers; Escape closes the panel
- Links are plain anchors, so the menu stays crawlable and works with routers through asChild
- Horizontal or vertical orientation and collision-aware panel placement

## Anatomy

```tsx
import NavigationMenu from "@radui/ui/NavigationMenu"

export default () => {
    return (
        <NavigationMenu.Root>
            <NavigationMenu.Item value="example">
                <NavigationMenu.Trigger />
                <NavigationMenu.Content>
                    <NavigationMenu.Link href="#" />
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Viewport />
        </NavigationMenu.Root>
    )
}
```

## Example

```tsx
"use client"

import NavigationMenu from "@radui/ui/NavigationMenu"

const NavigationMenuExample = () => {
    return (
        <NavigationMenu.Root>
            <NavigationMenu.Item value="products">
                <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
                <NavigationMenu.Content>
                    <NavigationMenu.Link href="#">Product A</NavigationMenu.Link>
                    <NavigationMenu.Link href="#">Product B</NavigationMenu.Link>
                    <NavigationMenu.Link href="#">Product C</NavigationMenu.Link>
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Item value="resources">
                <NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
                <NavigationMenu.Content>
                    <NavigationMenu.Link href="#">Documentation</NavigationMenu.Link>
                    <NavigationMenu.Link href="#">Blog</NavigationMenu.Link>
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Item value="about">
                <NavigationMenu.Link href="#">About</NavigationMenu.Link>
            </NavigationMenu.Item>
        </NavigationMenu.Root>
    )
}

export default NavigationMenuExample
```

## API

### NavigationMenu.Root

The root NavigationMenu component. Takes every HTML attribute.

- `value`: `string`. Controlled open item value.
- `defaultValue`: `string`.
- `onValueChange`: `(value: string) => void`. Callback when the active item changes.
- `loop`: `boolean`. Whether arrow key navigation wraps between top-level triggers. Default: `true`.
- `contentLoop`: `boolean`. Default wrap behavior for roving focus inside opened content panels. Default: `true`.
- `dir`: `'ltr' | 'rtl'`. Reading direction. In `rtl`, ArrowLeft moves to the next item. Content inherits it.
- `delay`: `number`. ms the pointer rests on a trigger before its panel opens. Defaults to 0. Default: `0`.
- `closeDelay`: `number`. ms after the pointer leaves before the panel closes. Defaults to 150. Default: `150`.
- `orientation`: `'horizontal' | 'vertical'`. Layout of the triggers. `vertical` moves between them with ArrowUp/ArrowDown and opens a panel with ArrowRight (ArrowLeft in right-to-left). Defaults to `horizontal`. Default: `'horizontal'`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after a panel's open or close animation finishes (at once when there is none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the open panel from code.

Data attributes: `data-orientation` (`horizontal`, `vertical`).

### NavigationMenu.Item

Takes every `div` attribute.

- `value` (required): `string`.

### NavigationMenu.Trigger

Takes every `button` attribute.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-state` (`closed`, `open`).

### NavigationMenu.Content

Takes every `div` attribute.

- `loop`: `boolean`.
- `forceMount`: `boolean`. Keep the panel in the DOM while closed (hidden), for SEO or to keep its state.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-starting-style`, `data-state` (`closed`, `open`).

### NavigationMenu.Link

Takes every `a` attribute.

- `href` (required): `string`.
- `active`: `boolean`. Marks the link for the current page (`aria-current="page"`, `data-active`).
- `closeOnClick`: `boolean`. Close the open panel when the link is clicked. Defaults to true.

Data attributes: `data-active`.

### NavigationMenu.Viewport

Optional shared container for every content panel. Render it once inside Root, after the items; open panels show inside it and it sets --rad-navigation-menu-viewport-width and --rad-navigation-menu-viewport-height to the open panel's size so CSS can animate between panels. Takes every `div` attribute. Supports `asChild`.

- `side`: `'top' | 'right' | 'bottom' | 'left'`. Side of the open item's trigger to place the viewport on. Passing any positioning prop (`side`, `align`, `sideOffset`, `alignOffset`, `anchor`, `collisionAvoidance`, `positionMethod`, `sticky`) anchors the viewport to the trigger and keeps it in view; without them it's laid out by CSS. Defaults to `'bottom'`. Default: `'bottom'`.
- `align`: `'center' | 'start' | 'end'`. Alignment against the trigger. Defaults to `'center'`. Default: `'center'`.
- `sideOffset`: `number`. Distance from the trigger in px. Defaults to 0. Default: `0`.
- `alignOffset`: `number`. Shift along the trigger in px. Defaults to 0. Default: `0`.
- `anchor`: `FloatingAnchor`. Position against this element, virtual element, ref or function instead of the open trigger.
- `collisionAvoidance`: `CollisionAvoidance`. Per-axis collision handling (flip, shift or none). Defaults to flip the side and shift the alignment. Default: `flip side, shift align`.
- `collisionPadding`: `number`. Space in px to keep from the edges of the boundary. Defaults to 5. Default: `5`.
- `collisionBoundary`: `Element | Element[]`. Element(s) to stay inside instead of the viewport's clipping ancestors.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the viewport. Defaults to `'absolute'`. Default: `'absolute'`.
- `sticky`: `boolean`. Keep the viewport in view after its trigger scrolls out of the boundary. Default: `false`.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.

Data attributes: `data-align`, `data-closed`, `data-open`, `data-side`, `data-slot` (`navigation-menu-viewport`), `data-state` (`closed`, `open`).

### NavigationMenu.Backdrop

A layer under the open panel, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the panel like any outside press. Backdrops of hover-opened popups let the pointer through. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`navigation-menu-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### NavigationMenu.Icon

An aria-hidden icon for a trigger (a chevron, say) carrying the item's data-state, so CSS can turn it when the panel opens. Takes every `span` attribute. Supports `asChild`.

Data attributes: `data-closed`, `data-open`, `data-slot` (`navigation-menu-icon`), `data-state` (`closed`, `open`).

## Keyboard

- `Enter`: When focus is on a NavigationMenu.Trigger, toggles its content panel.
- `Space`: When focus is on a NavigationMenu.Trigger, toggles its content panel.
- `ArrowRight`: Moves focus to the next trigger or link, wrapping to the first when loop is enabled.
- `ArrowLeft`: Moves focus to the previous trigger or link, wrapping to the last when loop is enabled.
- `ArrowDown`: On a NavigationMenu.Trigger, opens its panel (if closed) and moves focus to the first link. Inside an open panel, moves focus to the next link.
- `ArrowUp`: Inside an open content panel, moves focus to the previous link.
- `Home`: Moves focus to the first trigger or link in the current group.
- `End`: Moves focus to the last trigger or link in the current group.
- `Escape`: Closes the open content panel and returns focus to its NavigationMenu.Trigger. Pressing outside the item also closes it.
- `Tab`: Moves focus out of the current group to the next focusable element. With a Viewport, Tab from an open trigger enters its panel and Tab from the panel moves to the next trigger.

## Types

```ts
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
