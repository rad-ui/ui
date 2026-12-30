---
"@radui/ui": minor
---

New in preview: `Calendar`, `DateField` and `DatePicker`, for one date or a range. The API may still change.

- `Calendar`: arrow, Home/End and Page Up/Down keys, `min`/`max`, unavailable dates, several months, month and year selects, ranges with a preview.
- `DateField`: day, month and year segments in the locale's order, with typing, arrows, paste and clearing.
- `DatePicker`: both together in a popover, with `Field` and `Form` support.

Dates are plain `YYYY-MM-DD` strings, so they don't shift between time zones. `dateToISO` and `isoToDate` convert from and to a JavaScript `Date`. Names, digits, the first day of the week and right-to-left layout follow the locale. No new dependencies.
