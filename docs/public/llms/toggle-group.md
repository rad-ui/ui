# ToggleGroup

> A set of toggles, single or multiple.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/toggle-group

```tsx
import ToggleGroup from '@radui/ui/ToggleGroup'
```

Parts: `ToggleGroup.Root`, `ToggleGroup.Item`. Always use the parts: `<ToggleGroup>` on its own is not a component.

## What it does

- type="single" presses one item at a time; type="multiple" allows several
- One tab stop with roving focus; arrow keys move between items, with loop
- Controlled with value and onValueChange, or uncontrolled with defaultValue
- Items carry aria-pressed and data-state="on"; iconOnly tightens the padding

## Example

```tsx
'use client';

import React from 'react';
import ToggleGroup from '@radui/ui/ToggleGroup';
import { Columns3, Crop, Layers3, Square } from 'lucide-react';

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
const items = [
    { label: <Square size={15} strokeWidth={2} />, value: 'item1' },
    { label: <Crop size={15} strokeWidth={2} />, value: 'item2' },
    { label: <Layers3 size={15} strokeWidth={2} />, value: 'item3' },
    { label: <Columns3 size={15} strokeWidth={2} />, value: 'item4' }
];

const ToggleGroupExampleBasic = () => {
    return <div>
        <ToggleGroup.Root type="multiple" defaultValue={['item1']}>
            {items.map((item) => (
                <ToggleGroup.Item key={item.value} value={item.value} iconOnly aria-label={item.value} />
            ))}
        </ToggleGroup.Root>
    </div>;
};

export default ToggleGroupExampleBasic;
```

## API

### ToggleGroup.Root

Root component for the ToggleGroup component. Takes every `div` attribute. Supports `asChild`.

- `defaultValue`: `any`. Initial value or values for the toggle group (uncontrolled mode). Default: `[]`.
- `dir`: `'ltr' | 'rtl'`. Text direction. Default: `ltr`.
- `color`: `string`. Accent color for the toggle group. Default: `null`.
- `type`: `'single' | 'multiple'`. Selection mode - 'single' allows only one item to be selected, 'multiple' allows many. Default: `single`.
- `multiple`: `boolean`. Same as `type="multiple"` when true. Default: `false`.
- `loop`: `boolean`. Whether focus should loop from last to first and vice versa. Default: `true`.
- `orientation`: `'horizontal' | 'vertical'`. Orientation of the toggle group - affects keyboard navigation. Default: `horizontal`.
- `value`: `any`. Current value or values for the toggle group (controlled mode).
- `onValueChange`: `(value: any) => void`. Callback fired when value changes.
- `variant`: `string`. Look of the group; sets `data-variant`. `'soft'` draws a padded track with the pressed item as a raised pill (a view switcher).
- `size`: `string`. Size of the items; sets `data-size`. The default theme has `'small'` for dense toolbars.
- `disabled`: `boolean`. Whether the toggle group is disabled. Default: `false`.
- `rovingFocus`: `boolean`. Whether to enable roving focus. Default: `true`.

Data attributes: `data-color`, `data-disabled`, `data-orientation` (`horizontal`, `vertical`), `data-size`, `data-variant`.

### ToggleGroup.Item

Item component for the ToggleGroup component. Takes every `button` attribute. Supports `asChild`.

- `value`: `any`. Value associated with this toggle item, used for selection state. Default: `null`.
- `iconOnly`: `boolean`. Use square fixed dimensions (icon-only controls). Omit for labeled or mixed content. Default: `false`.
- `disabled`: `boolean`. Disables this toggle item. Default: `false`.
- `defaultPressed`: `boolean`.
- `pressed`: `boolean`.
- `onPressedChange`: `(isPressed: boolean) => void`.

Data attributes: `data-disabled`, `data-icon-only`, `data-pressed`, `data-state` (`off`, `on`).

## Keyboard

- `Tab`: Moves focus into or out of the toggle group.
- `ArrowRight`: Moves focus to the next enabled item when orientation is horizontal.
- `ArrowDown`: Moves focus to the next enabled item when orientation is vertical.
- `ArrowLeft`: Moves focus to the previous enabled item when orientation is horizontal.
- `ArrowUp`: Moves focus to the previous enabled item when orientation is vertical.
- `Home`: Moves focus to the first enabled item.
- `End`: Moves focus to the last enabled item.
- `Space`: Toggles the focused item.
- `Enter`: Toggles the focused item.
