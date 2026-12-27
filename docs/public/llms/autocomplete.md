# Autocomplete

> A text input with suggestions; the value is what you type.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/autocomplete

```tsx
import Autocomplete from '@radui/ui/Autocomplete'
```

Parts: `Autocomplete.Root`, `Autocomplete.Input`, `Autocomplete.Content`, `Autocomplete.Item`, `Autocomplete.Group`, `Autocomplete.Portal`, `Autocomplete.Backdrop`, `Autocomplete.Empty`, `Autocomplete.Status`, `Autocomplete.Clear`. Always use the parts: `<Autocomplete>` on its own is not a component.

## What it does

- Free-text value: suggestions help but don't restrict what can be typed
- Filters suggestions by what's typed and highlights the first match
- Focus stays in the input; options are reached with aria-activedescendant
- Enter or a click fills in the suggestion; Escape closes and keeps the text

## Anatomy

```tsx
import Autocomplete from "@radui/ui/Autocomplete"

export default () => {
    return (
        <Autocomplete.Root>
            <Autocomplete.Input aria-label="Tag" />
            <Autocomplete.Clear />
            <Autocomplete.Portal>
                <Autocomplete.Content>
                    <Autocomplete.Group>
                        <Autocomplete.Item value="react">react</Autocomplete.Item>
                    </Autocomplete.Group>
                    <Autocomplete.Empty>No matches</Autocomplete.Empty>
                </Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    )
}
```

## Example

```tsx
"use client"

import { useState } from "react"
import Autocomplete from "@radui/ui/Autocomplete"

const CITIES = ["Amsterdam", "Athens", "Bangalore", "Barcelona", "Berlin", "Hyderabad", "Lisbon", "London", "Mumbai", "Paris"]

export default function AutocompleteExample() {
    const [city, setCity] = useState("")

    return (
        <Autocomplete.Root value={city} onValueChange={setCity}>
            <Autocomplete.Input aria-label="City" placeholder="Search cities" />
            <Autocomplete.Portal>
                <Autocomplete.Content>
                    {CITIES.map((name) => (
                        <Autocomplete.Item key={name} value={name}>{name}</Autocomplete.Item>
                    ))}
                </Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    )
}
```

## API

### Autocomplete.Root

Holds the input text and the suggestion list state. Takes every HTML attribute. Supports `asChild`.

- `form`: `string`. `id` of a `<form>` elsewhere in the page that the value submits with.
- `filter`: `((label: string, query: string) => boolean) | null`. Decides whether an option shows for the typed text. Gets the option's label and the text. Defaults to a case- and accent-insensitive "contains". `null` turns filtering off.
- `disabled`: `boolean`. Disables the trigger so the listbox cannot be opened. Default: `false`.
- `name`: `string`.
- `open`: `boolean`. Controlled open state.
- `defaultOpen`: `boolean`. Initial open state (uncontrolled).
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called when the listbox opens or closes; a two-parameter handler also gets details (`reason`, `event`, `cancel()`).
- `onClickOutside`: `() => void`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).
- `modal`: `boolean`. While open, lock page scroll and keep outside presses from reaching the page (they only close the list).
- `finalFocus`: `FinalFocus`. Where focus goes when the list closes: the trigger (default), `false` nowhere, a ref, or a function. Default: `true`.
- `required`: `boolean`. Marks the field as required for native form validation.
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
- `value`: `string`. Controlled input text.
- `defaultValue`: `string`. Initial input text when uncontrolled.
- `onValueChange`: `(value: string) => void`. Called with the input text as the user types or picks a suggestion.
- `autoHighlight`: `boolean | 'always'`. Highlight the first suggestion as you type, so Enter picks it. `'always'` also highlights it when the list opens with no text. Defaults to false: Enter keeps what you typed. Default: `false`.
- `openOnInputClick`: `boolean`. Open the suggestions when the input is clicked. Defaults to false. Default: `false`.
- `submitOnItemClick`: `boolean`. Submit the input's form when a suggestion is picked. Defaults to false. Default: `false`.
- `mode`: `'list' | 'both' | 'inline' | 'none'`. - `list` (default): suggestions are filtered by the text. - `both`: filtered, and the highlighted suggestion previews in the input. - `inline`: not filtered; the highlighted suggestion previews in the input. - `none`: not filtered and no preview, for lists you filter yourself. Default: `'list'`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-readonly`, `data-slot` (`autocomplete-root`), `data-state` (`closed`, `open`).

### Autocomplete.Input

The text input. Typing opens the suggestions; focus stays here while ArrowDown and ArrowUp move through them. Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-slot` (`autocomplete-input`), `data-state` (`closed`, `open`).

### Autocomplete.Content

Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-align`, `data-closed`, `data-ending-style`, `data-open`, `data-position`, `data-positioned`, `data-side`, `data-slot` (`autocomplete-content`), `data-starting-style`, `data-state` (`closed`, `open`).

### Autocomplete.Item

A suggestion. Its value is the text filled in when picked. Takes every HTML attribute. Supports `asChild`.

- `value`: `string`. The text to fill in.
- `disabled`: `boolean`. Skip this suggestion. Default: `false`.

Data attributes: `data-active`, `data-disabled`, `data-label`, `data-slot` (`autocomplete-item`), `data-value`.

### Autocomplete.Group

Takes every `div` attribute.

### Autocomplete.Portal

- `id`: `string`. Optionally selects the node with the id if it exists, or create it and append it to the specified `root` (by default `document.body`).
- `forceMount`: `boolean`. Keep the portal (and content) mounted while closed, e.g. for exit animations.
- `container`: `HTMLElement | null`. Element to portal into. Defaults to the Theme's portal root, then the Theme container, then `document.body`.
- `root`: `HTMLElement | ShadowRoot | MutableRefObject<HTMLElement | ShadowRoot | null> | null`. Specifies the root node the portal container will be appended to.
- `preserveTabOrder`: `boolean`. When using non-modal focus management using `FloatingFocusManager`, this will preserve the tab order context based on the React tree instead of the DOM tree.

### Autocomplete.Backdrop

A layer under the open list, for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the exit animation and carries data-state, data-open/data-closed, data-starting-style and data-ending-style. Pressing it closes the list like any outside press. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the backdrop in the DOM (hidden) while the popup is closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-open`, `data-slot` (`autocomplete-backdrop`), `data-starting-style`, `data-state` (`closed`, `open`).

### Autocomplete.Empty

Shown when the typed text matches no option, such as "No results". It's outside the listbox and announced politely. Takes every `div` attribute. Supports `asChild`.

Data attributes: `data-empty`, `data-slot` (`autocomplete-empty`).

### Autocomplete.Status

Takes every `div` attribute. Supports `asChild`.

- `children`: `ReactNode | ((state: ComboboxStatusState) => ReactNode)`.

Data attributes: `data-count`, `data-slot` (`autocomplete-status`).

### Autocomplete.Clear

A button that clears the selection and the typed text, then returns focus to the input. It renders nothing while there's nothing to clear. Takes every `button` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the button rendered (disabled) while there's nothing to clear. Default: `false`.

Data attributes: `data-disabled`, `data-slot` (`autocomplete-clear`).

### Functions

- `Autocomplete.useFilter`: `({ locale, ignoreAccents }?: FilterOptions | undefined) => Filter`. Text matchers for a custom `filter`: `contains`, `startsWith`, `endsWith`.

## Keyboard

- `ArrowDown`: Opens the suggestions or moves to the next one.
- `ArrowUp`: Moves to the previous suggestion.
- `Enter`: Fills in the highlighted suggestion.
- `Escape`: Closes the suggestions and keeps the text.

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
