# Disclosure

> Several show/hide items, composed or from an array.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/disclosure

```tsx
import Disclosure from '@radui/ui/Disclosure'
```

Parts: `Disclosure`, `Disclosure.Root`, `Disclosure.Item`, `Disclosure.Trigger`, `Disclosure.Content`. `<Disclosure>` is a ready-made version that renders its parts for you.

## What it does

- Several show/hide items from an items array, or composed from Root, Item, Trigger and Content
- Each trigger carries aria-expanded and aria-controls
- forceMount keeps closed content in the DOM for transitions

## Anatomy

```tsx
import Disclosure from "@radui/ui/Disclosure"

export default () => {
    return (
        <Disclosure.Root>
            <Disclosure.Item value={0}>
                <Disclosure.Trigger />
                <Disclosure.Content />
            </Disclosure.Item>
        </Disclosure.Root>
    )
}
```

## Example

```tsx
"use client"

import Disclosure from "@radui/ui/Disclosure"

const items = [
    { title: "What is Rad UI?", content: "Rad UI is a headless component library for React. Build your own design system on top of accessible, unstyled primitives." },
    { title: "Is it accessible?", content: "Yes. All components follow WAI-ARIA patterns and support full keyboard navigation." },
    { title: "Can I use it with Tailwind?", content: "Absolutely. Since components are headless, you can style them with any CSS approach including Tailwind." }
]

const DisclosureExample = () => {
    return (
        <div className="w-[360px]">
            <Disclosure items={items} />
        </div>
    )
}

export default DisclosureExample
```

## API

### Disclosure

The ready-made version: renders every item from an array. Also takes the Root's props. Takes every `div` attribute.

- `defaultOpen`: `DisclosureItemValue | null`.
- `loop`: `boolean`.
- `items` (required): `{ title: string; content: ReactNode }[]`. Array of { title, content } for the convenience wrapper.

Data attributes: `data-closed`, `data-disabled` (`true`), `data-open`, `data-slot` (`disclosure-content`, `disclosure-item`, `disclosure-root`, `disclosure-trigger`), `data-state` (`closed`, `open`).

### Disclosure.Root

The root Disclosure container. Takes every `div` attribute.

- `defaultOpen`: `DisclosureItemValue | null`.
- `loop`: `boolean`. Whether arrow key navigation wraps between disclosure triggers. Default: `true`.

Data attributes: `data-slot` (`disclosure-root`).

### Disclosure.Item

Takes every `div` attribute.

- `value` (required): `DisclosureItemValue`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-slot` (`disclosure-item`), `data-state` (`closed`, `open`).

### Disclosure.Trigger

Takes every `button` attribute.

Data attributes: `data-closed`, `data-disabled` (`true`), `data-open`, `data-slot` (`disclosure-trigger`), `data-state` (`closed`, `open`).

### Disclosure.Content

Takes every `div` attribute.

- `forceMount`: `boolean`. Keep the content mounted while closed.

Data attributes: `data-closed`, `data-open`, `data-slot` (`disclosure-content`), `data-state` (`closed`, `open`).

## Keyboard

- `Tab`: Moves focus to the active Disclosure.Trigger in the trigger group.
- `Space`: Toggles the focused item open or closed.
- `Enter`: Toggles the focused item open or closed.
- `ArrowRight`: Moves focus to the next trigger. In RTL direction, moves focus to the previous trigger.
- `ArrowLeft`: Moves focus to the previous trigger. In RTL direction, moves focus to the next trigger.
- `Home`: Moves focus to the first enabled trigger.
- `End`: Moves focus to the last enabled trigger.

## Types

```ts
type DisclosureItemValue = number | string;
```
