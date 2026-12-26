# Kbd

> A keyboard key or shortcut.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/kbd

```tsx
import Kbd from '@radui/ui/Kbd'
```

## What it does

- Visual representation of keyboard keys and shortcuts
- Pre-styled with appropriate borders and shadows
- Customizable with size variants
- Maintains semantic meaning with proper <kbd> HTML element
- Ideal for documenting keyboard interactions and shortcuts

## Example

```tsx
import Kbd from "@radui/ui/Kbd"

const KbdExample = () => (
    <p>Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search.</p>
)

export default KbdExample
```

## API

### Kbd

A component that visually represents keyboard buttons or key combinations, often used in documentation to indicate keyboard shortcuts or commands. Takes every HTML attribute.

- `size`: `string`. Size variant of the keyboard key.

Data attributes: `data-size`.
