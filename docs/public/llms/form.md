# Form

> Validates its fields before submitting and focuses the first error.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/form

```tsx
import Form from '@radui/ui/Form'
```

## What it does

- Validates every Field on submit and focuses the first invalid one
- Uses the browser's constraint validation (required, type, pattern, min, max) plus each Field's validate function
- Maps server errors to fields by name and clears each one as the user edits it
- onFormSubmit receives the values as an object, with repeated names collected into arrays

## Anatomy

```tsx
import Form from "@radui/ui/Form"
import Field from "@radui/ui/Field"

export default () => {
    return (
        <Form>
            <Field.Root>
                <Field.Label />
                <Field.Control />
                <Field.Error />
            </Field.Root>
        </Form>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import Form from "@radui/ui/Form"
import Field from "@radui/ui/Field"
import TextField from "@radui/ui/TextField"
import Button from "@radui/ui/Button"

// Submitting checks every field; an email starting with "taken" comes back as a server error.
export default function FormExample() {
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [status, setStatus] = useState("")

    return (
        <Form
            className="flex w-full max-w-[360px] flex-col gap-4"
            errors={errors}
            onFormSubmit={(values) => {
                if (String(values.email).startsWith("taken")) {
                    setErrors({ email: "That email already has an account." })
                    setStatus("")
                    return
                }
                setStatus(`Welcome, ${values.name}!`)
            }}
        >
            <Field.Root name="name" required>
                <Field.Label>Name</Field.Label>
                <Field.Control asChild>
                    <TextField />
                </Field.Control>
                <Field.Error match="valueMissing">Enter your name.</Field.Error>
            </Field.Root>
            <Field.Root name="email" required>
                <Field.Label>Email</Field.Label>
                <Field.Control asChild>
                    <TextField type="email" placeholder="ada@example.com" />
                </Field.Control>
                <Field.Error />
            </Field.Root>
            <Button type="submit">Sign up</Button>
            <p role="status">{status}</p>
        </Form>
    )
}
```

## API

### Form

Renders a <form> with browser validation bubbles off. On submit it validates every Field inside; with invalid fields it shows their errors and focuses the first, otherwise it calls onSubmit and onFormSubmit. Takes every HTML attribute. Supports `asChild`.

- `errors`: `FormErrors`. Errors keyed by field `name`, typically from the server. Each shows on its Field and clears when the user edits that field.
- `onClearErrors`: `(errors: FormErrors) => void`. Called when the user edits a field that has an error from `errors`.
- `onFormSubmit`: `(values: FormValues, event: FormEvent<HTMLFormElement>) => void`. Called with the form's values once every field is valid. Providing it prevents the browser's default submission.
- `validationMode`: `'onBlur' | 'onChange' | 'onSubmit'`. Default `validationMode` for every Field inside. Defaults to `onSubmit`. Default: `'onSubmit'`.
- `actionsRef`: `Ref<FormActions>`. Ref with `validate(name?)`: checks every Field (or the one with that name) and shows the results.

Data attributes: `data-slot` (`form`).

## Keyboard

- `Enter`: Submits the form from a text control, which validates every field first.

## Types

```ts
type FormErrors = Record<string, string | string[] | undefined>;

type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>;

type FormActions = {
    /** Checks every Field, or only those named `name`, and shows their errors. Returns whether they're valid. */
    validate: (name?: string) => boolean;
};
```
