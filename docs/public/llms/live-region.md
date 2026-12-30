# LiveRegion

> Announces updates to screen readers.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/live-region

```tsx
import LiveRegion from '@radui/ui/LiveRegion'
```

## What it does

- Polite and assertive announcement modes
- Visually hidden by default without removing content from the accessibility tree
- Configurable live region role and ARIA announcement metadata
- Stable data-slot and optional Theme class namespace hooks

## Example

```tsx
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Card from "@radui/ui/Card"
import Heading from "@radui/ui/Heading"
import LiveRegion from "@radui/ui/LiveRegion"
import Text from "@radui/ui/Text"

export default function LiveRegionExample() {
    const [message, setMessage] = useState("Ready to sync")

    return (
        <Card className="w-full max-w-xl bg-gray-50 text-gray-1000">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <Heading as="h3" className="mb-1 text-base">
                        Sync status
                    </Heading>
                    <Text className="text-sm text-gray-950">
                        {message}
                    </Text>
                </div>
                <Button onClick={() => setMessage("Settings synced")}>
                    Sync
                </Button>
                <LiveRegion>{message}</LiveRegion>
            </div>
        </Card>
    )
}
```

## API

### LiveRegion

Root component for announcing dynamic updates to assistive technologies. Takes every HTML attribute. Supports `asChild`.

- `politeness`: `'polite' | 'assertive' | 'off'`. Controls how urgently assistive technology should announce updates. Default: `'polite'`.
- `role`: `'status' | 'alert' | 'log'`. Landmark role for the live region. `status` is appropriate for most non-blocking updates; use `alert` for urgent errors. Default: `'status'`.
- `atomic`: `boolean`. Whether assistive technology should announce the full region on updates. Default: `true`.
- `relevant`: `'text' | 'additions' | 'removals' | 'all' | 'additions text'`. Describes which changes should be announced. Default: `'additions text'`.
- `busy`: `boolean`. Marks the region as temporarily busy while related updates are pending.
- `visuallyHidden`: `boolean`. Keeps the live region in the accessibility tree while visually hiding it. Default: `true`.

Data attributes: `data-slot` (`live-region-root`).

## Keyboard

- `Tab`: The visually hidden region is not tabbable. Tab moves focus to the next tabbable element, and updating the region does not move focus to it.
