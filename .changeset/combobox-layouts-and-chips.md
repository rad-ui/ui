---
"@radui/ui": minor
---

`Combobox` has new layouts and chip parts:

- `inline` on the Root shows the list in the page instead of a popup. With a `Search` part focus stays in the input; without one the list is a single tab stop.
- `grid` on the Root with `Combobox.Row` lays options out in rows and columns, with grid roles and all four arrow keys, mirrored in RTL. With `virtualized`, set `columns` too. `Autocomplete` has `grid` and `Row` as well.
- `Combobox.Chip` and `Combobox.ChipRemove` build your own chips inside `Combobox.Chips` and keep its keyboard behaviour and labels. `Combobox.Chips` also takes a list of chips instead of a function.
