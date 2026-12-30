# Theme

> Sets appearance, accent, radius and scale for everything inside.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/theme

```tsx
import Theme from '@radui/ui/Theme'
```

## What it does

- appearance sets light or dark for everything inside; nested Themes can differ
- accentColor picks the ramp that --rad-ui-color-accent-* resolves to
- radius and scaling adjust control radii and density through tokens
- classNamespace turns on generated class names such as rad-ui-button for the default stylesheet
- Exposes its settings as data attributes on its container for your own CSS

## Known issues in 1.3.0

- A nested `Theme` does not inherit `classNamespace`. Pass `classNamespace="rad-ui"` again, or everything inside it is unstyled.

## Anatomy

```tsx
import Theme from "@radui/ui/Theme"

export default () => {
    return (
        <Theme appearance="light" accentColor="blue">
            {/* All Rad UI components here inherit the theme */}
        </Theme>
    )
}
```

## Example

```tsx
"use client"

import Theme from "@radui/ui/Theme"
import Button from "@radui/ui/Button"
import Badge from "@radui/ui/Badge"

const ThemeExample = () => {
    return (
        <div className="flex flex-col gap-6">
            <Theme classNamespace="rad-ui" appearance="light" accentColor="blue">
                <div className="flex items-center gap-3 p-4 rounded-lg border">
                    <Badge color="blue">Light / Blue</Badge>
                    <Button color="blue">Button</Button>
                </div>
            </Theme>
            <Theme classNamespace="rad-ui" appearance="light" accentColor="green">
                <div className="flex items-center gap-3 p-4 rounded-lg border">
                    <Badge color="green">Light / Green</Badge>
                    <Button color="green">Button</Button>
                </div>
            </Theme>
        </div>
    )
}

export default ThemeExample
```

## API

### Theme

A provider component that sets the visual context for all Rad UI components within it. Takes every `div` attribute.

- `appearance`: `'light' | 'dark' | 'system'`. Color scheme. Defaults to `'dark'`; pass `'system'` to follow the OS preference. Default: `dark`.
- `accentColor`: `string`. The accent color scale applied to all child components. Defaults to gray when not set. Default: `'gray'`.
- `radius`: `string`. Border radius scale applied across components.
- `scaling`: `string`. UI density / scaling factor applied across components.
- `classNamespace`: `string`.
