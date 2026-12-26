# Collapsible

> Show or hide one block of content.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/collapsible

```tsx
import Collapsible from '@radui/ui/Collapsible'
```

Parts: `Collapsible.Root`, `Collapsible.Trigger`, `Collapsible.Content`. Always use the parts: `<Collapsible>` on its own is not a component.

## What it does

- Open state is controlled with open and onOpenChange, or uncontrolled with defaultOpen
- The trigger carries aria-expanded and aria-controls for the content
- hiddenUntilFound keeps closed content searchable with the browser's find
- Exposes data-state for CSS transitions, and keeps content mounted while one finishes

## Anatomy

```tsx
import Collapsible from "@radui/ui/Collapsible"

export default () => {
    return (
        <Collapsible.Root>
            <Collapsible.Trigger />
            <Collapsible.Content />
        </Collapsible.Root>
    )
}
```

## Example

```tsx
"use client"

import Collapsible from "@radui/ui/Collapsible"

const CollapsibleExample = () => {
    return (
        <div className="flex flex-col gap-4 w-[320px]">
            <Collapsible.Root>
                <Collapsible.Trigger className="w-full flex justify-between items-center px-4 py-2 rounded-lg border font-medium cursor-pointer">
                    What is Rad UI?
                    <span>▾</span>
                </Collapsible.Trigger>
                <Collapsible.Content className="px-4 py-2 text-gray-950">
                    Rad UI is a headless component library for React. Build your own design system on top of accessible, unstyled primitives.
                </Collapsible.Content>
            </Collapsible.Root>
            <Collapsible.Root>
                <Collapsible.Trigger className="w-full flex justify-between items-center px-4 py-2 rounded-lg border font-medium cursor-pointer">
                    Is it accessible?
                    <span>▾</span>
                </Collapsible.Trigger>
                <Collapsible.Content className="px-4 py-2 text-gray-950">
                    Yes. All components follow WAI-ARIA patterns and support full keyboard navigation.
                </Collapsible.Content>
            </Collapsible.Root>
        </div>
    )
}

export default CollapsibleExample
```

## API

### Collapsible.Root

The root collapsible container. Takes every HTML attribute. Supports `asChild`.

- `disabled`: `boolean`. Prevents toggling. Default: `false`.
- `open`: `boolean`. Controlled open state. Default: `false`.
- `defaultOpen`: `boolean`. Initial open state (uncontrolled). Default: `false`.
- `onOpenChange`: `(open: boolean) => void`. Callback when open state changes.
- `transitionDuration`: `number`. Transition duration in ms for open/close animation. Default: `0`.
- `transitionTimingFunction`: `string`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-state` (`closed`, `open`).

### Collapsible.Trigger

The button that toggles the collapsible open/closed. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

Data attributes: `data-closed`, `data-disabled` (`true`), `data-open`, `data-state` (`closed`, `open`).

### Collapsible.Content

The content that is shown or hidden. Takes every HTML attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the content mounted while closed. Default: `false`.
- `hiddenUntilFound`: `boolean`. Keep closed content searchable with the browser's find-in-page; a match opens it. Default: `false`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

## Keyboard

- `Tab`: Moves focus to the Collapsible.Trigger.
- `Space`: Toggles the controlled content open or closed.
- `Enter`: Toggles the controlled content open or closed.
- `Escape`: When the content is open and focus is on the trigger, closes the content.
