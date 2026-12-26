# VisuallyHidden

> Content for screen readers only.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/visually-hidden

```tsx
import VisuallyHidden from '@radui/ui/VisuallyHidden'
```

## What it does

- Hides content from sighted users while screen readers still read it
- Keeps the element in the accessibility tree and in the focus order
- Use it for icon-only button labels and extra context for table cells

## Example

```tsx
import Button from "@radui/ui/Button"
import Card from "@radui/ui/Card"
import Heading from "@radui/ui/Heading"
import Text from "@radui/ui/Text"
import VisuallyHidden from "@radui/ui/VisuallyHidden"

const iconStyle = {
    fontSize: "18px",
    lineHeight: 1
}

const VisuallyHiddenExample = () => {
    return (
        <Card className="w-full max-w-xl bg-gray-50 text-gray-1000">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <Heading as="h3" className="mb-1 text-base">
                        Icon-only actions
                    </Heading>
                    <Text className="text-sm text-gray-950">
                        Each control has a hidden text label for screen readers.
                    </Text>
                </div>

                <div className="flex items-center gap-2">
                    <Button>
                        <VisuallyHidden>Search documentation</VisuallyHidden>
                        <span aria-hidden="true" style={iconStyle}>⌕</span>
                    </Button>
                    <Button>
                        <VisuallyHidden>Share this page</VisuallyHidden>
                        <span aria-hidden="true" style={iconStyle}>↗</span>
                    </Button>
                    <Button>
                        <VisuallyHidden>Bookmark this page</VisuallyHidden>
                        <span aria-hidden="true" style={iconStyle}>★</span>
                    </Button>
                </div>
            </div>
        </Card>
    )
}

export default VisuallyHiddenExample
```

## API

### VisuallyHidden

Takes every HTML attribute. Supports `asChild`.
