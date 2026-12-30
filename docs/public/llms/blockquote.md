# BlockQuote

> A quoted passage set apart from the text around it.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/blockquote

```tsx
import BlockQuote from '@radui/ui/BlockQuote'
```

## What it does

- Multiple size options: small, medium, large, x-large
- Customizable with different color themes
- Clean and simple styling for emphasized quotes
- Follows typography best practices
- Perfect for testimonials and citations

## Example

```tsx
import BlockQuote from "@radui/ui/BlockQuote"

const BlockQuoteExample = () => (
    <div className="text-gray-950">
        <BlockQuote color="green">
            "Behind every great man is a woman rolling her eyes." — Jim Carrey
        </BlockQuote>
    </div>
)

export default BlockQuoteExample;
```

## API

### BlockQuote

A component used to highlight and distinguish quoted content from the surrounding text, often used for testimonials, citations, or emphasis. Takes every `quote` attribute.

- `color`: `string`. Color theme of the blockquote.
- `variant`: `string`. Style variant of the blockquote.
- `size`: `string`. Size variant of the blockquote (small, medium, large, x-large).

Data attributes: `data-color`, `data-size`, `data-variant`.
