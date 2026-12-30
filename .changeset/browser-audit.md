---
"@radui/ui": patch
---

Fixes from using every component in Chromium, Firefox and WebKit:

- Radio: uncontrolled radios that share a name keep the right one checked, and only the picked radio calls `onChange`.
- Toast: `Toast.Close` and `Toast.Action` get their click with a mouse; `Toast.Viewport` takes a ref and native props.
- Your own handlers no longer replace the component's: `onClick` on Select, Combobox and Autocomplete items, `Tree.Item` and `Minimap.Item`; pointer, mouse and focus handlers on `HoverCard`; pointer and touch handlers on `Drawer.Content` and `Drawer.SwipeZone`; `onClick` and `onKeyDown` on `ContextMenu.Trigger`; `onKeyDown` on Toggle with `asChild`.
- `event.preventDefault()` in your handler now also stops `Dialog.Close`, `Drawer.Close`, `AlertDialog.Cancel` and `Action`, `Toast.Close`, `Collapsible.Trigger`, checkbox group items, and `Command` items and input.
- Dialog and Drawer: a press on the overlay closes once, on the click, and no longer reaches the page under it. The content can sit inside the overlay. A non-modal dialog no longer takes focus back from the control you pressed.
- ContextMenu: links, checkboxes and text fields inside the trigger work.
- Toolbars, toggle groups, tabs, radio groups and other arrow-key groups stay reachable with Tab after their current item is removed or disabled, follow the order on screen, and leave Alt, Ctrl, Cmd and Shift with arrows to the browser.
- RadioGroup and RadioCards: `required` blocks the submit while nothing is picked.
- HoverCard stays open when the pointer moves onto it quickly.
- Escape on a hover card, tooltip, navigation panel or collapsible inside a Dialog closes only that.
- Combobox, Autocomplete and Command: Enter while composing Japanese, Chinese or Korean text picks nothing. Combobox items with their own `style` are filtered out as they should be. Command follows the order on screen when items are added later.
- Menus no longer report closed submenus and sibling menus as closing. NavigationMenu reports a tap once.
- Holding Enter on a Toggle toggles once. OTPField moves on when you type the digit a slot already holds. TextField's reset button follows a form reset.
- Triggers point at a tab panel, collapsible or navigation panel that has its own `id`.
