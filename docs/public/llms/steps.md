# Steps

> Progress through a multi-step flow.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/steps

```tsx
import Steps from '@radui/ui/Steps'
```

Parts: `Steps.Root`, `Steps.Item`, `Steps.Track`, `Steps.Bubble`, `Steps.Line`, `Steps.Content`, `Steps.Title`, `Steps.Description`. Always use the parts: `<Steps>` on its own is not a component.

## What it does

- A list of steps with a bubble, a connecting line, a title and a description each
- The current step comes from value or defaultValue and is marked with aria-current
- Horizontal or vertical layout

## Anatomy

```tsx
import Steps from "@radui/ui/Steps"

export default () => {
    return (
        <Steps.Root>
            <Steps.Item value={0}>
                <Steps.Track>
                    <Steps.Bubble />
                    <Steps.Line />
                </Steps.Track>
                <Steps.Content>
                    <Steps.Title />
                    <Steps.Description />
                </Steps.Content>
            </Steps.Item>
        </Steps.Root>
    )
}
```

## Example

```tsx
"use client"

import Steps from "@radui/ui/Steps"

const steps = [
    { title: 'Account Setup', description: 'Create your account and verify your email' },
    { title: 'Profile', description: 'Add your personal information' },
    { title: 'Payment', description: 'Set up your billing details' },
    { title: 'Confirmation', description: 'Review and complete registration' }
]

const StepsExample = () => {
    return (
        <Steps.Root>
            {steps.map((step, index) => (
                <Steps.Item key={index} value={index}>
                    <Steps.Track>
                        <Steps.Bubble>{index + 1}</Steps.Bubble>
                        <Steps.Line />
                    </Steps.Track>
                    <Steps.Content>
                        <Steps.Title>{step.title}</Steps.Title>
                        <Steps.Description>{step.description}</Steps.Description>
                    </Steps.Content>
                </Steps.Item>
            ))}
        </Steps.Root>
    )
}

export default StepsExample
```

## API

### Steps.Root

The root Steps component. Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `number`. Initial active step index when uncontrolled. Default: `0`.
- `orientation`: `'horizontal' | 'vertical'`. Layout direction. Defaults to `vertical`, which is how Steps has always rendered; `horizontal` lays steps out in a row with horizontal connector lines. Default: `vertical`.
- `value`: `number`. Controlled index of the active step (0-based). Items with a lower value are marked completed.
- `onValueChange`: `(value: number) => void`. Called when the active step changes.

Data attributes: `data-orientation` (`horizontal`, `vertical`).

### Steps.Item

Takes every `div` attribute. Supports `asChild`.

- `value`: `string | number | null`.

Data attributes: `data-state` (`active`, `completed`, `inactive`), `data-value`.

### Steps.Track

Takes every `div` attribute. Supports `asChild`.

### Steps.Bubble

Takes every `div` attribute. Supports `asChild`.

### Steps.Line

Takes every `div` attribute. Supports `asChild`.

### Steps.Content

Takes every `div` attribute. Supports `asChild`.

### Steps.Title

Takes every `div` attribute. Supports `asChild`.

### Steps.Description

Takes every `div` attribute. Supports `asChild`.
