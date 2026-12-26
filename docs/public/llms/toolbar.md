# Toolbar

> A row of controls that is one tab stop.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/toolbar

```tsx
import Toolbar from '@radui/ui/Toolbar'
```

Parts: `Toolbar.Root`, `Toolbar.Button`, `Toolbar.Separator`, `Toolbar.Link`, `Toolbar.ToggleGroup`, `Toolbar.ToggleItem`, `Toolbar.Input`, `Toolbar.Group`. Always use the parts: `<Toolbar>` on its own is not a component.

## What it does

- The whole toolbar is a single tab stop, with arrow keys moving between items
- Single or multiple selection toggle groups
- Separator orientation inferred from the toolbar's orientation
- Horizontal and vertical orientations

## Anatomy

```tsx
import Toolbar from "@radui/ui/Toolbar";

export default () => {
    return (
        <Toolbar.Root aria-label="Formatting options">
            <Toolbar.ToggleGroup type="multiple" defaultValue={["bold"]}>
                <Toolbar.ToggleItem value="bold" aria-label="Bold">B</Toolbar.ToggleItem>
                <Toolbar.ToggleItem value="italic" aria-label="Italic">I</Toolbar.ToggleItem>
            </Toolbar.ToggleGroup>
            <Toolbar.Separator />
            <Toolbar.Link href="#">Link</Toolbar.Link>
        </Toolbar.Root>
    )
}
```

## Example

```tsx
"use client";

import React, { useState } from "react";
import Toolbar from "@radui/ui/Toolbar";
import { Bold, Italic, Underline } from "lucide-react";

const ToolbarExample = () => {
    const [textStyles, setTextStyles] = useState(["bold"])

    return (
        <Toolbar.Root aria-label="Formatting options">
            <Toolbar.ToggleGroup type="multiple" value={textStyles} onValueChange={setTextStyles}>
                <Toolbar.ToggleItem value="bold" aria-label="Bold">
                    <Bold size={16} />
                </Toolbar.ToggleItem>
                <Toolbar.ToggleItem value="italic" aria-label="Italic">
                    <Italic size={16} />
                </Toolbar.ToggleItem>
                <Toolbar.ToggleItem value="underline" aria-label="Underline">
                    <Underline size={16} />
                </Toolbar.ToggleItem>
            </Toolbar.ToggleGroup>
        </Toolbar.Root>
    )
}

export default ToolbarExample
```

## API

### Toolbar.Root

The toolbar container. Renders a toolbar role and manages roving focus across its items. Takes every `div` attribute. Supports `asChild`.

- `dir`: `'ltr' | 'rtl'`. Reading direction used by the roving focus group. Default: `'ltr'`.
- `orientation`: `'horizontal' | 'vertical'`. Direction the arrow keys move focus in, and the default separator orientation. Default: `'horizontal'`.
- `loop`: `boolean`. Wraps focus from the last item back to the first. Default: `false`.

Data attributes: `data-orientation`.

### Toolbar.Button

An action button inside the toolbar. Must be rendered within Toolbar.Root. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.
- `focusableWhenDisabled`: `boolean`. Keep a disabled button in the arrow-key order (it announces as disabled and ignores presses), so users can still find it. Defaults to false. Default: `false`.

Data attributes: `data-disabled`.

### Toolbar.Separator

A visual divider between toolbar groups. Defaults to the opposite orientation of the toolbar. Takes every HTML attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`. Overrides the orientation inferred from the toolbar. Default: `inferred`.
- `color`: `string`.
- `decorative`: `boolean`.

### Toolbar.Link

A link inside the toolbar. Part of the toolbar's single tab stop. Takes every `a` attribute. Supports `asChild`.

- `size`: `string`.
- `color`: `string`.

Data attributes: `data-color`, `data-disabled`, `data-size`.

### Toolbar.ToggleGroup

Groups toggle items so only one or many can be pressed at a time. Takes every `div` attribute.

- `defaultValue`: `any`. Initial pressed values when uncontrolled. Default: `[]`.
- `type`: `'single' | 'multiple'`. Whether one or many items can be pressed simultaneously. Default: `'single'`.
- `value`: `any`. Controlled list of pressed item values.
- `onValueChange`: `(value: any) => void`. Called with the next pressed values.
- `disabled`: `boolean`. Disables every toggle item in the group. Default: `false`.

### Toolbar.ToggleItem

A pressable item inside a ToggleGroup. Must be rendered within Toolbar.ToggleGroup. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `disabled`: `boolean`. Disables this item. Default: `false`.
- `value` (required): `any`. The value this item contributes to the group's value when pressed.
- `description`: `string`.
- `required`: `boolean`.
- `defaultPressed`: `boolean`.
- `pressed`: `boolean`.
- `onPressedChange`: `(isPressed: boolean) => void`.

Data attributes: `data-disabled`, `data-pressed`, `data-state` (`off`, `on`).

### Toolbar.Input

A text field that's one stop in the toolbar's arrow-key navigation. ArrowLeft/ArrowRight move the caret and leave the field at its start or end. Takes every `input` attribute.

- `focusableWhenDisabled`: `boolean`. Keep a disabled input in the arrow-key order, read-only and announced as disabled. Defaults to false. Default: `false`.

Data attributes: `data-disabled`, `data-slot` (`toolbar-input`).

### Toolbar.Group

Groups related items; name it with aria-label. Arrow keys still move across the whole toolbar. Takes every `div` attribute. Supports `asChild`.

- `disabled`: `boolean`. Disables every button, link and toggle item inside the group. Default: `false`.

Data attributes: `data-disabled`, `data-orientation`, `data-slot` (`toolbar-group`).

## Keyboard

- `ArrowRight`: Moves focus to the next item in a horizontal toolbar.
- `ArrowDown`: Moves focus to the next item in a vertical toolbar.
- `Space`: Toggles the focused item.
- `Enter`: Toggles the focused item.
