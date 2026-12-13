---
"@radui/ui": minor
---

New `Drawer.VirtualKeyboardProvider`, for sheets with text fields on phones. Inside it, while an on-screen keyboard covers part of the page, `Drawer.Content` gets `--drawer-keyboard-inset` (the covered height; use `var(--drawer-keyboard-inset, 0px)`) and `data-keyboard-open`, and the focused field is scrolled back into view. Drawers outside the provider are unchanged.
