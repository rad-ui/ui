# DirectionProvider

> Sets the reading direction once for right-to-left apps.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/direction-provider

```tsx
import DirectionProvider from '@radui/ui/DirectionProvider'
```

## What it does

- One wrapper sets right-to-left keyboard navigation for every component inside
- Covers Tabs, TabNav, ToggleGroup, Toolbar, RadioGroup, CheckboxGroup, Accordion, menus, Menubar, NavigationMenu, Splitter, Slider, Select and Combobox
- A component's own dir prop still wins
- useDirection reads it in your own components

## Anatomy

```tsx
import DirectionProvider from "@radui/ui/DirectionProvider"

export default () => {
    return (
        <DirectionProvider dir="rtl">
            <main>Your app</main>
        </DirectionProvider>
    )
}
```

## Example

```tsx
"use client"

import DirectionProvider from "@radui/ui/DirectionProvider"
import Tabs from "@radui/ui/Tabs"

// Arrow keys move right-to-left here: ArrowLeft goes to the next tab.
export default function DirectionProviderExample() {
    return (
        <DirectionProvider dir="rtl">
            <div dir="rtl">
                <Tabs.Root defaultValue="one">
                    <Tabs.List>
                        <Tabs.Trigger value="one">الأول</Tabs.Trigger>
                        <Tabs.Trigger value="two">الثاني</Tabs.Trigger>
                        <Tabs.Trigger value="three">الثالث</Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value="one">المحتوى الأول</Tabs.Content>
                    <Tabs.Content value="two">المحتوى الثاني</Tabs.Content>
                    <Tabs.Content value="three">المحتوى الثالث</Tabs.Content>
                </Tabs.Root>
            </div>
        </DirectionProvider>
    )
}
```

## API

### DirectionProvider

Provides the direction. It renders no element: set dir on <html> as well so text and CSS follow. A component's own dir prop still wins.

- `dir` (required): `'ltr' | 'rtl'`. Reading direction for every Rad UI component inside.

### Functions

- `useDirection`: `(dir?: Direction | string) => Direction | undefined`. The reading direction for a component: its own `dir` prop wins, then the nearest DirectionProvider. Undefined when neither is set, so callers pick their own default.

## Keyboard

- `ArrowLeft`: In rtl, moves to the next item in horizontal components.
- `ArrowRight`: In rtl, moves to the previous item in horizontal components.

## Types

```ts
type Direction = 'ltr' | 'rtl';
```
