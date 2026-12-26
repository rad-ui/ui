---
"@radui/ui": minor
---

`NumberField` interaction, closer to a native control:

- Pressing a stepper button or the scrub area with the mouse focuses the input, so the arrow keys carry on from there. On touch screens it doesn't, so the keyboard stays closed; a tap steps once, holding repeats, and a finger that moves scrolls the page.
- Shift and Alt/Option work on the stepper buttons (`largeStep`, `smallStep`).
- Stepper buttons without text are named "Increase" and "Decrease" by default.
- With `format`, letters the format can't hold are ignored, pasted text such as "Total: $1,200" keeps its number, full-width digits are understood, and rounding options in `format` (`maximumFractionDigits` and so on) apply to the value when the field is left.
- The wheel leaves pinch zoom and sideways scrolling to the page, and Shift + wheel works where the browser turns it sideways.
- `step="any"` steps by 1 without step validation. `locale` accepts anything `Intl` does. `NumberField.ScrubArea` takes `teleportDistance`, reports one change per movement, and passes a press without a drag on to the label inside it.
- `onValueCommit` fires when someone types back a value they had committed before it was changed from outside.
