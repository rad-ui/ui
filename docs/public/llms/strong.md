# Strong

> Marks text as important with a strong element.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/strong

```tsx
import Strong from '@radui/ui/Strong'
```

## What it does

- Renders as semantic <strong> HTML element
- Applies bold styling by default
- Maintains proper importance semantics for accessibility
- Customizable with className and style props
- Simple integration with text content

## Example

```tsx
import Strong from "@radui/ui/Strong"

const StrongExample = () => (
    <div className="text-gray-1000">
        <p>This is a <Strong>very important</Strong> message.</p>
    </div>
)

export default StrongExample
```

## API

### Strong

A component for semantically marking text as important by rendering it as a <strong> element with bold styling. Takes every HTML attribute.
