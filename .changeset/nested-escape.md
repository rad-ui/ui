---
"@radui/ui": patch
---

Escape closes a popup that is open inside a `Dialog`, `AlertDialog`, `Drawer` or `Popover` even when focus is on the outer one. Before, nothing closed, most often in Safari on a Mac, where clicking a button doesn't focus it.
