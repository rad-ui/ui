# Callout

> A message that needs attention.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/callout

```tsx
import Callout from '@radui/ui/Callout'
```

Parts: `Callout.Root`, `Callout.Icon`, `Callout.Text`. Always use the parts: `<Callout>` on its own is not a component.

## What it does

- Display important messages with visual emphasis
- Supports different colors to indicate message type (info, warning, error, etc.)
- Multiple size variants for different contexts
- Customizable appearance with variant props
- Works well with icons and other components

## Example

```tsx
"use client";
import Callout from "@radui/ui/Callout";
import { Bookmark } from "lucide-react";

export const BookmarkIcon = () => <Bookmark size={18} strokeWidth={2} />;

const CalloutExample = () => (
        <Callout.Root color="red">
            <Callout.Icon>
                <BookmarkIcon />
            </Callout.Icon>
        <Callout.Text>
            Seems like there's been an error. Please try again.
        </Callout.Text>
    </Callout.Root>
)

export default CalloutExample;
```

## API

### Callout.Root

The root component for the Callout. Storybook uses it for neutral, colored, and destructive alert states. Takes every HTML attribute. Supports `asChild`.

- `color`: `string`. The color of the CalloutRoot.
- `variant`: `string`. The variant of the CalloutRoot.
- `intent`: `string`. Semantic intent for alert states such as destructive warnings.
- `size`: `string`. The size of the CalloutRoot.

Data attributes: `data-color`, `data-intent`, `data-size`, `data-variant`.

### Callout.Icon

The icon component for the Callout. This component is used to display the icon content of the Callout. Takes every HTML attribute. Supports `asChild`.

### Callout.Text

The text component for the Callout. This component is used to display the text content of the Callout. Takes every HTML attribute. Supports `asChild`.
