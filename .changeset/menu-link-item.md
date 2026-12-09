---
"@radui/ui": minor
---

New `LinkItem` on `DropdownMenu` (and `Menu`), `ContextMenu` and `Menubar`: a menu item that is a link. It renders an `<a>` with the item role and styling, moves and highlights with the arrow keys like any item, and navigates like a normal link (modifier keys open a new tab). The menu stays open by default; set `closeOnClick` for client-side router links. A disabled link item doesn't navigate. Pass `asChild` to use a router's Link element.
