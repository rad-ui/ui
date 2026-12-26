# Meter

> A bounded measurement such as usage or a score.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/meter

```tsx
import Meter from '@radui/ui/Meter'
```

Parts: `Meter.Root`, `Meter.Indicator`, `Meter.Label`, `Meter.Value`, `Meter.Track`. `<Meter>` is the same as `<Meter.Root>`.

## What it does

- Uses the meter ARIA role for bounded measurements
- Supports min, max, low, high, and optimum thresholds
- Exposes data-state and threshold attributes for styling
- Supports compound usage with Root and Indicator parts

## Anatomy

```tsx
import Meter from "@radui/ui/Meter"

export default () => (
    <Meter.Root aria-label="Storage used" value={72} minValue={0} maxValue={100} lowValue={30} highValue={85}>
        <Meter.Indicator />
    </Meter.Root>
)
```

## Example

```tsx
"use client"

import Meter from "@radui/ui/Meter"

export default function MeterExample() {
    return (
        <div style={{ width: "280px" }}>
            <Meter.Root
                aria-label="Storage used"
                value={72}
                minValue={0}
                maxValue={100}
                lowValue={30}
                highValue={85}
                getValueLabel={(value) => `${value}% capacity used`}
            >
                <Meter.Indicator />
            </Meter.Root>
        </div>
    )
}
```

## API

### Meter.Root

Root component for the Meter primitive. Takes every HTML attribute. Supports `asChild`.

- `value`: `number`. Current bounded meter value. Default: `0`.
- `minValue`: `number`. Minimum value in the meter range. Default: `0`.
- `maxValue`: `number`. Maximum value in the meter range. Default: `100`.
- `lowValue`: `number`. Optional threshold for low values.
- `highValue`: `number`. Optional threshold for high values.
- `optimumValue`: `number`. Optional optimum value marker.
- `getValueLabel`: `(value: number, minValue: number, maxValue: number) => string`. Formats aria-valuetext for assistive technologies.
- `format`: `Intl.NumberFormatOptions`. Intl.NumberFormat options for the value text (and Value part), such as percent or unit.
- `locale`: `string`. Locale for `format`. Default: `browser locale`.

Data attributes: `data-high`, `data-low`, `data-max`, `data-min`, `data-optimum`, `data-state`, `data-value`.

### Meter.Indicator

Visual fill element for the Meter primitive. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-max`, `data-min`, `data-state`, `data-value`.

### Meter.Label

A visible name; the root is labelled by it. Takes every `span` attribute. Supports `asChild`.

Data attributes: `data-slot` (`meter-label`).

### Meter.Value

The current value as visible text: getValueLabel, then format, otherwise a rounded percentage. Hidden from screen readers, which hear the value from the root. Takes every `span` attribute. Supports `asChild`.

- `children`: `(formattedValue: string, value: number | null) => ReactNode`. Custom text from the formatted value and the raw value.

Data attributes: `data-slot` (`meter-value`).

### Meter.Track

The bar behind the Indicator. Optional; use it to place Label and Value beside the bar. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`meter-track`).
