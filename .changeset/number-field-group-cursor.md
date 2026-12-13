---
"@radui/ui": minor
---

`NumberField` has two new parts. `NumberField.Group` wraps the input and the stepper buttons in a `role="group"` element with the field's state attributes, so the three can be styled as one control. `NumberField.ScrubAreaCursor`, placed inside `NumberField.ScrubArea`, draws a custom cursor while scrubbing; with it, the scrub area locks the pointer so a long drag never stops at the screen edge (not in Safari, where the lock notice shifts the page). `NumberField.Root` and `NumberField.Group` now carry `data-scrubbing` while the value is being scrubbed.

In the browser the scrub area no longer throws when it captures the pointer while a pointer lock is pending; it captures only when no lock is used or the lock is refused.
