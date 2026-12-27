# Code

> An inline code snippet.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/code

```tsx
import Code from '@radui/ui/Code'
```

## What it does

- Renders as semantic <code> HTML element
- Pre-styled for code snippets with proper font and background
- Supports custom colors and variants
- Helps maintain consistent code styling across your UI

## Example

```tsx
import Code from "@radui/ui/Code"

const CodeExample = () => (
    <div>
        <Code>console.log('This is some code')</Code>
    </div>
)

export default CodeExample
```

## API

### Code

A component for displaying inline code snippets using the semantic <code> HTML element. Takes every HTML attribute.

- `color`: `string`. Accent color for the code element.
- `variant`: `string`. Style variant of the code element.
- `size`: `string`. Size variant of the code element.

Data attributes: `data-color`, `data-size`, `data-variant`.
