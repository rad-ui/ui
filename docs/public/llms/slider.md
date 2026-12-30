# Slider

> Pick a number or a range by dragging.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/slider

```tsx
import Slider from '@radui/ui/Slider'
```

Parts: `Slider`, `Slider.Root`, `Slider.Track`, `Slider.Range`, `Slider.Thumb`, `Slider.Marks`, `Slider.RangeSlider`, `Slider.Value`, `Slider.Label`. `<Slider>` is a ready-made version that renders its parts for you.

## What it does

- Single value or a range with several thumbs; thumbs can push, swap or stop at each other
- Arrow keys step, Shift steps by largeStep, PageUp and PageDown step by a multiple, Home and End jump
- Horizontal or vertical, with step marks and custom marks
- Each thumb submits its value through a hidden input and is announced with aria-valuetext
- onValueChange fires while dragging; onValueCommit fires when the drag ends

## Anatomy

```tsx
import Slider from "@radui/ui/Slider"

export default () => {
    return (
        <Slider.Root>
            <Slider.Track>
                <Slider.Range>
                    <Slider.Thumb aria-label="Value" />
                </Slider.Range>
            </Slider.Track>
        </Slider.Root>
    )
}
```

## Example

```tsx
"use client"

import Slider from "@radui/ui/Slider"

const SliderExample = () => {
    return (
        <div className="flex flex-col gap-6 w-[280px]">
            <Slider aria-label="Volume" defaultValue={40} min={0} max={100} />
            <Slider aria-label="Brightness" defaultValue={70} min={0} max={100} />
            <Slider aria-label="Contrast" defaultValue={20} min={0} max={100} disabled />
        </div>
    )
}

export default SliderExample
```

## API

### Slider

Takes every `div` attribute.

- `defaultValue`: `number | number[]`.
- `value`: `number | number[]`.
- `onValueChange`: `(value: number | number[]) => void`.
- `onValueCommit`: `(value: number | number[]) => void`.
- `min`: `number`.
- `max`: `number`.
- `step`: `number`.
- `disabled`: `boolean`.
- `name`: `string`.
- `orientation`: `'horizontal' | 'vertical'`.
- `thumbAlignment`: `'center' | 'edge'`. `edge` keeps the whole thumb inside the track at the ends.
- `pageStepMultiplier`: `number`.
- `minStepsBetweenValues`: `number`. In a range slider, the smallest number of steps kept between neighbouring thumbs.
- `showStepMarks`: `boolean`.
- `formatValue`: `(value: number) => string`.
- `aria-label`: `string`. Defines a string value that labels the current element.
- `aria-labelledby`: `string`. Identifies the element (or elements) that labels the current element.

Data attributes: `data-disabled`, `data-dragging`, `data-index`, `data-orientation` (`horizontal`, `vertical`), `data-state` (`active`, `dragging`, `inactive`).

### Slider.Root

The root Slider component. Takes every `div` attribute.

- `defaultValue`: `number | number[]`. Initial value (uncontrolled).
- `value`: `number | number[]`. Controlled value.
- `onValueChange`: `(value: number | number[]) => void`. Callback during drag.
- `onValueCommit`: `(value: number | number[]) => void`. Callback with the final value when a pointer drag ends or after each keyboard change.
- `min`: `number`. Minimum value. Default: `0`.
- `max`: `number`. Maximum value. Default: `100`.
- `step`: `number`. Step increment. Default: `1`.
- `disabled`: `boolean`. Disables the slider. Default: `false`.
- `name`: `string`.
- `orientation`: `'horizontal' | 'vertical'`. Slider orientation. Default: `horizontal`.
- `thumbAlignment`: `'center' | 'edge'`. `center` (default) lets a thumb's centre reach the track ends; `edge` keeps the whole thumb inside the track. Default: `'center'`.
- `pageStepMultiplier`: `number`. Multiplier used for PageUp and PageDown keyboard increments. Default: `10`.
- `minStepsBetweenValues`: `number`. In a range slider, the smallest number of steps kept between neighbouring thumbs. Default: `0`.
- `showStepMarks`: `boolean`. Shows tick marks at each step. Default: `false`.
- `formatValue`: `(value: number) => string`. Custom formatter for displayed value.
- `format`: `Intl.NumberFormatOptions`. Number format for the value text (screen readers, `Slider.Value`), when there's no `formatValue`.
- `locale`: `Intl.LocalesArgument`. Locale for `format`.
- `largeStep`: `number`. Step for Page Up / Page Down and Shift + arrows. Same as `step * pageStepMultiplier`. Default: `step × 10`.
- `thumbCollisionBehavior`: `'none' | 'push' | 'swap'`. When a dragged or keyed thumb meets another: `none` stops at it, `push` moves it along, `swap` passes it. Defaults to `none`. Default: `'none'`.
- `form`: `string`. `id` of a `<form>` elsewhere in the page that the value submits with.

Data attributes: `data-disabled`, `data-dragging`, `data-orientation` (`horizontal`, `vertical`).

### Slider.Track

Takes every `div` attribute.

### Slider.Range

Takes every `div` attribute.

### Slider.Thumb

Takes every HTML attribute. Supports `asChild`.

- `index`: `number`.
- `aria-label`: `string`. Defines a string value that labels the current element.
- `aria-labelledby`: `string`. Identifies the element (or elements) that labels the current element.
- `getAriaLabel`: `(index: number) => string`. Accessible name from the thumb's index, for multi-thumb sliders ("Minimum", "Maximum").
- `getAriaValueText`: `(formattedValue: string, value: number, index: number) => string`. Text screen readers announce for the value. Gets the formatted value, the number and the index.
- `inputRef`: `Ref<HTMLInputElement>`. Ref to the hidden input that holds this thumb's value for forms.

Data attributes: `data-disabled`, `data-dragging`, `data-index`, `data-state` (`active`, `dragging`, `inactive`).

### Slider.Marks

Takes every `div` attribute.

- `customMarks`: `Array<{ value: number; label?: string }>`.

Data attributes: `data-value`.

### Slider.RangeSlider

Takes every `div` attribute.

- `aria-label`: `string`. Defines a string value that labels the current element.
- `aria-labelledby`: `string`. Identifies the element (or elements) that labels the current element.
- `defaultValue`: `[number, number]`.
- `value`: `[number, number]`.
- `onValueChange`: `(value: [number, number]) => void`.

Data attributes: `data-disabled`, `data-dragging`, `data-state` (`active`, `dragging`, `inactive`).

### Slider.Value

An <output> showing the current value formatted with the root's formatValue; a range slider shows both values. Takes every `output` attribute. Supports `asChild`.

- `children`: `(formattedValues: string[], values: number[]) => ReactNode`. Custom text from the formatted values and the raw values.

Data attributes: `data-slot` (`slider-value`).

### Slider.Label

A visible label that names the slider and every thumb, so thumbs need no aria-label. A thumb's own aria-label is read after it. With a label, Slider.Root becomes a role="group" named by it. Clicking the label focuses the first thumb. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-disabled`, `data-orientation` (`horizontal`, `vertical`), `data-slot` (`slider-label`).

## Keyboard

- `Tab`: Moves focus to the slider thumb.
- `ArrowRight`: Increases the value by one step in left-to-right layouts and decreases it in right-to-left layouts.
- `ArrowUp`: Increases the value by one step.
- `ArrowLeft`: Decreases the value by one step in left-to-right layouts and increases it in right-to-left layouts.
- `ArrowDown`: Decreases the value by one step.
- `Home`: Moves the focused thumb to the minimum value.
- `End`: Moves the focused thumb to the maximum value.
- `PageUp`: For a single-thumb Slider, increases the value by step multiplied by pageStepMultiplier.
- `PageDown`: For a single-thumb Slider, decreases the value by step multiplied by pageStepMultiplier.
