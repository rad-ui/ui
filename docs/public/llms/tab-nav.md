# TabNav

> Tabs that are links, one URL per tab.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/tab-nav

```tsx
import TabNav from '@radui/ui/TabNav'
```

Parts: `TabNav.Root`, `TabNav.Link`. Always use the parts: `<TabNav>` on its own is not a component.

## What it does

- Tabs that are links, so each tab is a URL and the browser back button works
- Arrow keys move between links; the active one is the group's tab stop
- active marks the current page; use asChild to render your router's Link
- Horizontal or vertical, right-to-left aware

## Anatomy

```tsx
import TabNav from "@radui/ui/TabNav"

export default () => {
    return (
        <TabNav.Root value="tab1" onValueChange={() => {}}>
            <TabNav.Link value="tab1" href="#tab1" />
            <TabNav.Link value="tab2" href="#tab2" />
        </TabNav.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import TabNav from "@radui/ui/TabNav"

const TabNavExample = () => {
    const [activeTab, setActiveTab] = useState('overview')

    return (
        <TabNav.Root value={activeTab} onValueChange={setActiveTab}>
            <TabNav.Link value="overview" href="#overview">Overview</TabNav.Link>
            <TabNav.Link value="settings" href="#settings">Settings</TabNav.Link>
            <TabNav.Link value="members" href="#members">Members</TabNav.Link>
            <TabNav.Link value="billing" href="#billing" disabled>Billing</TabNav.Link>
        </TabNav.Root>
    )
}

export default TabNavExample
```

## API

### TabNav.Root

The root TabNav container. Renders a <nav> landmark. Takes every HTML attribute.

- `defaultValue`: `string`. Initial current link value (uncontrolled).
- `dir`: `'ltr' | 'rtl'`.
- `color`: `string`.
- `loop`: `boolean`. Whether arrow-key focus wraps around. Default: `true`.
- `orientation`: `'horizontal' | 'vertical'`. Arrow-key direction for roving focus. Default: `'horizontal'`.
- `value`: `string`. Controlled current link value.
- `onValueChange`: `(value: string) => void`. Called when a link is activated (click or Enter). Moving focus with arrow keys does not change the value.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`tab-nav-root`).

### TabNav.Link

A tab link that navigates to a URL. Takes every `a` attribute. Supports `asChild`.

- `disabled`: `boolean`. Removes href, skips the link during arrow-key navigation, and sets data-disabled. Default: `false`.
- `value`: `string`. Identifies the link. When it matches the root value, the link is current (aria-current="page", data-state="active").
- `active`: `boolean`. Marks this link as the current page, overriding the root value. Useful when the active link comes from your router.

Data attributes: `data-disabled`, `data-slot` (`tab-nav-link`), `data-state` (`active`, `inactive`).

## Keyboard

- `Tab`: Moves focus into or out of the navigation landmark. When a current link is set, focus enters on that link.
- `ArrowRight`: Moves focus to the next enabled link in horizontal orientation. In right-to-left direction, moves to the previous enabled link.
- `ArrowLeft`: Moves focus to the previous enabled link in horizontal orientation. In right-to-left direction, moves to the next enabled link.
- `ArrowDown`: Moves focus to the next enabled link in vertical orientation.
- `ArrowUp`: Moves focus to the previous enabled link in vertical orientation.
- `Home`: Moves focus to the first enabled link.
- `End`: Moves focus to the last enabled link.
- `Enter`: Activates native anchors or button-like children rendered with asChild. The merged click handler updates the selected value when a value is provided.
- `Space`: Activates custom children that render a button-like element with asChild; anchors keep native browser link behavior.
