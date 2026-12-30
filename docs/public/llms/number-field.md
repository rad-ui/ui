# NumberField

> A numeric input with step buttons and a scrub area.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/number-field

```tsx
import NumberField from '@radui/ui/NumberField'
```

Parts: `NumberField.Root`, `NumberField.Input`, `NumberField.Increment`, `NumberField.Decrement`, `NumberField.ScrubArea`, `NumberField.Group`, `NumberField.ScrubAreaCursor`. Always use the parts: `<NumberField>` on its own is not a component.

## What it does

- Increment and decrement buttons; largeStep and smallStep for coarser and finer steps
- Parses and formats with Intl.NumberFormat for the given locale
- min, max and step clamp and snap the value; allowOutOfRange turns clamping off
- A scrub area changes the value by dragging; allowWheelScrub does it with the wheel
- Submits the parsed number under name; works inside Field.Root

## Anatomy

```tsx
import NumberField from "@radui/ui/NumberField"

export default () => {
    return (
        <NumberField.Root>
            <NumberField.Decrement />
            <NumberField.Input />
            <NumberField.Increment />
        </NumberField.Root>
    )
}
```

## Example

```tsx
"use client"

import NumberField from "@radui/ui/NumberField"

const NumberFieldExample = () => {
    return (
        <div className="flex flex-col gap-4">
            <NumberField.Root defaultValue={5} step={1} min={0} max={100} largeStep={5}>
                <NumberField.Decrement aria-label="Decrease quantity">−</NumberField.Decrement>
                <NumberField.Input aria-label="Quantity" />
                <NumberField.Increment aria-label="Increase quantity">+</NumberField.Increment>
            </NumberField.Root>
        </div>
    )
}

export default NumberFieldExample
```

## API

### NumberField.Root

The root NumberField component. Takes every `div` attribute.

- `name`: `string`. Form field name forwarded to the input.
- `defaultValue`: `number | ''`. Initial value (uncontrolled). Empty when omitted.
- `value`: `number | ''`. Controlled value.
- `onValueChange`: `(value: number | '') => void`. Callback when value changes. Typed values are clamped to min/max on blur or Enter.
- `step`: `number`. Amount to increment/decrement per step. Decimal steps are rounded to the step's precision. Default: `1`.
- `largeStep`: `number`. Amount used by Shift+Arrow and PageUp/PageDown. Default: `step * 10`.
- `smallStep`: `number`. Amount used by Alt/Option+Arrow for fine adjustments. Default: `step / 10`.
- `min`: `number`. Minimum allowed value.
- `max`: `number`. Maximum allowed value.
- `disabled`: `boolean`. Disables the field. Default: `false`.
- `readOnly`: `boolean`. Prevents editing and stepping while keeping the value focusable. Default: `false`.
- `required`: `boolean`. Marks the input as required for form validation. Default: `false`.
- `invalid`: `boolean`.
- `format`: `Intl.NumberFormatOptions`. Intl.NumberFormat options, such as currency or percent. The input accepts formatted typing; the value stays a number (25% is 0.25).
- `locale`: `string`. Locale for format. Default: `browser locale`.
- `allowWheelScrub`: `boolean`. While the input is focused, the mouse wheel steps the value (Shift uses largeStep, Alt uses smallStep). Default: `false`.
- `onValueCommit`: `(value: number | '') => void`. Called with the settled value, only when it changed: on blur or Enter after typing, when a held stepper button or scrub is released, and right away for keyboard steps.
- `allowOutOfRange`: `boolean`. Keep typed values outside min/max instead of clamping on blur. Default: `false`.
- `snapOnStep`: `boolean`. Stepping first lands on the nearest multiple of the step. Default: `false`.
- `form`: `string`. id of a form elsewhere in the page.
- `inputRef`: `Ref<HTMLInputElement>`. Ref to the input that submits the value.

Data attributes: `data-disabled`, `data-invalid`, `data-readonly`, `data-required`, `data-scrubbing`, `data-slot` (`number-field-root`).

### NumberField.Input

Takes every `input` attribute.

Data attributes: `data-disabled`, `data-invalid`, `data-readonly`, `data-required`, `data-slot` (`number-field-input`).

### NumberField.Increment

Takes every `button` attribute.

Data attributes: `data-disabled`, `data-slot` (`number-field-increment`).

### NumberField.Decrement

Takes every `button` attribute.

Data attributes: `data-disabled`, `data-slot` (`number-field-decrement`).

### NumberField.ScrubArea

Drag over it, often a short label, to change the value like the inputs in design tools. Moving right or up increments; Shift uses largeStep. Carries data-scrubbing while dragging. Takes every HTML attribute. Supports `asChild`.

- `direction`: `'horizontal' | 'vertical'`. Which pointer movement changes the value. Default: `'horizontal'`.
- `pixelSensitivity`: `number`. Pixels the pointer travels for each step. Default: `2`.

Data attributes: `data-direction`, `data-disabled`, `data-scrubbing`, `data-slot` (`number-field-scrub-area`).

### NumberField.Group

Wraps the input and the stepper buttons in a role="group" element with the field's state attributes (including data-scrubbing), so they can be styled as one control. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-disabled`, `data-invalid`, `data-readonly`, `data-required`, `data-scrubbing`, `data-slot` (`number-field-group`).

### NumberField.ScrubAreaCursor

Placed inside ScrubArea, draws a custom cursor while scrubbing. With it, the scrub area locks the pointer so a long drag never stops at the screen edge (not in Safari). Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-direction`, `data-scrubbing`, `data-slot` (`number-field-scrub-area-cursor`).

## Keyboard

- `Tab`: Moves focus to the number input. Increment and decrement buttons are pointer controls and stay out of the tab order.
- `ArrowUp`: Increments the current value by step when focus is on the input. Shift plus ArrowUp uses largeStep; Alt/Option plus ArrowUp uses smallStep.
- `ArrowDown`: Decrements the current value by step when focus is on the input. Shift plus ArrowDown uses largeStep; Alt/Option plus ArrowDown uses smallStep.
- `PageUp`: Increments the current value by largeStep.
- `PageDown`: Decrements the current value by largeStep.
- `Home`: Sets the value to min when min is defined.
- `End`: Sets the value to max when max is defined.
