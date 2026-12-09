---
"@radui/ui": minor
---

New `Slider.Label`: a visible label that names the slider and every thumb, so no `aria-label` is needed on each thumb. A thumb's own `aria-label` (such as "minimum") is read after it ("Price minimum"). With a label, `Slider.Root` becomes a `role="group"` named by it. Clicking the label focuses the first thumb.

Also fixed: pressing `Slider.Value` (or the new label) inside `Slider.Root` no longer moves the nearest thumb to the press point as if the track had been pressed.
