# RadioCards

> Single-select where each option is a card.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/radio-cards

```tsx
import RadioCards from '@radui/ui/RadioCards'
```

Parts: `RadioCards.Root`, `RadioCards.Item`. Always use the parts: `<RadioCards>` on its own is not a component.

## What it does

- Single-select where each option is a card with its own layout
- Arrow keys move the selection; the selected card is the group's one tab stop
- A hidden input submits the selected value under name and resets with the form
- Controlled with value and onValueChange, or uncontrolled with defaultValue

## Anatomy

```tsx
import RadioCards from "@radui/ui/RadioCards"

export default () => {
    return (
        <RadioCards.Root name="group">
            <RadioCards.Item value="option">Option</RadioCards.Item>
        </RadioCards.Root>
    )
}
```

## Example

```tsx
"use client"

import RadioCards from "@radui/ui/RadioCards"

const options = [
    { id: 'plus', value: 'plus', title: 'Plus', description: 'For individuals and small teams.' },
    { id: 'pro', value: 'pro', title: 'Pro', description: 'For growing businesses.' },
    { id: 'enterprise', value: 'enterprise', title: 'Enterprise', description: 'For large teams and enterprises.' }
]

const RadioCardsExample = () => {
    return (
        <RadioCards.Root defaultValue="plus" aria-label="Plan">
            {options.map((option) => (
                <RadioCards.Item key={option.id} value={option.value}>
                    <div className="font-semibold text-sm">{option.title}</div>
                    <div className="text-xs text-gray-500">{option.description}</div>
                </RadioCards.Item>
            ))}
        </RadioCards.Root>
    )
}

export default RadioCardsExample
```

## API

### RadioCards.Root

The root RadioCards component. Takes every HTML attribute. Supports `asChild`.

- `defaultValue`: `string | (readonly string[] & string)`. Initial selected value (uncontrolled).
- `dir`: `'ltr' | 'rtl'`.
- `color`: `string`.
- `value`: `string`. Controlled selected value.
- `onValueChange`: `(value: string) => void`. Callback when selection changes.
- `disabled`: `boolean`.
- `readOnly`: `boolean`.
- `required`: `boolean`.
- `name`: `string`. The name attribute for the radio group.
- `orientation`: `'horizontal' | 'vertical' | 'both'`.
- `loop`: `boolean`.
- `form`: `string`.
- `inputRef`: `Ref<HTMLInputElement>`.
- `variant`: `string`.
- `size`: `string`.

Data attributes: `data-color`, `data-disabled`, `data-readonly`, `data-size`, `data-variant`.

### RadioCards.Item

Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `value` (required): `string`.
- `description`: `string`.
- `required`: `boolean`.

Data attributes: `data-checked`, `data-disabled`, `data-state` (`checked`, `unchecked`), `data-unchecked`.

## Keyboard

- `Tab`: Moves focus into or out of the radio card group.
- `ArrowRight`: Moves focus to the next enabled radio card and selects it.
- `ArrowDown`: Moves focus to the next enabled radio card and selects it.
- `ArrowLeft`: Moves focus to the previous enabled radio card and selects it.
- `ArrowUp`: Moves focus to the previous enabled radio card and selects it.
- `Space`: Selects the focused radio card.
