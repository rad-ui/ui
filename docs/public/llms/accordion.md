# Accordion

> Stacked sections that expand one or many at a time.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/accordion

```tsx
import Accordion from '@radui/ui/Accordion'
```

Parts: `Accordion.Root`, `Accordion.Item`, `Accordion.Header`, `Accordion.Trigger`, `Accordion.Content`. `<Accordion>` is the same as `<Accordion.Root>`.

## What it does

- type="single" opens one section at a time; type="multiple" lets several stay open
- collapsible lets the open section in single mode close again
- Arrow keys move between headers; Enter and Space toggle
- hiddenUntilFound keeps closed content searchable with the browser's find
- Exposes data-state and data-orientation for styling and animation

## Anatomy

```tsx
import Accordion from "@radui/ui/Accordion";

export default () => {
    return (
        <Accordion.Root>
            <Accordion.Item value="item-1">
                <Accordion.Header>
                    <Accordion.Trigger />
                </Accordion.Header>
                <Accordion.Content />
            </Accordion.Item>
        </Accordion.Root>
    )
}
```

## Example

```tsx
"use client"

import type { ComponentProps } from "react"
import Accordion from "@radui/ui/Accordion"
import { ChevronDown } from "lucide-react"

// Mirrors the default composable story in `src/components/ui/Accordion/stories/Accordion.stories.tsx`
const items = [
  {
    title: "The Matrix (1999)",
    content: (
      <div>
        <ul>
          <li>Summary: A hacker discovers the true nature of reality and his role in the war against its controllers.</li>
          <li>Key Characters: Neo, Morpheus, Trinity, Agent Smith</li>
          <li>Memorable Quote: &quot;There is no spoon.&quot;</li>
        </ul>
      </div>
    )
  },
  {
    title: "The Dark Knight (2008)",
    content: (
      <div>
        <ul>
          <li>Summary: Batman faces his greatest challenge yet as the Joker wreaks havoc on Gotham City.</li>
          <li>Key Characters: Batman, Joker, Harvey Dent, Alfred</li>
          <li>Memorable Quote: &quot;Why so serious?&quot;</li>
        </ul>
      </div>
    )
  },
  {
    title: "Inception (2010)",
    content: (
      <div>
        <ul>
          <li>Summary: A thief who enters people&apos;s dreams to steal their secrets must plant an idea in someone&apos;s mind.</li>
          <li>Key Characters: Cobb, Ariadne, Mal, Saito</li>
          <li>Memorable Quote: &quot;You mustn&apos;t be afraid to dream a little bigger, darling.&quot;</li>
        </ul>
      </div>
    )
  },
  {
    title: "The Shawshank Redemption (1994)",
    content: (
      <div>
        <ul>
          <li>Summary: A banker is wrongly convicted</li>
          <li>Key Characters: Andy Dufresne, Red, Warden Norton, Tommy</li>
          <li>Memorable Quote: &quot;Get busy living or get busy dying.&quot;</li>
        </ul>
      </div>
    )
  }
]

type AccordionExampleProps = ComponentProps<typeof Accordion.Root>

const AccordionExample = ({ ...args }: AccordionExampleProps) => {
  return (
    <div className="mx-auto mt-10 w-full max-w-[600px]">
      <Accordion.Root collapsible {...args}>
        {items.map((item, index) => (
          <Accordion.Item key={index} value={`${index}`}>
            <Accordion.Header>
              <Accordion.Trigger>
                {item.title}
                <ChevronDown />
              </Accordion.Trigger>
            </Accordion.Header>
            {/* `rad-ui-accordion-content-animated` opts into the grid-rows
             * expand/collapse animation defined in the Clarity theme SCSS. It
             * replaces the primitive's inline height tween, so `forceMount`
             * keeps the panel mounted for the collapse to finish. */}
            <Accordion.Content
              className="rad-ui-accordion-content-animated"
              forceMount
            >
              {item.content}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  )
}

export default AccordionExample
```

## API

### Accordion.Root

The root component for the Accordion. Takes every `div` attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`. The orientation of the Accordion. Default: `vertical`.
- `disabled`: `boolean`. When true, every item is non-interactive (Radix Accordion.Root `disabled`). Default: `false`.
- `loop`: `boolean`. Whether to loop through the Accordion items. Default: `true`.
- `disableTabIndexing`: `boolean`. Disables the roving tabindex behavior for keyboard navigation. Default: `false`.
- `openMultiple`: `boolean`.
- `type`: `'single' | 'multiple'`. Selection mode for the accordion. Default: `single`.
- `collapsible`: `boolean`. When `type` is single (default), whether the open item can be closed by activating its trigger again. Matches Radix: defaults to false (trigger does not collapse the only open item). Default: `false`.
- `value`: `AccordionItemValue | AccordionItemValue[]`. Controlled open item value for single accordions, or an array of item values when type='multiple'.
- `defaultValue`: `AccordionItemValue | AccordionItemValue[]`. Initial open item value for single accordions, or an array of item values when type='multiple'.
- `onValueChange`: `(value: AccordionItemValue | undefined) => void | (value: AccordionItemValue[]) => void`. Called with the open item value in single mode, or an array of open item values in multiple mode.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`accordion-root`).

### Accordion.Item

The item component for the Accordion. Takes every `div` attribute. Supports `asChild`.

- `value` (required): `string`. The item value used for controlled state. If omitted, an internal id is generated.
- `disabled`: `boolean`. Whether to disable the AccordionItem. Default: `false`.
- `onOpenChange`: `(open: boolean) => void`. Called when this item opens or closes, including when opening another item closes it.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`accordion-item`), `data-state` (`closed`, `open`).

### Accordion.Header

Wraps an Accordion.Trigger in the appropriate heading semantics. Takes every `heading` attribute. Supports `asChild`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`accordion-header`), `data-state` (`closed`, `open`).

### Accordion.Trigger

The trigger component for the Accordion. This component is used to toggle the visibility of the AccordionItem. Takes every `button` attribute. Supports `asChild`.

Data attributes: `data-closed`, `data-disabled` (`true`), `data-open`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`accordion-trigger`), `data-state` (`closed`, `open`).

### Accordion.Content

Contains the collapsible panel for an Accordion item. Takes every `div` attribute. Supports `asChild`.

- `index`: `number`.
- `forceMount`: `boolean`. Keep the content mounted even when the item is closed. Default: `false`.
- `hiddenUntilFound`: `boolean`. Keep closed content searchable with the browser's find-in-page; a match opens the item. Default: `false`.

Data attributes: `data-closed`, `data-open`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`accordion-content`, `accordion-content-inner`), `data-state` (`closed`, `open`).

## Keyboard

- `Space`: When focus is on an Accordion.Trigger of a collapsed section, expands the section.
- `Enter`: When focus is on an Accordion.Trigger of an expanded section, collapses the section.
- `Tab`: When focus is on an Accordion.Trigger of a collapsed section, focuses the next Accordion.Trigger.
- `Shift + Tab`: When focus is on an Accordion.Trigger of an expanded section, focuses the previous Accordion.Trigger.
- `ArrowDown`: When focus is on an Accordion.Trigger of a collapsed section, focuses the next Accordion.Trigger.
- `ArrowUp`: When focus is on an Accordion.Trigger of an expanded section, focuses the previous Accordion.Trigger.
- `Home`: When focus is on an Accordion.Trigger, focuses the first Accordion.Trigger.
- `End`: When focus is on an Accordion.Trigger, focuses the last Accordion.Trigger.

## Types

```ts
type AccordionItemValue = string;
```
