# Select

> Choose one value from a dropdown list.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/select

```tsx
import Select from '@radui/ui/Select'
```

Parts: `Select.Root`, `Select.Content`, `Select.Item`, `Select.Trigger`, `Select.Portal`, `Select.Backdrop`, `Select.Group`, `Select.GroupLabel`, `Select.Separator`, `Select.Value`, `Select.Label`, `Select.Icon`, `Select.Indicator`, `Select.ItemText`, `Select.ItemIndicator`, `Select.ScrollUpArrow`, `Select.ScrollDownArrow`. Always use the parts: `<Select>` on its own is not a component.

## What it does

- Single or multiple selection with a trigger that shows the selected label
- Renders a native select for form submission, required validation and reset
- Arrow keys move through options, typeahead jumps, Enter selects, Escape closes
- alignItemWithTrigger opens the list over the trigger with the selected option in place, like a native select
- Groups, separators, icons and a clear button; portal rendering with collision handling
- items maps values to labels so the trigger renders the selection before the list mounts

## Anatomy

```tsx
import Select from "@radui/ui/Select"

export default () => {
    return (
        <Select.Root>
            <Select.Trigger aria-label="Plan">
                <Select.Value placeholder="Choose a plan" />
                <Select.Icon />
            </Select.Trigger>
            <Select.Portal>
                <Select.Content>
                    <Select.Group>
                        <Select.GroupLabel>Paid plans</Select.GroupLabel>
                        <Select.Item value="pro">
                            <Select.ItemIndicator />
                            <Select.ItemText>Pro</Select.ItemText>
                        </Select.Item>
                    </Select.Group>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    )
}
```

## Example

```tsx
"use client"

import Select from "@radui/ui/Select"

const SelectExample = () => {
    return (
        <div className="w-[240px]">
            <Select.Root>
                <Select.Trigger aria-label="Fruit">
                    <span>Select a fruit...</span>
                </Select.Trigger>
                <Select.Portal>
                    <Select.Content>
                        <Select.Group>
                            <Select.Item value="apple"><Select.Indicator />Apple</Select.Item>
                            <Select.Item value="banana"><Select.Indicator />Banana</Select.Item>
                            <Select.Item value="orange"><Select.Indicator />Orange</Select.Item>
                            <Select.Item value="grape"><Select.Indicator />Grape</Select.Item>
                        </Select.Group>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        </div>
    )
}

export default SelectExample
```

## API

### Select.Root

The root Select component. Takes every HTML attribute. Supports `asChild`.

- `form`: `string`. `id` of a `<form>` elsewhere in the page that the value submits with.
- `filter`: `((label: string, query: string) => boolean) | null`. Decides whether an option shows for the typed text. Gets the option's label and the text. Defaults to a case- and accent-insensitive "contains". `null` turns filtering off.
- `defaultValue`: `string | string[]`. The initial value, or an array of values with `multiple`.
- `multiple`: `boolean`. Allow several selected values. `value` and `defaultValue` become arrays and `onValueChange` receives an array; the listbox stays open on select. Default: `false`.
- `disabled`: `boolean`. Disables the trigger so the listbox cannot be opened. Default: `false`.
- `name`: `string`.
- `value`: `string | string[]`. The selected value, or an array of values with `multiple`.
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`. Initial open state (uncontrolled).
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called when the listbox opens or closes; a two-parameter handler also gets details (`reason`, `event`, `cancel()`).
- `onClickOutside`: `() => void`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).
- `modal`: `boolean`. While open, lock page scroll and keep outside presses from reaching the page (they only close the list). Default: `false`.
- `finalFocus`: `FinalFocus`. Where focus goes when the list closes: the trigger (default), `false` nowhere, a ref, or a function. Default: `true`.
- `required`: `boolean`. Marks the field as required for native form validation.
- `onValueChange`: `(value: string & string[]) => void`. Called with the new value, or the array of values with `multiple`. The parameter is typed so both `(value: string) => …` and `(value: string[]) => …` handlers, and inline callbacks, type-check.
- `align`: `'center' | 'start' | 'end'`.
- `alignOffset`: `number`.
- `avoidCollisions`: `boolean`.
- `collisionBoundary`: `Boundary | Boundary[]`.
- `collisionPadding`: `CollisionPadding`.
- `constrainSize`: `boolean`.
- `enableFlip`: `boolean`.
- `enableShift`: `boolean`.
- `hideWhenDetached`: `boolean`.
- `matchReferenceWidth`: `boolean`.
- `offsetValue`: `number`.
- `onPlaced`: `() => void`.
- `positioningStrategy`: `'absolute' | 'fixed'`.
- `side`: `'top' | 'right' | 'bottom' | 'left'`.
- `sideOffset`: `number`.
- `sticky`: `boolean | 'partial' | 'always'`. Keep the list in view after the trigger scrolls away: `'always'` (or `true`), or `'partial'` (or `false`). Default: `false`.
- `updatePositionStrategy`: `'always' | 'optimized'`.
- `placement`: `'top' | 'right' | 'bottom' | 'left' | 'top-start' | 'top-end' | 'right-start' | 'right-end' | 'bottom-start' | 'bottom-end' | 'left-start' | 'left-end'`.
- `inputValue`: `string`. Controlled text of the search or autocomplete input.
- `defaultInputValue`: `string`. Initial text of the search or autocomplete input.
- `onInputValueChange`: `(value: string) => void`. Called when the search or autocomplete input text changes.
- `alignItemWithTrigger`: `boolean`. Open the list over the trigger with the selected option lined up on it, like a native select. Falls back to normal positioning when nothing is selected. Default: `false`.
- `items`: `ComboboxItemsLabels`. Labels by value (or `{ value, label }` pairs), so the trigger shows the selected label before the list has mounted, even when items are rendered inside your own components.
- `anchor`: `FloatingAnchor`. Position against this element, virtual element, ref or function instead of the trigger.
- `positionMethod`: `'absolute' | 'fixed'`. CSS position of the list. Same as `positioningStrategy`. Defaults to `'fixed'`. Default: `'fixed'`.
- `collisionAvoidance`: `CollisionAvoidance`. Per-axis collision handling (flip, shift or none). Takes over from the default flip + shift.
- `disableAnchorTracking`: `boolean`. Don't re-position when the trigger's layout shifts; scroll and resize still update it. Default: `false`.
- `readOnly`: `boolean`. Show the value but don't let it change: the list doesn't open and keys don't select. Default: `false`.
- `inputRef`: `Ref<HTMLSelectElement>`. Ref to the hidden form control that holds the value.
- `highlightItemOnHover`: `boolean`. Highlight options as the pointer moves over them. Defaults to true. Default: `true`.
- `onItemHighlighted`: `(value: string | undefined, details: { index: number | null }) => void`. Called when the highlighted option changes, with its value (or `undefined`) and index.
- `loop`: `boolean`. Arrow keys wrap from the last option to the first and back. Default: `false`.
- `limit`: `number`. Show at most this many matching options.
- `locale`: `Intl.LocalesArgument`. Locale for the default filter's case folding.
- `autoComplete`: `string`. `autocomplete` for the hidden form control, so browsers can autofill the value.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-readonly`, `data-slot` (`select-root`), `data-state` (`closed`, `open`).

### Select.Content

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-position`, `data-positioned`, `data-side`, `data-slot` (`select-content`), `data-starting-style`, `data-state` (`closed`, `open`).

### Select.Item

A single selectable option. Takes every HTML attribute. Supports `asChild`.

- `value` (required): `string`. The value of this option.
- `label`: `string`. Text used for the selected display, search, and typeahead. Default: `Item text, then value`.
- `disabled`: `boolean`. Disables this option. Default: `false`.

Data attributes: `data-active`, `data-disabled`, `data-label`, `data-slot` (`select-item`, `select-item-text`), `data-value`.

### Select.Trigger

The button that opens the list. Its children are the placeholder; once an item is selected it shows that item's label instead, or whatever `renderValue` returns. Takes every HTML attribute. Supports `asChild`.

- `renderValue`: `(value: string, label: string) => ReactNode`. Custom content for the selected value, called with the value and the item's label. Use it to show something shorter than the item, or add an icon or swatch.
- `placeholder`: `boolean`. Marks the trigger as showing placeholder content (sets data-placeholder for styling). Default: `false`.
- `disabled`: `boolean`. Disables the trigger. Default: `false`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-placeholder`, `data-readonly`, `data-slot` (`select-trigger`), `data-state` (`closed`, `open`).

### Select.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`. Keep the portal (and content) mounted while closed, e.g. for exit animations.
- `container`: `HTMLElement | null`. Element to portal into. Defaults to the Theme's portal root, then the Theme container, then `document.body`.
- `root`: `HTMLElement | ShadowRoot | MutableRefObject<HTMLElement | ShadowRoot | null> | null`. Specifies the root node the portal container will be appended to.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### Select.Backdrop

A layer under the open list, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the list like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`select-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### Select.Group

Takes every `div` attribute.

Data attributes: `data-slot` (`select-group`).

### Select.GroupLabel

A heading inside a Group. The group gets role="group" and is named by it. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`select-label`).

### Select.Separator

A divider between options or groups, hidden from assistive technology. Takes every `div` attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`select-separator`).

### Select.Value

Inside Select.Trigger: shows the selected label or a placeholder, and lets the trigger keep its own children (icons, prefixes). Takes every `span` attribute. Supports `asChild`.

- `children`: `(value: string, label: string) => ReactNode`. Custom display from the selected value and label.
- `placeholder`: `ReactNode`. Shown while nothing is selected; the element gets data-placeholder.

Data attributes: `data-placeholder`, `data-slot` (`select-value`).

### Select.Label

Takes every `label` attribute.

Data attributes: `data-slot` (`select-label`).

### Select.Icon

A decorative chevron inside Select.Trigger that replaces the built-in caret; hidden from screen readers. Takes every `span` attribute. Supports `asChild`.

Data attributes: `data-slot` (`select-icon`).

### Select.Indicator

Takes every `div` attribute.

Data attributes: `data-slot` (`select-item-indicator`).

### Select.ItemText

Marks an item's text. When an item has one, only that text is its label: the trigger shows it and typeahead matches it, while the item can also hold a description or a badge. Takes every `span` attribute.

Data attributes: `data-slot` (`select-item-text`).

### Select.ItemIndicator

Renders only in the selected item and shows a check mark or its children. Carries data-state and data-selected. Takes every `span` attribute.

- `keepMounted`: `boolean`. Keep the indicator in the DOM when its item isn't selected (to hold its space, or animate it). Default: `false`.

Data attributes: `data-checked`, `data-selected`, `data-slot` (`select-item-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### Select.ScrollUpArrow

Place them first and last inside Select.Content. Each shows only while the list can scroll that way, sticks to that edge, and scrolls the list while the pointer rests on it. Hidden from assistive technology. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the arrow rendered (hidden) while the list can't scroll that way. Default: `false`.

Data attributes: `data-direction`, `data-visible`.

### Select.ScrollDownArrow

Place them first and last inside Select.Content. Each shows only while the list can scroll that way, sticks to that edge, and scrolls the list while the pointer rests on it. Hidden from assistive technology. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the arrow rendered (hidden) while the list can't scroll that way. Default: `false`.

Data attributes: `data-direction`, `data-visible`.

## Keyboard

- `Enter`: Opens the select when closed, or selects the highlighted item when the listbox is open.
- `Space`: Opens the select when closed, or selects the highlighted item when the listbox is open.
- `ArrowDown`: Moves focus to the next item in the listbox.
- `ArrowUp`: Moves focus to the previous item in the listbox.
- `Escape`: Closes the listbox without changing the current value.

## Types

```ts
type OpenChangeDetails = {
    reason: OpenChangeReason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current open state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

type OpenChangeReason = 'trigger-press' | 'trigger-hover' | 'trigger-focus' | 'outside-press' | 'escape-key' | 'focus-out' | 'close-press' | 'item-press' | 'list-navigation' | 'imperative-action' | 'none';

type PopupActions = {
    /** Closes the popup, with reason `'imperative-action'`. Exit animations still play. */
    close: () => void;
};

type FinalFocus = boolean | RefObject<HTMLElement | null> | (() => HTMLElement | boolean | null | void);

type Boundary = Element | null;

type CollisionPadding = number | Partial<Record<Side, number>>;

type Side = 'top' | 'right' | 'bottom' | 'left';

type ComboboxItemsLabels = Record<string, string> | ReadonlyArray<{
    value: string;
    label: string;
}>;

type FloatingAnchor = Element | VirtualElement | RefObject<Element | VirtualElement | null> | (() => Element | VirtualElement | null) | null;

type CollisionAvoidance = {
    side?: 'flip' | 'shift' | 'none';
    align?: 'flip' | 'shift' | 'none';
    fallbackAxisSide?: 'start' | 'end' | 'none';
};
```
