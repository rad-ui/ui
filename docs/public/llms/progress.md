# Progress

> How far a task has got.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/progress

```tsx
import Progress from '@radui/ui/Progress'
```

Parts: `Progress.Root`, `Progress.Indicator`, `Progress.Label`, `Progress.Value`, `Progress.Track`. Always use the parts: `<Progress>` on its own is not a component.

## What it does

- Displays completion status visually as a horizontal bar
- Supports minimum and maximum value configuration
- Customizable color themes
- Smooth animations for value changes

## Example

```tsx
"use client"
import Progress from "@radui/ui/Progress"
import Card from "@radui/ui/Card"

export default function ProgressExample() {
    return (
        <Card style={{width: "90%"}}>
            <Progress.Root aria-label="Upload progress" value={30} maxValue={100} minValue={0}>
                <Progress.Indicator />
            </Progress.Root>
        </Card>
    )
}
```

## API

### Progress.Root

Root component for the Progress component. Takes every HTML attribute. Supports `asChild`.

- `value`: `number | null`. Current value. `null` renders an indeterminate progress bar. Default: `0`.
- `minValue`: `number`. The minimum value of the progress bar. Default: `0`.
- `maxValue`: `number`. The maximum value of the progress bar. Default: `100`.
- `getValueLabel`: `(value: number, minValue: number, maxValue: number) => string`. Function used to generate an accessible label for the current value.
- `format`: `Intl.NumberFormatOptions`. Intl.NumberFormat options for the value text (and Value part), such as percent or unit.
- `locale`: `string`. Locale for `format`. Default: `browser locale`.

Data attributes: `data-max`, `data-min`, `data-state`, `data-value`.

### Progress.Indicator

Indicator component for the Progress component. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-max`, `data-min`, `data-state`, `data-value`.

### Progress.Label

A visible name; the root is labelled by it. Takes every `span` attribute. Supports `asChild`.

Data attributes: `data-slot` (`progress-label`).

### Progress.Value

The current value as visible text: getValueLabel, then format, otherwise a rounded percentage. Hidden from screen readers, which hear the value from the root. Takes every `span` attribute. Supports `asChild`.

- `children`: `(formattedValue: string, value: number | null) => ReactNode`. Custom text from the formatted value and the raw value.

Data attributes: `data-slot` (`progress-value`).

### Progress.Track

The bar behind the Indicator. Optional; use it to place Label and Value beside the bar. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`progress-track`).

## Keyboard

- `Tab`: Moves focus to interactive controls associated with the progress indicator.
