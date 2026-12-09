---
"@radui/ui": minor
---

New `Backdrop` part on `Popover`, `HoverCard`, `Select`, `Combobox`, `Autocomplete`, `DropdownMenu` (and `Menu`), `ContextMenu`, `Menubar` and `NavigationMenu`: a layer under the open popup for dimming or blurring the page. Place it inside the Portal, before the content. It stays mounted through the popup's exit animation, carries `data-state`, `data-open`/`data-closed`, `data-starting-style` and `data-ending-style`, and pressing it closes the popup like any outside press. Backdrops of popups opened by hover (hover cards, navigation menus, popovers opened with `openOnHover`) let the pointer through. `forceMount` keeps it in the DOM while closed. The default theme gives it a light scrim that fades with the popup.

New `NavigationMenu.Icon`: an `aria-hidden` icon for a trigger (a chevron, say) with the item's `data-state`, so CSS can turn it when the panel opens.
