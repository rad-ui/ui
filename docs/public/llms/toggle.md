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
import { ArrowUp } from "lucide-react"
import Toggle from "@radui/ui/Toggle"

const ToggleExample = () => {
    const [pressed, setPressed] = useState(false)

    return (
        <Toggle aria-label="Sort ascending" pressed={pressed} onPressedChange={setPressed}>
            <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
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
- `disabled`: `boolean`.
- `defaultPressed`: `boolean`.
- `pressed`: `boolean`.

Data attributes: `data-color`, `data-disabled`, `data-pressed`, `data-state` (`off`, `on`).

## Keyboard

- `Tab`: Moves focus to the toggle button.
- `Space`: Toggles the pressed state.
- `Enter`: Toggles the pressed state.
