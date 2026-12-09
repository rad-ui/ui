---
"@radui/ui": minor
---

`Select` has two new item parts. `Select.ItemText` marks an item's text: when an item has one, only that text is its label, so the trigger shows "Pro" rather than "ProFor small teams" and typeahead matches it, while the item can hold a description or a badge. `Select.ItemIndicator` renders only in the selected item (or in every item with `keepMounted`), shows a check mark or its children, and carries `data-state`/`data-selected`. `Select.Indicator` is unchanged.
