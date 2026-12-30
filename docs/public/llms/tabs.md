# Tabs

> Switch between views in place.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/tabs

```tsx
import Tabs from '@radui/ui/Tabs'
```

Parts: `Tabs.List`, `Tabs.Content`, `Tabs.Root`, `Tabs.Trigger`, `Tabs.Indicator`. Always use the parts: `<Tabs>` on its own is not a component.

## What it does

- One tab stop for the list; arrow keys move between triggers, Home and End jump
- activationMode switches panels on focus or only on Enter and Space
- Horizontal or vertical, right-to-left aware, with loop at the ends
- Tabs.Indicator exposes the active tab's position as CSS variables for a sliding underline
- forceMount keeps inactive panels mounted when their state must survive

## Anatomy

```tsx
import Tabs from "@radui/ui/Tabs";

export default () => {
    return (
        <Tabs.Root defaultValue="account">
            <Tabs.List>
                <Tabs.Trigger value="account">Account</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="account">Account settings</Tabs.Content>
        </Tabs.Root>
    )
}
```

## Example

```tsx
"use client"
import Tabs from "@radui/ui/Tabs";
import { useState } from "react";

const items = [
  {
    id: "react",
    title: "React",
    content: "React is a JavaScript library for building user interfaces."
  },
  {
    id: "angular",
    title: "Angular",
    content: "Angular is a platform and framework for building single-page client applications using HTML and TypeScript."
  },
  {
    id: "vue",
    title: "Vue",
    content: "Vue.js is a progressive framework for building user interfaces."
  }
]

const TabsExample = () => {
  const [activeTab, setActiveTab] = useState(items[0].id);
  return  <div className="w-64 md:w-96">
      <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List>
          {items.map((item) => (
            <Tabs.Trigger key={item.id} value={item.id}>{item.title}</Tabs.Trigger>
          ))}
        </Tabs.List>
        {items.map((item) => (
          <Tabs.Content key={item.id} value={item.id}>{item.content}</Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
}

export default TabsExample;
```

## API

### Tabs.List

The list component for the Tabs. This component is used to display the list of Tabs. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`tabs-list`).

### Tabs.Content

The content component for the Tabs. This component is used to display the content of the Tabs. Takes every `div` attribute. Supports `asChild`.

- `value`: `string`. The value of the TabContent.
- `forceMount`: `boolean`. Keep the content mounted even when it is inactive. Default: `false`.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`tabs-content`), `data-state` (`active`, `inactive`).

### Tabs.Root

The root component for the Tabs. Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `string`. The default value of the TabRoot.
- `dir`: `'ltr' | 'rtl'`. Text direction used by roving focus. Default: `ltr`.
- `color`: `string`. The color of the TabRoot.
- `value`: `string`. The value of the TabRoot.
- `onValueChange`: `(value: string) => void`. The onValueChange of the TabRoot.
- `orientation`: `'horizontal' | 'vertical'`. Layout orientation for keyboard navigation and data attributes. Default: `horizontal`.
- `loop`: `boolean`. Whether arrow key navigation wraps from the last trigger to the first, and from the first to the last. Default: `true`.
- `activationMode`: `'automatic' | 'manual'`. Whether focusing a trigger activates it automatically or only on click/enter/space. Default: `automatic`.

Data attributes: `data-color`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`tabs-root`).

### Tabs.Trigger

The trigger component for the Tabs. This component is used to toggle the visibility of the Tab. Takes every `button` attribute. Supports `asChild`.

- `value`: `string`. The value of the TabTrigger.

Data attributes: `data-disabled`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`tabs-trigger`), `data-state` (`active`, `inactive`).

### Tabs.Indicator

A marker for the active tab, rendered inside Tabs.List. It sets --active-tab-left, --active-tab-top, --active-tab-right, --active-tab-bottom, --active-tab-width and --active-tab-height relative to the list, and data-activation-direction (left, right, up, down), so CSS can slide it between tabs. Takes every `span` attribute. Supports `asChild`.

Data attributes: `data-activation-direction`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`tabs-indicator`).

## Keyboard

- `Tab`: Moves focus into or out of the tab list.
- `ArrowRight`: When focus is on a tab trigger, moves focus to the next trigger.
- `ArrowLeft`: When focus is on a tab trigger, moves focus to the previous trigger.
- `Home`: When focus is on a tab trigger, moves focus to the first trigger.
- `End`: When focus is on a tab trigger, moves focus to the last trigger.
