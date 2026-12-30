# Skeleton

> A placeholder in the shape of the content to come.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/skeleton

```tsx
import Skeleton from '@radui/ui/Skeleton'
```

## What it does

- Draws a placeholder in the shape of the content, with width, height and radius props
- When loading is false it renders its children instead, so the layout does not jump
- Pulses by default and stops under prefers-reduced-motion

## Anatomy

```tsx
import Skeleton from "@radui/ui/Skeleton"

export default () => {
    return (
        <Skeleton loading={true} width="200px" height="20px" />
    )
}
```

## Example

```tsx
"use client"

import Skeleton from "@radui/ui/Skeleton"

const SkeletonExample = () => {
    return (
        <div className="flex flex-col gap-3 w-[280px]">
            <Skeleton loading={true} width="100%" height="16px" radius="4px" />
            <Skeleton loading={true} width="80%" height="16px" radius="4px" />
            <Skeleton loading={true} width="90%" height="16px" radius="4px" />
            <Skeleton loading={true} width="40px" height="40px" radius="50%" />
        </div>
    )
}

export default SkeletonExample
```

## API

### Skeleton

A loading placeholder. Renders children when loading is false. Takes every `div` attribute.

- `loading`: `boolean`. Shows the placeholder while true (default) and the children once false. Default: `true`.
- `height`: `string`. Placeholder height; falls back to the theme default (1em in Clarity).
- `width`: `string`. Placeholder width; falls back to the theme default (100% in Clarity).
- `radius`: `string`. Border radius of the skeleton.
