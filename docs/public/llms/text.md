# Text

> Body copy with control over the element it renders.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/text

```tsx
import Text from '@radui/ui/Text'
```

## What it does

- Renders as different HTML elements (p, span, div, label)
- Customizable with className and style props
- Preserves accessibility with proper semantic elements
- Lightweight and simple to use

## Example

```tsx
import Text from "@radui/ui/Text"

// `as` picks the element; without it Text renders a p.
const TextExample = () => (
    <div>
        <Text>We only email you about your account.</Text>
        <Text as="span">Last updated yesterday</Text>
    </div>
)

export default TextExample
```

## API

### Text

A component for displaying text content with customizable styling. Takes every `p` attribute.

- `as`: `string`. The HTML element to render the text as. Default: `p`.
