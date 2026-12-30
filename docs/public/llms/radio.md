# Radio

> A single radio button for custom layouts.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/radio

```tsx
import Radio from '@radui/ui/Radio'
```

## What it does

- A single radio input for custom layouts outside RadioGroup
- Checked state through aria-checked; Space selects
- Takes the group's name and value for forms when used inside one

## Anatomy

```tsx
import Radio from "@radui/ui/Radio"

export default () => {
    return <Radio name="group" value="option" id="option" />
}
```

## Example

```tsx
"use client"

import Radio from "@radui/ui/Radio"

const RadioExample = () => {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <Radio name="plan" value="free" id="free" />
                <label htmlFor="free">Free</label>
            </div>
            <div className="flex items-center gap-2">
                <Radio name="plan" value="pro" id="pro" />
                <label htmlFor="pro">Pro</label>
            </div>
            <div className="flex items-center gap-2">
                <Radio name="plan" value="enterprise" id="enterprise" />
                <label htmlFor="enterprise">Enterprise</label>
            </div>
        </div>
    )
}

export default RadioExample
```

## API

### Radio

A single radio button input. Takes every `input` attribute. Supports `asChild`.

- `id` (required): `string`. The id attribute for label association.
- `color`: `string`. Accent color.
- `onChange`: `() => void`. Callback fired when the radio state changes.
- `name` (required): `string`. The name attribute for the radio input group.
- `value` (required): `string`. The value of this radio option.
- `size`: `string`. Size variant.
- `variant`: `string`. Style variant.

Data attributes: `data-checked`, `data-color`, `data-disabled`, `data-size`, `data-slot` (`radio-root`), `data-state` (`checked`, `unchecked`), `data-unchecked`, `data-variant`.

## Keyboard

- `Tab`: Moves focus to the radio input.
- `Space`: Checks the radio input when it is focused.
