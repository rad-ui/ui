# RadioGroup

> Pick one option from a set.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/radio-group

```tsx
import RadioGroup from '@radui/ui/RadioGroup'
```

Parts: `RadioGroup.Root`, `RadioGroup.Item`, `RadioGroup.Indicator`, `RadioGroup.Label`. Always use the parts: `<RadioGroup>` on its own is not a component.

## What it does

- One tab stop for the group; arrow keys move the selection, Home and End jump
- Controlled with value and onValueChange, or uncontrolled with defaultValue
- A hidden input submits the value under name, honours required and resets with the form
- readOnly shows the selection without letting it change; works inside Field.Root

## Anatomy

```tsx
import RadioGroup from "@radui/ui/RadioGroup"

export default () => {
    return (
        <RadioGroup.Root aria-label="Group">
            <RadioGroup.Label>
                <RadioGroup.Item value="option">
                    <RadioGroup.Indicator />
                </RadioGroup.Item>
                Label
            </RadioGroup.Label>
        </RadioGroup.Root>
    )
}
```

## Example

```tsx
"use client"

import RadioGroup from "@radui/ui/RadioGroup"

const options = [
    { id: 'default', value: 'default', label: 'Default' },
    { id: 'comfortable', value: 'comfortable', label: 'Comfortable' },
    { id: 'compact', value: 'compact', label: 'Compact' }
]

const RadioGroupExample = () => {
    return (
        <RadioGroup.Root defaultValue="comfortable" aria-label="Density">
            {options.map((option) => (
                <RadioGroup.Label key={option.id}>
                    <RadioGroup.Item value={option.value}>
                        <RadioGroup.Indicator />
                    </RadioGroup.Item>
                    {option.label}
                </RadioGroup.Label>
            ))}
        </RadioGroup.Root>
    )
}

export default RadioGroupExample
```

## API

### RadioGroup.Root

The root RadioGroup component. Takes every HTML attribute. Supports `asChild`.

- `variant`: `string`.
- `size`: `string`.
- `color`: `string`.
- `defaultValue`: `string`. Initial selected value (uncontrolled).
- `dir`: `'ltr' | 'rtl'`.
- `value`: `string`. Controlled selected value.
- `onValueChange`: `(value: string) => void`. Callback when selection changes.
- `disabled`: `boolean`. Disables all items in the group. Default: `false`.
- `readOnly`: `boolean`. Show the selection without letting the user change it; arrow keys still move focus. Default: `false`.
- `required`: `boolean`.
- `name`: `string`. The name attribute shared across all radio items.
- `orientation`: `'horizontal' | 'vertical' | 'both'`.
- `loop`: `boolean`. Whether arrow key navigation wraps from the last item to the first, and from the first item to the last. Default: `true`.
- `form`: `string`. id of a form elsewhere in the page.
- `inputRef`: `Ref<HTMLInputElement>`. Ref to the hidden input that holds the value.

Data attributes: `data-color`, `data-disabled`, `data-readonly`, `data-size`, `data-slot` (`radio-group-root`), `data-variant`.

### RadioGroup.Item

Takes every `button` attribute. Supports `asChild`.

- `value` (required): `string | (string & readonly string[])`.
- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-slot` (`radio-group-item`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### RadioGroup.Indicator

Takes every HTML attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-checked`, `data-slot` (`radio-group-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### RadioGroup.Label

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`radio-group-label`).

## Keyboard

- `Tab`: Moves focus into or out of the radio group.
- `ArrowRight`: Moves focus to the next enabled radio item and selects it.
- `ArrowDown`: Moves focus to the next enabled radio item and selects it.
- `ArrowLeft`: Moves focus to the previous enabled radio item and selects it.
- `ArrowUp`: Moves focus to the previous enabled radio item and selects it.
- `Space`: Selects the focused radio item.
