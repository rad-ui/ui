---
"@radui/ui": patch
---

`NumberField` with `format`: fixed stale and misread values while editing.

- After typing, the stepper buttons, the wheel and `NumberField.ScrubArea` now show the new value right away. Before, the input kept the typed text until it lost focus.
- The locale's decimal separator is understood when the format shows no decimals. Typing `12,5` in a German percent field now gives 12.5%, not 125%.
- Numbers written in the locale's own digits (Arabic, Bengali, Marathi, Persian and others) can be edited. Before, the edit was ignored.
- A minus sign after the currency, as in Dutch `€ -12,00`, is kept.
- Percent values no longer pick up floating point noise: `1.1%` is `0.011`.
