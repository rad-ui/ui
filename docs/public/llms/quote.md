# Quote

> An inline quotation with its own quotation marks.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/quote

```tsx
import Quote from '@radui/ui/Quote'
```

## What it does

- Renders the q element, so the browser adds the quotation marks for the language
- truncate clips long quotes to one line with an ellipsis

## Anatomy

```tsx
import Quote from "@radui/ui/Quote"

export default () => {
    return <Quote>Your quote here.</Quote>
}
```

## Example

```tsx
"use client"

import Quote from "@radui/ui/Quote"

const QuoteExample = () => {
    return (
        <div className="flex flex-col gap-4">
            <Quote>To be or not to be, that is the question.</Quote>
            <Quote>The only way to do great work is to love what you do.</Quote>
        </div>
    )
}

export default QuoteExample
```

## API

### Quote

An inline quotation rendered as a native q element. Takes every `quote` attribute.

- `truncate`: `boolean`. Truncates overflowing text with an ellipsis. Sets data-truncate on the element. Default: `false`.

Data attributes: `data-truncate`.
