---
"@radui/ui": minor
---

New `Slider.Label`: a visible label that names the slider and every thumb, so no `aria-label` is needed on each thumb. A thumb's own `aria-label` (such as "minimum") is read after it ("Price minimum"). With a label, `Slider.Root` becomes a `role="group"` named by it. Clicking the label focuses the first thumb.
