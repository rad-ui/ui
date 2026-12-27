# Switch

> An on/off toggle that submits like a checkbox.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/switch

```tsx
import Switch from '@radui/ui/Switch'
```

Parts: `Switch.Root`, `Switch.Thumb`. Always use the parts: `<Switch>` on its own is not a component.

## What it does

- On/off state through aria-checked, controlled or uncontrolled
- Renders a hidden native checkbox: submits under name, honours required, resets with the form
- uncheckedValue submits a value while off; form targets a form elsewhere on the page
- Space and Enter toggle it; readOnly keeps it focusable but fixed
- Works inside Field.Root without extra wiring

## Example

```tsx
"use client";

import Switch from "@radui/ui/Switch";

export default function SwitchExample() {
    return <Switch.Root aria-label="Airplane mode">
        <Switch.Thumb />
    </Switch.Root>;
}
```

## API

### Switch.Root

Root component for the Switch component. Takes every `button` attribute. Supports `asChild`.

- `form`: `string`. id of a form elsewhere in the page.
- `defaultChecked`: `boolean`. Initial checked state for uncontrolled usage. Default: `false`.
- `color`: `string`. Accent color token for the switch.
- `disabled`: `boolean`. Disables the switch. Default: `false`.
- `name`: `string`. Form field name.
- `value`: `string`. Form field value.
- `required`: `boolean`. Marks the switch as required in forms. Default: `false`.
- `variant`: `string`. Visual variant token for the switch.
- `size`: `string`. Visual size token for the switch.
- `checked`: `boolean`. Controlled checked state.
- `onCheckedChange`: `(checked: boolean) => void`. Called when the checked state changes.
- `readOnly`: `boolean`. Show the state without letting the user change it; stays focusable and in the form, with aria-readonly. Default: `false`.
- `uncheckedValue`: `string`. Value submitted under name while off.
- `inputRef`: `Ref<HTMLInputElement>`. Ref to the hidden checkbox input.

Data attributes: `data-checked`, `data-color`, `data-disabled`, `data-readonly`, `data-size`, `data-slot` (`switch-root`), `data-state` (`checked`, `unchecked`), `data-unchecked`, `data-variant`.

### Switch.Thumb

Thumb component for the Switch component. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-checked`, `data-disabled`, `data-slot` (`switch-thumb`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

## Keyboard

- `Tab`: Moves focus to the switch.
- `Space`: Toggles the checked state.
- `Enter`: Toggles the checked state.
