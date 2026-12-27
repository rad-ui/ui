# Separator

> A horizontal or vertical divider between sections.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/separator

```tsx
import Separator from '@radui/ui/Separator'
```

## What it does

- Support for both horizontal and vertical orientation
- Customizable with different color themes
- Uses semantic separator roles by default
- Can opt into decorative presentation when the divider is visual-only
- Helps establish visual hierarchy in layouts
- Simple integration with minimal props required
- Lightweight implementation with proper spacing

## Example

```tsx
import Separator from "@radui/ui/Separator"
import Text from "@radui/ui/Text"

const SeparatorExample = () => (
    <div>
        <Text>Rad UI</Text>
        <Separator />
        <div style={{ display: "flex", alignItems: "center" }}>
            <Text>Modern</Text>
            <Separator orientation="vertical" />
            <Text>Accessible</Text>
            <Separator orientation="vertical" />
            <Text>Performant</Text>
        </div>
    </div>
)

export default SeparatorExample
```

## API

### Separator

A component that visually separates content with a horizontal or vertical line, providing visual hierarchy and improved content organization. Takes every HTML attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`. Determines whether the separator displays as a horizontal or vertical line. Default: `'horizontal'`.
- `color`: `string`. Color theme of the separator line.
- `decorative`: `boolean`. Removes the separator from assistive technology when it is only a visual divider. Default: `false`.

Data attributes: `data-color`, `data-orientation` (`horizontal`, `vertical`).

## Keyboard

- `None`: Separators are static by default and do not add component-specific keyboard shortcuts.
