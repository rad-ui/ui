# ScrollArea

> A scrollable container with custom scrollbars.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/scroll-area

```tsx
import ScrollArea from '@radui/ui/ScrollArea'
```

Parts: `ScrollArea.Root`, `ScrollArea.Viewport`, `ScrollArea.Content`, `ScrollArea.Scrollbar`, `ScrollArea.Thumb`, `ScrollArea.Corner`. Always use the parts: `<ScrollArea>` on its own is not a component.

## What it does

- Custom scrollbars on top of native scrolling, so wheel, touch and keyboard behave as usual
- type controls when scrollbars show: always, on hover, while scrolling, or auto
- Exposes data-has-overflow-x/y and how far content extends past each edge as CSS variables
- Vertical, horizontal and both orientations, with a corner part where they meet

## Anatomy

```tsx
import ScrollArea from "@radui/ui/ScrollArea"

export default () => {
    return (
        <ScrollArea.Root customRootClass="rad-ui">
            <ScrollArea.Viewport />
            <ScrollArea.Scrollbar orientation="vertical">
                <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
            <ScrollArea.Scrollbar orientation="horizontal">
                <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
            <ScrollArea.Corner />
        </ScrollArea.Root>
    )
}
```

## Example

```tsx
"use client"

import ScrollArea from "@radui/ui/ScrollArea"

const TAGS = Array.from({ length: 50 }, (_, i) => `Item ${i + 1}`)

const ScrollAreaExample = () => {
    return (
        <ScrollArea.Root customRootClass="rad-ui" style={{ height: 200, width: 260, border: '1px solid #e5e7eb', borderRadius: 8 }}>
            <ScrollArea.Viewport style={{ padding: '8px 12px' }}>
                {TAGS.map(tag => (
                    <div key={tag} style={{ padding: '4px 0', fontSize: 14 }}>{tag}</div>
                ))}
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical">
                <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
            <ScrollArea.Corner />
        </ScrollArea.Root>
    )
}

export default ScrollAreaExample
```

## API

### ScrollArea.Root

The root ScrollArea container. Takes every HTML attribute. Supports `asChild`.

- `type`: `'always' | 'auto' | 'scroll' | 'hover'`. Controls scrollbar and thumb visibility: always, on scroll (1s fade), on hover + scroll, or when overflowing (auto). Default: `hover`.
- `overflowEdgeThreshold`: `number | Partial<Record<'xStart' | 'xEnd' | 'yStart' | 'yEnd', number>>`. Pixels of hidden content an edge needs before it gets its `data-overflow-*` attribute, as one number or per edge. Defaults to 0 (sub-pixel remainders never count). Default: `0`.

Data attributes: `data-has-overflow-x`, `data-has-overflow-y`, `data-overflow-*`, `data-scrollbar-type`, `data-scrollbar-x`, `data-scrollbar-y`.

### ScrollArea.Viewport

Takes every HTML attribute. Supports `asChild`.

### ScrollArea.Content

Wraps the content inside ScrollArea.Viewport. It is at least as wide as what it holds (min-width: fit-content), so wide content scrolls sideways, and it carries the root's overflow attributes (data-has-overflow-x/y, data-overflow-{x,y}-{start,end}, --scroll-area-overflow-*). Takes every `div` attribute.

Data attributes: `data-has-overflow-x`, `data-has-overflow-y`, `data-slot` (`scroll-area-content`).

### ScrollArea.Scrollbar

The scrollbar track element. Takes every HTML attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`. The axis the scrollbar controls. Default: `vertical`.

Data attributes: `data-corner`, `data-orientation` (`horizontal`, `vertical`), `data-state` (`hidden`, `visible`).

### ScrollArea.Thumb

Takes every HTML attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`.

Data attributes: `data-dragging`, `data-orientation` (`horizontal`, `vertical`), `data-state` (`hidden`, `visible`).

### ScrollArea.Corner

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-state` (`hidden`, `visible`).

## Keyboard

- `Tab`: Moves focus into and out of focusable content inside the viewport.
- `ArrowUp`: Scrolls vertically when focus is inside the viewport and the focused element does not handle the key.
- `ArrowDown`: Scrolls vertically when focus is inside the viewport and the focused element does not handle the key.
- `ArrowLeft`: Scrolls horizontally when focus is inside the viewport and the focused element does not handle the key.
- `ArrowRight`: Scrolls horizontally when focus is inside the viewport and the focused element does not handle the key.
- `PageUp`: Scrolls toward the start of the vertical viewport by a larger step.
- `PageDown`: Scrolls toward the end of the vertical viewport by a larger step.
- `Home`: Moves to the start of focused scrollable content when the browser provides native scroll handling.
- `End`: Moves to the end of focused scrollable content when the browser provides native scroll handling.
