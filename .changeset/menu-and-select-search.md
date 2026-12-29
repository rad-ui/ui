---
"@radui/ui": minor
---

`DropdownMenu`, `ContextMenu` and `Select` can have a filter input: put `Search`, and optionally `Empty`, directly inside the content.

- Focus stays in the input while the arrow keys move the highlight; Enter picks the highlighted item and Escape closes the menu.
- Submenus can have their own `Search`. The arrow keys go in and out of them, mirrored in RTL.
- A menu's `Search` takes `value`, `onValueChange`, `filter`, `locale` and `autoHighlight`. Items are matched by `label` or their text. A filtered-out checkbox item keeps its state.
- A menu with a `Search` is a dialog that holds the input and the `role="menu"` list, since a menu may only own items. The list has `data-filtering` while there is text.

Fixed: lifting the finger after a long press on `ContextMenu.Trigger` could move focus out of the menu.
