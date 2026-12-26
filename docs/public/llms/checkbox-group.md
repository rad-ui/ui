# CheckboxGroup

> Several checkboxes that share one value.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/checkbox-group

```tsx
import CheckboxGroup from '@radui/ui/CheckboxGroup'
```

Parts: `CheckboxGroup.Root`, `CheckboxGroup.Trigger`, `CheckboxGroup.Label`, `CheckboxGroup.Indicator`. Always use the parts: `<CheckboxGroup>` on its own is not a component.

## What it does

- One value array for the whole group, controlled or uncontrolled
- A parent checkbox with allValues checks or clears every item and shows the mixed state
- Arrow keys move between items in either orientation; Space toggles
- Every item is a native checkbox under the group's name, so the form receives each checked value

## Anatomy

```tsx
import CheckboxGroup from "@radui/ui/CheckboxGroup"

export default () => {
    return (
        <CheckboxGroup.Root>
            <CheckboxGroup.Label>
                <CheckboxGroup.Trigger value="option">
                    <CheckboxGroup.Indicator />
                </CheckboxGroup.Trigger>
                Label
            </CheckboxGroup.Label>
        </CheckboxGroup.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import CheckboxGroup from "@radui/ui/CheckboxGroup"

const options = [
    { id: 'notifications', value: 'notifications', label: 'Email notifications' },
    { id: 'marketing', value: 'marketing', label: 'Marketing emails' },
    { id: 'security', value: 'security', label: 'Security alerts' }
]

const CheckboxGroupExample = () => {
    const [checked, setChecked] = useState(['notifications', 'security'])

    return (
        <CheckboxGroup.Root
            name="preferences"
            value={checked}
            onValueChange={setChecked}
        >
            {options.map((option) => (
                <CheckboxGroup.Label key={option.id}>
                    <CheckboxGroup.Trigger value={option.value}>
                        <CheckboxGroup.Indicator />
                    </CheckboxGroup.Trigger>
                    {option.label}
                </CheckboxGroup.Label>
            ))}
        </CheckboxGroup.Root>
    )
}

export default CheckboxGroupExample
```

## API

### CheckboxGroup.Root

The root CheckboxGroup component. Takes every `div` attribute.

- `color`: `string`.
- `variant`: `string`.
- `size`: `string`.
- `defaultValue`: `string[]`. Initial checked values (uncontrolled). Default: `[]`.
- `dir`: `'ltr' | 'rtl'`.
- `disabled`: `boolean`.
- `name`: `string`.
- `value`: `string[]`. Controlled array of checked values. Default: `[]`.
- `required`: `boolean`.
- `onValueChange`: `(value: string[]) => void`. Callback when selection changes.
- `loop`: `boolean`.
- `orientation`: `'horizontal' | 'vertical' | 'both'`.
- `allValues`: `string[]`. Every item's value, for a parent "select all" checkbox.

Data attributes: `data-color`, `data-disabled`, `data-size`, `data-slot` (`checkbox-group-root`), `data-variant`.

### CheckboxGroup.Trigger

One checkbox in the group. With parent, it's the "select all" checkbox: checked when every item is, mixed (aria-checked="mixed", data-state="indeterminate") when some are. Takes every `button` attribute.

- `value`: `string | (string & readonly string[])`. This item's value.
- `disabled`: `boolean`. Disable this checkbox. Default: `false`.
- `required`: `boolean`.
- `checked`: `boolean`.
- `onCheckedChange`: `(checked: boolean) => void`. Called with this item's new checked state.
- `parent`: `boolean`. Make this the select-all checkbox for the root's allValues. Default: `false`.

Data attributes: `data-checked`, `data-indeterminate`, `data-parent`, `data-slot` (`checkbox-group-trigger`), `data-state` (`checked`, `indeterminate`, `unchecked`), `data-unchecked`.

### CheckboxGroup.Label

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`checkbox-group-label`).

### CheckboxGroup.Indicator

Takes every HTML attribute.

Data attributes: `data-slot` (`checkbox-group-indicator`).

## Keyboard

- `Tab`: Moves focus into or out of the checkbox group.
- `ArrowRight`: Moves focus to the next enabled checkbox item when the group orientation allows horizontal navigation.
- `ArrowDown`: Moves focus to the next enabled checkbox item when the group orientation allows vertical navigation.
- `ArrowLeft`: Moves focus to the previous enabled checkbox item when the group orientation allows horizontal navigation.
- `ArrowUp`: Moves focus to the previous enabled checkbox item when the group orientation allows vertical navigation.
- `Home`: Moves focus to the first enabled checkbox item.
- `End`: Moves focus to the last enabled checkbox item.
- `Space`: Toggles the focused checkbox item between checked and unchecked states.
