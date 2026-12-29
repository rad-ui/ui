---
"@radui/ui": minor
---

`Select` and `Combobox` items can hold any value, not just strings: `<Select.Item value={user}>`. `value`, `defaultValue`, `onValueChange`, `onItemHighlighted`, `renderValue`, `Select.Value` / `Combobox.Value` and `Combobox.Chips` then work with that value, and types follow it. `null` means nothing is selected.

- `itemToStringValue` gives the string a value submits with a form. Values with the same string are the same option, so a selected object doesn't have to be the same instance as the item's.
- `itemToStringLabel` gives the text for the trigger and chips.
- `isItemEqualToValue` compares values when their strings aren't enough.

`{ value, label }` objects, numbers and booleans need none of these. String values work exactly as before, including `''` for nothing selected. In `Autocomplete`, picking an item with an object value fills in its text.

Fixed: clicking in `Combobox.Search` closed the list.
