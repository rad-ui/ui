---
"@radui/ui": minor
---

`openOnHover` (with `delay` and `closeDelay`) now works on `Popover.Trigger` with a `handle`. Before, detached triggers ignored it. A hovered trigger opens the shared popover after its delay. Moving to another hover trigger hands the popover over without closing it, and leaving it closes after the close delay (the pointer can still cross into the popover). Each trigger keeps its own settings.
