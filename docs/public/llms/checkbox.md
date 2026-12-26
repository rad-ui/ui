# Checkbox

> A single on, off or mixed choice.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/checkbox

```tsx
import Checkbox from '@radui/ui/Checkbox'
```

Parts: `Checkbox.Root`, `Checkbox.Indicator`. Always use the parts: `<Checkbox>` on its own is not a component.

## What it does

- Checked, unchecked and indeterminate states, controlled or uncontrolled
- Renders a hidden native checkbox: submits under name, honours required, resets with the form
- uncheckedValue submits a value while unchecked; form targets a form elsewhere on the page
- Space toggles it; the state is announced through aria-checked
- Works inside Field.Root without extra wiring

## Anatomy

```tsx
import Checkbox from "@radui/ui/Checkbox"

export default () => {
    return (
        <Checkbox.Root>
            <Checkbox.Indicator />
        </Checkbox.Root>
    )
}
```

## Example

```tsx
"use client"

import Checkbox from "@radui/ui/Checkbox"

const CheckboxExample = () => {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <Checkbox.Root id="terms">
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <label htmlFor="terms">Accept terms and conditions</label>
            </div>
            <div className="flex items-center gap-2">
                <Checkbox.Root id="newsletter">
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <label htmlFor="newsletter">Subscribe to newsletter</label>
            </div>
            <div className="flex items-center gap-2">
                <Checkbox.Root id="disabled" disabled>
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <label htmlFor="disabled">Disabled option</label>
            </div>
        </div>
    )
}

export default CheckboxExample
```

## API

### Checkbox.Root

The root checkbox element. Takes every `button` attribute. Supports `asChild`.

- `color`: `string`. Accent color applied to the checkbox.
- `variant`: `string`. Style variant.
- `size`: `string`. Size variant.
- `form`: `string`. id of a form elsewhere in the page.
- `label`: `string`.
- `defaultChecked`: `boolean | 'indeterminate' | null`. Initial checked state (uncontrolled). Default: `false`.
- `id`: `string`.
- `name`: `string`.
- `value`: `string`.
- `description`: `string`.
- `required`: `boolean`. Marks the checkbox as required in a form. Default: `false`.
- `readOnly`: `boolean`. Show the state without letting the user change it; stays focusable and in the form, with aria-readonly. Default: `false`.
- `inputRef`: `Ref<HTMLInputElement>`. Ref to the hidden checkbox input.
- `checked`: `boolean | 'indeterminate' | null`. Controlled checked state. Default: `false`.
- `onCheckedChange`: `(value: boolean | 'indeterminate' | null) => void`. Callback when checked state changes.
- `indeterminate`: `boolean`. Show the mixed state regardless of checked. Default: `false`.
- `uncheckedValue`: `string`. Value submitted under name while unchecked.

Data attributes: `data-checked`, `data-color`, `data-disabled`, `data-indeterminate`, `data-readonly`, `data-size`, `data-slot` (`checkbox-root`), `data-state` (`checked`, `indeterminate`, `unchecked`), `data-unchecked`, `data-variant`.

### Checkbox.Indicator

Renders the checkmark icon when the checkbox is checked. Takes every `span` attribute.

- `forceMount`: `boolean`. Keep it rendered while unchecked (with data-state="unchecked"), for exit animations or reserved space. Default: `false`.

Data attributes: `data-checked`, `data-disabled`, `data-indeterminate`, `data-slot` (`checkbox-indicator`), `data-state` (`checked`, `indeterminate`, `unchecked`), `data-unchecked`.

## Keyboard

- `Tab`: Moves focus to the checkbox.
- `Space`: Toggles between checked and unchecked states.
