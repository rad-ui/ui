# Badge

> A small label for status or a count.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/badge

```tsx
import Badge from '@radui/ui/Badge'
```

## What it does

- Solid, soft and outline variants in every theme colour
- Three sizes that follow the theme scale
- Renders a span, so it sits inline with text and inside buttons

## Example

```tsx
import Badge from "@radui/ui/Badge"

const BadgeExample = () => (
    <div>
        <Badge>Badge</Badge>
    </div>
)

export default BadgeExample
```

## API

### Badge

Takes every HTML attribute.

- `color`: `string`. Accent color scale, e.g. "green". Without it the badge uses the neutral gray scale. Default: `—`.
- `variant`: `'solid' | 'soft' | 'surface' | 'outline' | 'ghost'`. Visual treatment. Soft is a translucent tint with vivid text. Default: `'soft'`.
- `size`: `'small' | 'medium' | 'large' | 'x-large'`. Height, padding and font size. Default: `'medium'`.

Data attributes: `data-color`, `data-size`, `data-variant`.
