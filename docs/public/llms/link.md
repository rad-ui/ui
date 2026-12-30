# Link

> An anchor for pages and external URLs.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/link

```tsx
import Link from '@radui/ui/Link'
```

## What it does

- A native anchor with the theme's link styling, sizes and colours
- asChild wraps a router link so client-side navigation keeps the styling
- External links can carry rel and target like any anchor

## Anatomy

```tsx
import Link from "@radui/ui/Link"

export default () => {
    return <Link href="#">Label</Link>
}
```

## Example

```tsx
"use client"

import Link from "@radui/ui/Link"

const LinkExample = () => {
    return (
        <div className="flex flex-col gap-3">
            <Link href="#">Default link</Link>
            <Link href="#" color="blue">Blue link</Link>
            <Link href="#" color="red">Red link</Link>
            <Link href="#" size="lg">Large link</Link>
        </div>
    )
}

export default LinkExample
```

## API

### Link

A styled anchor element. Takes every `a` attribute. Supports `asChild`.

- `size`: `string`. Controls the font size of the link.
- `color`: `string`. Accent color applied to the link.

Data attributes: `data-color`, `data-size`.

## Keyboard

- `Tab`: Moves focus to the next focusable element in document focus order.
- `Enter`: Activates the focused link and follows its href.
