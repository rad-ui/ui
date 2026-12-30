# Fieldset

> Groups related controls under one legend.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/fieldset

```tsx
import Fieldset from '@radui/ui/Fieldset'
```

Parts: `Fieldset.Root`, `Fieldset.Legend`, `Fieldset.Description`, `Fieldset.Message`. `<Fieldset>` is the same as `<Fieldset.Root>`.

## What it does

- Uses native fieldset and legend elements for grouped form controls
- Propagates disabled state through the browser's form semantics
- Provides description and validation message slots
- Exposes stable data-slot, data-disabled, and data-invalid hooks

## Anatomy

```tsx
import Fieldset from "@radui/ui/Fieldset"

export default () => {
    return (
        <Fieldset.Root>
            <Fieldset.Legend />
            <Fieldset.Description />
            <Fieldset.Message />
        </Fieldset.Root>
    )
}
```

## Example

```tsx
"use client"

import Fieldset from "@radui/ui/Fieldset"

export default function FieldsetExample() {
    return (
        <Fieldset.Root className="flex w-full max-w-[360px] flex-col gap-3" invalid>
            <Fieldset.Legend>Delivery window</Fieldset.Legend>
            <Fieldset.Description id="delivery-description">
                Select when someone will be available to receive the package.
            </Fieldset.Description>
            <label className="flex items-center gap-2">
                <input type="radio" name="delivery-window" value="morning" aria-describedby="delivery-description" />
                Morning
            </label>
            <label className="flex items-center gap-2">
                <input type="radio" name="delivery-window" value="afternoon" aria-describedby="delivery-description" />
                Afternoon
            </label>
            <Fieldset.Message invalid>Select one delivery window.</Fieldset.Message>
        </Fieldset.Root>
    )
}
```

## API

### Fieldset.Root

The native fieldset element used to group related form controls. Takes every HTML attribute.

- `color`: `string`. Adds a data-color styling hook.
- `size`: `string`. Adds a data-size styling hook.
- `variant`: `string`. Adds a data-variant styling hook.
- `invalid`: `boolean`. Marks the group as invalid and adds data-invalid plus aria-invalid. Default: `false`.

Data attributes: `data-color`, `data-disabled`, `data-invalid`, `data-size`, `data-slot` (`fieldset-root`), `data-variant`.

### Fieldset.Legend

The native legend element that labels the fieldset. Takes every HTML attribute.

Data attributes: `data-slot` (`fieldset-legend`).

### Fieldset.Description

Optional descriptive text for the grouped controls. Takes every `p` attribute.

Data attributes: `data-slot` (`fieldset-description`).

### Fieldset.Message

Optional helper or validation message for the grouped controls. Takes every `p` attribute.

- `invalid`: `boolean`. Adds data-invalid and defaults the message role to alert. Default: `false`.

Data attributes: `data-invalid`, `data-slot` (`fieldset-message`).

## Keyboard

- `Tab`: Moves focus through enabled form controls inside the fieldset.
