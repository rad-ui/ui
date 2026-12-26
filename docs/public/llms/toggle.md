# Toggle

> A button that stays pressed.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/toggle

```tsx
import Toggle from '@radui/ui/Toggle'
```

## What it does

- Pressed state is announced through aria-pressed
- Controlled with pressed and onPressedChange, or uncontrolled with defaultPressed
- Space and Enter toggle it; disabled toggles are skipped by focus
- Exposes data-state="on" and data-pressed for styling

## Example

```tsx
"use client"

import { useState } from "react"
import Toggle from "@radui/ui/Toggle"

// An icon-only toggle needs an aria-label. Keep the label the same in both
// states: aria-pressed already announces whether it is on.
const ToggleExample = () => {
    const [bold, setBold] = useState(false)

    return (
        <Toggle aria-label="Bold" pressed={bold} onPressedChange={setBold}>
            <span aria-hidden="true">B</span>
        </Toggle>
    )
}

export default ToggleExample
```

## API

### Toggle

Takes every `button` attribute. Supports `asChild`.

- `color`: `string`. Accent color for the toggle. Default: `null`.
- `onPressedChange`: `(isPressed: boolean) => void`. Callback fired when toggle state changes.
- `label`: `string`.
- `disabled`: `boolean`.
- `description`: `string`.
- `required`: `boolean`.
- `defaultPressed`: `boolean`.
- `pressed`: `boolean`.

Data attributes: `data-disabled`, `data-pressed`, `data-state` (`off`, `on`).

## Keyboard

- `Tab`: Moves focus to the toggle button.
- `Space`: Toggles the pressed state.
- `Enter`: Toggles the pressed state.
