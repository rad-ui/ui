# CheckboxCards

> Multi-select where each option is a card.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/checkbox-cards

```tsx
import CheckboxCards from '@radui/ui/CheckboxCards'
```

Parts: `CheckboxCards.Root`, `CheckboxCards.Content`, `CheckboxCards.Item`, `CheckboxCards.Indicator`. Always use the parts: `<CheckboxCards>` on its own is not a component.

## What it does

- Multi-select where each option is a card you can lay out freely
- Arrow keys move between cards; Space toggles the focused one
- Each card is a native checkbox for forms, with a shared name
- Controlled with value and onValueChange, or uncontrolled with defaultValue

## Anatomy

```tsx
import CheckboxCards from "@radui/ui/CheckboxCards"

export default () => {
    return (
        <CheckboxCards.Root>
            <CheckboxCards.Item value="option">
                <CheckboxCards.Content>
                    <CheckboxCards.Indicator />
                </CheckboxCards.Content>
            </CheckboxCards.Item>
        </CheckboxCards.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import CheckboxCards from "@radui/ui/CheckboxCards"

const options = [
    { id: 'notifications', value: 'notifications', title: 'Enable notifications', description: 'You can enable or disable notifications at any time.' },
    { id: 'marketing', value: 'marketing', title: 'Marketing emails', description: 'Receive occasional product news and feature updates.' },
    { id: 'security', value: 'security', title: 'Security alerts', description: 'Get notified about important account activity.' }
]

const CheckboxCardsExample = () => {
    const [checked, setChecked] = useState(['notifications', 'security'])

    return (
        <CheckboxCards.Root
            name="preferences"
            value={checked}
            onValueChange={setChecked}
        >
            {options.map((option) => (
                <CheckboxCards.Item key={option.id} value={option.value}>
                    <CheckboxCards.Content>
                        <CheckboxCards.Indicator />
                    </CheckboxCards.Content>
                    <div>
                        <div className="font-semibold text-sm">{option.title}</div>
                        <div className="text-xs text-gray-950">{option.description}</div>
                    </div>
                </CheckboxCards.Item>
            ))}
        </CheckboxCards.Root>
    )
}

export default CheckboxCardsExample
```

## API

### CheckboxCards.Root

The root CheckboxCards component. Takes every `div` attribute.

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
- `allValues`: `string[]`.

Data attributes: `data-color`, `data-disabled`, `data-size`, `data-variant`.

### CheckboxCards.Content

Takes every `span` attribute.

- `forceMount`: `boolean`.

Data attributes: `data-checked`, `data-indeterminate`, `data-state` (`checked`, `indeterminate`, `unchecked`), `data-unchecked`.

### CheckboxCards.Item

Takes every `button` attribute.

- `value` (required): `string | (string & readonly string[])`.
- `disabled`: `boolean`.
- `required`: `boolean`.
- `checked`: `boolean`.
- `onCheckedChange`: `(checked: boolean) => void`.
- `parent`: `boolean`.

Data attributes: `data-checked`, `data-indeterminate`, `data-parent`, `data-state` (`checked`, `indeterminate`, `unchecked`), `data-unchecked`.

### CheckboxCards.Indicator

Takes every HTML attribute.

## Keyboard

- `Tab`: Moves focus into or out of the checkbox card group.
- `ArrowRight`: Moves focus to the next enabled card when the group orientation allows horizontal navigation.
- `ArrowDown`: Moves focus to the next enabled card when the group orientation allows vertical navigation.
- `ArrowLeft`: Moves focus to the previous enabled card when the group orientation allows horizontal navigation.
- `ArrowUp`: Moves focus to the previous enabled card when the group orientation allows vertical navigation.
- `Home`: Moves focus to the first enabled card.
- `End`: Moves focus to the last enabled card.
- `Space`: Toggles the focused card between checked and unchecked states.
