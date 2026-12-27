# Combobox

> A dropdown you can type into to filter the options.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/combobox

```tsx
import Combobox from '@radui/ui/Combobox'
```

Parts: `Combobox.Root`, `Combobox.Content`, `Combobox.Item`, `Combobox.Trigger`, `Combobox.Portal`, `Combobox.Backdrop`, `Combobox.Empty`, `Combobox.Status`, `Combobox.Clear`, `Combobox.Group`, `Combobox.GroupLabel`, `Combobox.Separator`, `Combobox.Indicator`, `Combobox.Search`, `Combobox.Chips`, `Combobox.ItemIndicator`, `Combobox.Value`. Always use the parts: `<Combobox>` on its own is not a component.

## What it does

- Type to filter the list; the filter is replaceable and can match on contains, starts-with or ends-with
- Single or multiple selection, with chips for the selected values
- Renders a native select for form submission, required validation and reset
- Arrow keys move through options, typeahead jumps, Enter selects, Escape closes
- Positions the list like Popover: side, align, collision handling, portal rendering
- items maps values to labels so the trigger can show the selection before the list mounts

## Anatomy

```tsx
import Combobox from "@radui/ui/Combobox"

export default () => {
    return (
        <Combobox.Root>
            <Combobox.Trigger aria-label="Country">Choose a country</Combobox.Trigger>
            <Combobox.Clear />
            <Combobox.Portal>
                <Combobox.Content>
                    <Combobox.Search aria-label="Search countries" />
                    <Combobox.Group>
                        <Combobox.GroupLabel>Asia</Combobox.GroupLabel>
                        <Combobox.Item value="in">India</Combobox.Item>
                    </Combobox.Group>
                    <Combobox.Empty>No countries found</Combobox.Empty>
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    )
}
```

## Example

```tsx
"use client"

import Combobox from "@radui/ui/Combobox"

const ComboboxExample = () => {
    return (
        <Combobox.Root>
            <Combobox.Trigger aria-label="Fruit">
                Select an option
            </Combobox.Trigger>
            <Combobox.Portal>
                <Combobox.Content>
                    <Combobox.Search />
                    <Combobox.Group>
                        <Combobox.Item value="apple">Apple</Combobox.Item>
                        <Combobox.Item value="banana">Banana</Combobox.Item>
                        <Combobox.Item value="cherry">Cherry</Combobox.Item>
                        <Combobox.Item value="grape">Grape</Combobox.Item>
                        <Combobox.Item value="mango">Mango</Combobox.Item>
                    </Combobox.Group>
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    )
}

export default ComboboxExample
```

## API

### Combobox.Root

The root Combobox component. Takes every HTML attribute. Supports `asChild`.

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
- `alignItemWithTrigger`: `boolean`. Open the list over the trigger with the selected option lined up on it, like a native select. Falls back to normal positioning when nothing is selected.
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

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-readonly`, `data-state` (`closed`, `open`).

### Combobox.Content

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-position`, `data-positioned`, `data-side`, `data-slot` (`combobox-backdrop`, `combobox-listbox`), `data-starting-style`, `data-state` (`closed`, `open`).

### Combobox.Item

A single selectable option in the combobox list. Takes every HTML attribute. Supports `asChild`.

- `value` (required): `string`. The value of this option.
- `disabled`: `boolean`. Disables this option. Default: `false`.

Data attributes: `data-active`, `data-disabled`, `data-label`, `data-value`.

### Combobox.Trigger

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-placeholder`, `data-readonly`, `data-state` (`closed`, `open`).

### Combobox.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`. Keep the portal (and content) mounted while closed, e.g. for exit animations.
- `container`: `HTMLElement | null`. Element to portal into. Defaults to the Theme's portal root, then the Theme container, then `document.body`.
- `root`: `HTMLElement | ShadowRoot | MutableRefObject<HTMLElement | ShadowRoot | null> | null`. Specifies the root node the portal container will be appended to.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### Combobox.Backdrop

A layer under the open list, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the list like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`combobox-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### Combobox.Empty

Shown when the typed text matches no option, such as "No results". It's outside the listbox and announced politely. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-empty`, `data-slot` (`combobox-empty`).

### Combobox.Status

Takes every `div` attribute. Supports `asChild`.

- `children`: `ReactNode | ((state: ComboboxStatusState) => ReactNode)`.

Data attributes: `data-count`, `data-slot` (`combobox-status`).

### Combobox.Clear

A button that clears the selection and the typed text, then returns focus to the input. It renders nothing while there's nothing to clear. Takes every `button` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the button rendered (disabled) while there's nothing to clear. Default: `false`.

Data attributes: `data-disabled`, `data-slot` (`combobox-clear`).

### Combobox.Group

Takes every `div` attribute.

### Combobox.GroupLabel

A heading inside a Group. The group gets role="group" and is named by it. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-slot` (`combobox-label`).

### Combobox.Separator

A divider between options or groups, hidden from assistive technology. Takes every `div` attribute. Supports `asChild`.

- `orientation`: `'horizontal' | 'vertical'`.

Data attributes: `data-orientation` (`horizontal`, `vertical`), `data-slot` (`combobox-separator`).

### Combobox.Indicator

Takes every `div` attribute.

### Combobox.Search

Takes every HTML attribute. Supports `asChild`.

### Combobox.Chips

The selected values of a multiple Combobox as removable chips. Place it next to the trigger; Backspace in an empty search removes the last chip. Takes every `div` attribute.

- `children`: `(chip: ComboboxChip) => ReactNode`. Custom chip rendering. Defaults to the label and a remove button.
- `getRemoveLabel`: `(label: string) => string`. Accessible label for each remove button. Defaults to "Remove <label>". Default: `label => `Remove ${label}``.

Data attributes: `data-slot` (`combobox-chip`, `combobox-chip-remove`, `combobox-chips`), `data-value`.

### Combobox.ItemIndicator

Renders only in selected items (every selected item with multiple) and shows a check mark or its children. Carries data-state and data-selected. Takes every `span` attribute.

- `keepMounted`: `boolean`. Keep the indicator in the DOM when its item isn't selected (to hold its space, or animate it). Default: `false`.

Data attributes: `data-checked`, `data-selected`, `data-slot` (`combobox-item-indicator`), `data-state` (`checked`, `unchecked`), `data-unchecked`.

### Combobox.Value

Takes every `span` attribute. Supports `asChild`.

- `children`: `(value: string, label: string) => ReactNode`.
- `placeholder`: `ReactNode`.

Data attributes: `data-placeholder`, `data-slot` (`combobox-value`).

### Functions

- `Combobox.useFilter`: `({ locale, ignoreAccents }?: FilterOptions | undefined) => Filter`. Text matchers for a custom `filter`: `contains`, `startsWith`, `endsWith`.

## Keyboard

- `ArrowDown`: Moves focus from the input into the popup, or to the next available option.
- `ArrowUp`: Moves focus to the previous option while the popup is open.
- `Enter`: Accepts the highlighted option and updates the combobox value.
- `Escape`: Closes the popup and keeps focus on the combobox input.
- `Tab`: Moves focus out of the combobox using the normal page tab order.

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

type ComboboxStatusState = {
    /** Options showing for the current text. */
    count: number;
    /** The typed text. */
    query: string;
};

type ComboboxChip = {
    value: string;
    label: string;
    /** Deselects this value. */
    remove: () => void;
};

type FilterOptions = {
    /** Locale for case folding, such as `'tr'`. Defaults to the runtime's locale. */
    locale?: Intl.LocalesArgument;
    /** Ignore accents, so "cafe" matches "Café". Defaults to true. */
    ignoreAccents?: boolean;
};

type Filter = {
    contains: (text: string, query: string) => boolean;
    startsWith: (text: string, query: string) => boolean;
    endsWith: (text: string, query: string) => boolean;
};
```
