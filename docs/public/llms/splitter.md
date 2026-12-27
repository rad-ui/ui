# Splitter

> Resizable panels you drag or resize with the keyboard.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/splitter

```tsx
import Splitter from '@radui/ui/Splitter'
```

Parts: `Splitter.Root`, `Splitter.Panel`, `Splitter.Handle`. Always use the parts: `<Splitter>` on its own is not a component.

## What it does

- Two or more panels with a draggable handle between them
- Arrow keys move the focused handle
- minSize and maxSize per panel; sizes are controlled or uncontrolled
- Horizontal or vertical; right-to-left aware

## Anatomy

```tsx
import Splitter from "@radui/ui/Splitter"

export default () => {
    return (
        <Splitter.Root orientation="horizontal">
            <Splitter.Panel index={0} />
            <Splitter.Handle index={0} />
            <Splitter.Panel index={1} />
        </Splitter.Root>
    )
}
```

## Example

```tsx
"use client"

import Splitter from "@radui/ui/Splitter"

const SplitterExample = () => {
    return (
        <Splitter.Root orientation="horizontal" defaultSizes={[35, 65]} style={{ height: 200, width: 480, border: '1px solid var(--rad-ui-border-soft)', borderRadius: 8, overflow: 'hidden' }}>
            <Splitter.Panel index={0} style={{ padding: 16, background: 'var(--rad-ui-surface-subtle)' }}>
                <p className="font-medium text-sm">Left Panel</p>
                <p className="text-sm text-gray-950 mt-1">Drag the handle to resize.</p>
            </Splitter.Panel>
            <Splitter.Handle index={0} />
            <Splitter.Panel index={1} style={{ padding: 16 }}>
                <p className="font-medium text-sm">Right Panel</p>
                <p className="text-sm text-gray-950 mt-1">Content goes here.</p>
            </Splitter.Panel>
        </Splitter.Root>
    )
}

export default SplitterExample
```

## API

### Splitter.Root

The root Splitter component. Takes every `div` attribute.

- `orientation`: `'horizontal' | 'vertical'`. Direction of the split. Default: `horizontal`.
- `defaultSizes`: `number[]`. Initial percentage sizes for each panel.
- `minSizes`: `number[]`. Minimum percentage size per panel.
- `maxSizes`: `number[]`. Maximum percentage size per panel. Splitter.Panel also accepts minSize/maxSize.
- `onSizesChange`: `(sizes: number[]) => void`. Called with the new sizes after a keyboard resize or when a drag ends.
- `disabled`: `boolean`. Disables resizing by pointer and keyboard for every handle. Default: `false`.
- `dir`: `'ltr' | 'rtl'`. Reading direction. In RTL, horizontal arrow keys and drags are mirrored. Inherited from the DOM when omitted.

Data attributes: `data-disabled`, `data-orientation` (`horizontal`, `vertical`).

### Splitter.Panel

Takes every `div` attribute.

- `index` (required): `number`.
- `minSize`: `number`.
- `maxSize`: `number`.

Data attributes: `data-orientation` (`horizontal`, `vertical`).

### Splitter.Handle

Takes every `div` attribute.

- `index` (required): `number`.
- `disabled`: `boolean`. Disables resizing with this handle (Root `disabled` disables all handles).

Data attributes: `data-disabled`, `data-dragging`, `data-orientation` (`horizontal`, `vertical`).

## Keyboard

- `ArrowLeft`: Decreases the leading panel size for horizontal splitters.
- `ArrowRight`: Increases the leading panel size for horizontal splitters.
- `ArrowUp`: Decreases the leading panel size for vertical splitters.
- `ArrowDown`: Increases the leading panel size for vertical splitters.
- `Home`: Moves the handle to the minimum allowed size for the leading panel.
- `End`: Moves the handle to the maximum allowed size for the leading panel.
