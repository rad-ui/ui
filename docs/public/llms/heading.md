# Heading

> Titles and subtitles with the right heading level.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/heading

```tsx
import Heading from '@radui/ui/Heading'
```

## What it does

- Six different heading levels (h1-h6)
- Each heading level has appropriate styling out of the box
- Preserves semantic meaning with proper HTML tags
- Customizable with className and style props

## Example

```tsx
import Heading from "@radui/ui/Heading"

const HeadingExample = () => (
    <div>
        <Heading>Heading 1</Heading>
        <Heading as="h2">Heading 2</Heading>
        <Heading as="h3">Heading 3</Heading>
        <Heading as="h4">Heading 4</Heading>
        <Heading as="h5">Heading 5</Heading>
        <Heading as="h6">Heading 6</Heading>
    </div>
)

export default HeadingExample
```

## API

### Heading

A component for displaying headings with different levels (h1-h6) and customizable styling. Takes every `heading` attribute.

- `as`: `'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'`. HTML heading tag to render. Default: `h1`.
