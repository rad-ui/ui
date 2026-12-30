---
"@radui/ui": minor
---

`Combobox`, `Select` and `Autocomplete` stay fast with thousands of options. Set `virtualized` and `items` on the Root and render only the options in view, with any virtualizer:

- `useFilteredItems()` gives the entries of `items` that match the typed text, and `useScrollToHighlighted(scrollToIndex)` calls your virtualizer when keys, typing or opening move the highlight. Both are also on `Combobox`, `Select` and `Autocomplete`.
- Filtering, typeahead, arrow keys, Home and End, labels, form values and "option 12 of 10,000" work for options that aren't rendered. `isItemDisabled` says which entries can't be picked.
- The popup has `data-virtualized`, and `data-empty` while nothing matches.

Fixed: `Enter` right after typing in a slow list could be ignored because the highlight hadn't moved yet. An `onClick` or `onKeyDown` on a `Select`, `Combobox` or `Autocomplete` item stopped it from being picked; call `preventDefault()` in it to do that.
