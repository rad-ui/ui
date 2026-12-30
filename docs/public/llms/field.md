# Field

> Wires a label, help text and an error to any control.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/field

```tsx
import Field from '@radui/ui/Field'
```

Parts: `Field.Root`, `Field.Label`, `Field.Control`, `Field.Description`, `Field.Error`, `Field.Validity`, `Field.Item`. `<Field>` is the same as `<Field.Root>`.

## What it does

- Links the label, help text and error to the control without hand-written ids
- Sets aria-invalid and announces the error only while the field is invalid
- Works with TextField, TextArea, native inputs or your own control through asChild
- Checkbox, Switch, Select and NumberField join the field directly, without Field.Control
- Validates with the browser's own checks plus your validate function, showing results on submit, blur or change
- Field.Error match gives each problem its own message, such as valueMissing or typeMismatch
- Exposes data-invalid, data-disabled, data-required, data-focused, data-touched and data-dirty on every part

## Anatomy

```tsx
import Field from "@radui/ui/Field"

export default () => {
    return (
        <Field.Root>
            <Field.Label />
            <Field.Control />
            <Field.Description />
            <Field.Error />
        </Field.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import Field from "@radui/ui/Field"
import TextField from "@radui/ui/TextField"
import Button from "@radui/ui/Button"

// The server says which field failed; only that field turns invalid and shows its error.
export default function FieldExample() {
    const [error, setError] = useState<{ field: string; message: string } | null>(null)

    return (
        <form
            className="flex w-full max-w-[360px] flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault()
                const email = String(new FormData(event.currentTarget).get("email") ?? "")
                setError(email.endsWith("@example.com")
                    ? { field: "email", message: "That email already has an account." }
                    : null)
            }}
        >
            <Field.Root name="email" required invalid={error?.field === "email"}>
                <Field.Label>Email</Field.Label>
                <Field.Control asChild>
                    <TextField type="email" placeholder="ada@example.com" />
                </Field.Control>
                <Field.Description>We only use it to sign you in.</Field.Description>
                <Field.Error>{error?.message}</Field.Error>
            </Field.Root>
            <Button type="submit">Create account</Button>
        </form>
    )
}
```

## API

### Field.Root

Holds the field's state and links its parts. Renders a div. Takes every HTML attribute. Supports `asChild`.

- `invalid`: `boolean`. Forces the field invalid, for example after a server error: the control gets aria-invalid and Field.Error renders. Validation can also mark it invalid. Default: `false`.
- `validate`: `(value: unknown) => FieldValidateResult | Promise<FieldValidateResult>`. Custom validation, run after the browser's own checks (required, type, pattern, min/max...) pass. Return an error message, several, or null, or a promise of one for async checks such as "is this username taken".
- `validationDebounceTime`: `number`. With `validationMode="onChange"`, wait this many ms after the last change before validating, so async checks don't run on every keystroke. Default: `0`.
- `validationMode`: `'onBlur' | 'onChange' | 'onSubmit'`. When validation results are shown. `onSubmit` (default) waits for a form submit attempt, `onBlur` shows them when the control loses focus, and `onChange` on every change. Once shown, they update as the user types. Inside a Form, defaults to the Form's `validationMode`. Default: `'onSubmit'`.
- `disabled`: `boolean`. Disables the control and marks every part with data-disabled. Default: `false`.
- `required`: `boolean`. Marks the control required. Default: `false`.
- `name`: `string`. Form field name, passed to the control.
- `touched`: `boolean`. Controlled touched state (the control has been focused and left).
- `dirty`: `boolean`. Controlled dirty state (the value differs from the initial one).
- `actionsRef`: `Ref<FieldActions>`. Ref with `validate()`, which checks the field now and shows the result. Returns whether it's valid.

Data attributes: `data-dirty`, `data-disabled`, `data-filled`, `data-focused`, `data-invalid`, `data-required`, `data-slot` (`field-root`), `data-touched`, `data-valid`, `data-validating`.

### Field.Label

Names the control. Its htmlFor points at the control automatically. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`field-label`).

### Field.Control

The form control. Renders an input; use asChild to wire up TextField, TextArea or your own control. Takes every HTML attribute. Supports `asChild`.

- `onValueChange`: `(value: string, event: ChangeEvent<HTMLInputElement>) => void`. Called with the control's new value as the user edits it.

Data attributes: `data-slot` (`field-control`).

### Field.Description

Help text, added to the control's accessible description. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`field-description`).

### Field.Error

The error message. Renders only while the field is invalid, is announced when it appears and is added to the control's accessible description after any help text. Without children it shows the validation message. Takes every HTML attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the error rendered while the field is valid (for exit animations or reserved space). Default: `false`.
- `match`: `boolean | 'badInput' | 'customError' | 'patternMismatch' | 'rangeOverflow' | 'rangeUnderflow' | 'stepMismatch' | 'tooLong' | 'tooShort' | 'typeMismatch' | 'valueMissing'`. Show this error only for one validity problem, such as `valueMissing` or `typeMismatch`, so each can have its own message. `true` always shows it. Without it, the error shows whenever the field is invalid.

Data attributes: `data-slot` (`field-error`).

### Field.Validity

Renders custom UI from the field's validity, such as a password checklist. Its child is a function.

- `children` (required): `(validity: FieldValidityRenderProps) => ReactNode`. Receives { state, errors, value, invalid, shown }: the ValidityState snapshot, the messages, the checked value, whether the field is invalid and whether results are shown yet.

### Field.Item

Wraps one item of a RadioGroup or CheckboxGroup inside Field.Root, with its own Field.Label and Field.Description that label and describe that item's control. Takes every HTML attribute. Supports `asChild`.

- `disabled`: `boolean`. Disables this item's control. A disabled Field.Root disables every item whatever this says. Default: `false`.

Data attributes: `data-disabled`, `data-slot` (`field-item`).

## Keyboard

- `Tab`: Moves focus to the control. Field adds no key handling of its own; the control keeps its native behavior.

## Types

```ts
type FieldValidateResult = string | string[] | null | undefined;

type FieldActions = {
    /** Checks the field and shows its errors. Returns whether it's valid (async checks report later). */
    validate: () => boolean;
};
```
