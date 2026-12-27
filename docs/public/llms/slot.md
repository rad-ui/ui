# Slot

> Slot, mergeProps and composeRefs for building your own parts.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/slot

```tsx
import Slot from '@radui/ui/Slot'
```

## What it does

- Slot gives your components the asChild behavior Rad UI parts use
- mergeProps joins classes, merges styles and chains event handlers
- composeRefs combines callback and object refs
- Works with forwarded refs, so focus and measuring keep working

## Anatomy

```tsx
import Slot, { mergeProps, composeRefs } from "@radui/ui/Slot"

export default () => {
    return (
        <Slot>
            <button />
        </Slot>
    )
}
```

## Example

```tsx
"use client"

import { forwardRef, type ButtonHTMLAttributes } from "react"
import Slot, { mergeProps } from "@radui/ui/Slot"

// A button that can render as its child (for example a link) with `asChild`,
// the same way Rad UI parts do.
type ActionProps = ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }

const Action = forwardRef<HTMLButtonElement, ActionProps>(({ asChild, ...props }, ref) => {
    const merged = mergeProps({ className: "rounded-md border px-3 py-1.5" }, props)
    return asChild ? <Slot ref={ref} {...merged} /> : <button ref={ref} type="button" {...merged} />
})
Action.displayName = "Action"

export default function SlotExample() {
    return (
        <div className="flex gap-3">
            <Action onClick={() => console.log("clicked")}>A button</Action>
            <Action asChild>
                <a href="#slot">A link with the same styles</a>
            </Action>
        </div>
    )
}
```

## API

### Slot

Renders its only child and merges its own props and ref onto it, the same way Rad UI parts do with asChild. Takes every HTML attribute.

### Functions

- `composeRefs`: `<T>(...refs: Array<Ref<T> | undefined>) => RefCallback<T> | undefined`. Combines several refs (callback or object) into one callback ref.
- `mergeProps`: `<T extends AnyProps[]>(...propsList: T) => AnyProps`. Merges props for building your own components on top of Rad UI. Later objects win, except that `className`s are joined, `style`s are merged and event handlers are chained: the rightmost runs first, and calling `event.preventDefault()` there skips the ones to its left.

## Keyboard

- `None`: These utilities add no keyboard behavior; the rendered element keeps its own.
