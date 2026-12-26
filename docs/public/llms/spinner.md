# Spinner

> Something is loading.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/spinner

```tsx
import Spinner from '@radui/ui/Spinner'
```

## What it does

- An animated indicator with a size prop that follows the theme scale
- Keeps turning under prefers-reduced-motion, because it tells people something is happening
- Give it a label with aria-label, or hide it with aria-hidden next to a text status

## Anatomy

```tsx
import Spinner from "@radui/ui/Spinner"

export default () => {
    return <Spinner size="md" />
}
```

## Example

```tsx
"use client"

import Spinner from "@radui/ui/Spinner"

const SpinnerExample = () => {
    return (
        <div className="flex items-center gap-6">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
        </div>
    )
}

export default SpinnerExample
```

## API

### Spinner

An animated loading indicator. Takes every `span` attribute.

- `size`: `string`. Controls the size of the spinner.

Data attributes: `data-size`.
