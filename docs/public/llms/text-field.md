# TextField

> A single-line input with leading and trailing slots.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/text-field

```tsx
import TextField from '@radui/ui/TextField'
```

Parts: `TextField`, `TextField.Root`, `TextField.Input`, `TextField.Slot`, `TextField.Reset`. `<TextField>` is a ready-made version that renders its parts for you.

## What it does

- Composes a native input, so every native attribute and browser behaviour is available
- Leading and trailing slots that forward focus to the input when clicked
- Reset button that clears the value and returns focus, rendered only once there is a value
- Accepts a ref directly on the input

## Anatomy

```tsx
import TextField from "@radui/ui/TextField";

export default () => {
    return (
        <TextField.Root>
            <TextField.Slot side="start">
                @
            </TextField.Slot>
            <TextField.Input placeholder="Email" />
            <TextField.Reset>Clear</TextField.Reset>
        </TextField.Root>
    )
}
```

## Example

```tsx
"use client";

import TextField from "@radui/ui/TextField";

const TextFieldExample = () => {
    return (
        <TextField.Root>
            <TextField.Input placeholder="Type here..." />
        </TextField.Root>
    )
}

export default TextFieldExample
```

## API

### TextField

Takes every `input` attribute.

- `onValueChange`: `(value: string, event: ChangeEvent<HTMLInputElement>) => void`. Called with the new text whenever it changes, after `onChange`.
- `inputClassName`: `string`.
- `startSlot`: `ReactNode`.
- `endSlot`: `ReactNode`.

Data attributes: `data-slot` (`text-field-input`, `text-field-root`, `text-field-slot`).

### TextField.Root

The wrapper element that owns the input, slots and reset state. Takes every `div` attribute.

Data attributes: `data-slot` (`text-field-root`).

### TextField.Input

The native input element. Accepts every native input prop. Takes every `input` attribute.

- `onValueChange`: `(value: string, event: ChangeEvent<HTMLInputElement>) => void`. Called with the new text whenever it changes, after `onChange`.

Data attributes: `data-slot` (`text-field-input`).

### TextField.Slot

A decorative leading or trailing container. Clicking it forwards focus to the input. Takes every `div` attribute.

- `side`: `'start' | 'end'`. Which edge of the input the slot occupies.

Data attributes: `data-slot` (`text-field-slot`).

### TextField.Reset

Clears the input and returns focus to it. Renders hidden until the input has a value. Takes every `button` attribute.

Data attributes: `data-slot` (`text-field-reset`).

## Keyboard

- `Tab`: Moves focus into and out of the input.
- `Enter`: Submits the surrounding form when the input is inside one.
