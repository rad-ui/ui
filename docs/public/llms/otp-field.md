# OTPField

> One-time code slots that fill left to right and accept paste.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/otp-field

```tsx
import OTPField from '@radui/ui/OTPField'
```

Parts: `OTPField.Root`, `OTPField.Input`, `OTPField.Separator`. `<OTPField>` is the same as `<OTPField.Root>`.

## What it does

- Slots fill left to right; focusing past the first empty slot moves there
- Paste or SMS autofill spreads a full code across the slots
- Numeric, alphabetic or alphanumeric validation, and password masking
- Submits as one value through a hidden input, with optional auto-submit

## Anatomy

```tsx
import OTPField from "@radui/ui/OTPField"

export default () => {
    return (
        <OTPField.Root>
            <OTPField.Input />
            <OTPField.Input />
        </OTPField.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import OTPField from "@radui/ui/OTPField"

export default function OTPFieldExample() {
    const [code, setCode] = useState("")

    return (
        <div className="flex flex-col items-center gap-3">
            <OTPField.Root aria-label="Verification code" value={code} onValueChange={setCode} name="code">
                {Array.from({ length: 6 }, (_, index) => <OTPField.Input key={index} />)}
            </OTPField.Root>
            <p className="text-sm">{code.length === 6 ? `Code ${code} is ready` : "Enter the 6-digit code"}</p>
        </div>
    )
}
```

## API

### OTPField.Root

Holds the code and renders a group of slots plus a hidden input for forms. Takes every HTML attribute. Supports `asChild`.

- `value`: `string`. Controlled code.
- `defaultValue`: `string`. Initial code when uncontrolled.
- `onValueChange`: `(value: string) => void`. Called with the code whenever it changes.
- `length`: `number`. Number of characters. Defaults to 6. Default: `6`.
- `validationType`: `'none' | 'numeric' | 'alpha' | 'alphanumeric'`. Characters each slot accepts. Defaults to `numeric`. Default: `'numeric'`.
- `type`: `'text' | 'password'`. `password` masks the characters. Default: `'text'`.
- `autoSubmit`: `boolean`. Submits the surrounding form once every slot is filled. Default: `false`.
- `onValueComplete`: `(value: string) => void`. Called with the full code once every slot is filled.
- `name`: `string`. Form field name; the code is submitted through a hidden input.
- `disabled`: `boolean`. Disable every slot. Default: `false`.
- `readOnly`: `boolean`. Show the code without allowing edits. Default: `false`.
- `required`: `boolean`. Mark the hidden input required. Default: `false`.
- `mask`: `boolean`. Hide the characters as they're typed. Same as `type="password"`. Default: `false`.
- `normalizeValue`: `(value: string) => string`. Transforms typed or pasted text before it's checked, such as `(text) => text.toUpperCase()`.
- `onValueInvalid`: `(value: string, details: { rejected: string }) => void`. Called when typed or pasted characters are rejected by `validationType`.
- `inputMode`: `'search' | 'text' | 'none' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal'`. Keyboard to show on touch devices. Defaults to `numeric` for numeric codes, otherwise `text`. Hints at the type of data that might be entered by the user while editing the element or its contents. Default: `numeric or text`.
- `autoComplete`: `string`. `autocomplete` on the first slot. Defaults to `one-time-code`, so the code can come from SMS. Default: `'one-time-code'`.
- `form`: `string`. `id` of a `<form>` elsewhere in the page that the code submits with.

Data attributes: `data-complete`, `data-disabled`, `data-slot` (`otp-field-hidden-input`, `otp-field-root`).

### OTPField.Input

One character slot. Render one per character, in order. The first offers autocomplete="one-time-code". Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-filled`, `data-index`, `data-slot` (`otp-field-input`).

### OTPField.Separator

Takes every HTML attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`otp-field-separator`).

## Keyboard

- `ArrowLeft`: Moves to the previous slot.
- `ArrowRight`: Moves to the next filled slot.
- `Home`: Moves to the first slot.
- `End`: Moves to the last filled slot.
- `Tab`: Moves focus in and out of the slots.
