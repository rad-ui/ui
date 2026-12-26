# Button

> Triggers an action or submits a form.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/button

```tsx
import Button from '@radui/ui/Button'
```

## What it does

- Multiple style variants: solid, soft, outline, ghost
- Different size options for various contexts
- Customizable with different color themes
- Support for icons and text content
- Follows accessibility best practices
- Can be used as buttons, links, or form submitters

## Example

```tsx
"use client"

import Button from "@radui/ui/Button"

const ButtonExample = () => (
    <Button color="green" onClick={() => console.log("Saved")}>Save changes</Button>
)

export default ButtonExample
```

## API

### Button

An interactive component used to trigger an action or event, such as submitting a form, opening a dialog, or performing a delete operation. Takes every `button` attribute. Supports `asChild`.

- `variant`: `string`. Style variant of the button (solid, soft, outline, ghost).
- `size`: `string`. Size variant of the button (small, medium, large).
- `color`: `string`. Color theme of the button.
- `focusableWhenDisabled`: `boolean`. Keep a disabled button in the tab order. It still won't activate, but keyboard and screen reader users can reach it, for example to read a tooltip explaining why it's disabled, or so focus isn't lost when a button disables itself while a request is pending. Default: `false`.
- `highContrast`: `boolean`. A solid button filled with the text colour and labelled in the background colour, so it reads as the one main action without an accent hue (light on dark, dark on light). Applies to the default and `solid` variants. Sets `data-high-contrast`. Default: `false`.
- `label`: `string`. Sets aria-label, for buttons whose content doesn't name them (icon-only buttons).
- `description`: `string`. Sets aria-description, extra context read after the button's name.
- `required`: `boolean`.

Data attributes: `data-color`, `data-disabled`, `data-high-contrast`, `data-size`, `data-variant`.

## Keyboard

- `Tab`: Moves focus to the next focusable element in document focus order.
- `Space`: Activates the focused button.
- `Enter`: Activates the focused button.
