---
"@radui/ui": patch
---

- Theme: warns in development when the default theme stylesheet is loaded but `classNamespace` is missing, which leaves every component unstyled.
- Table: `aria-label`, `aria-labelledby` and `aria-describedby` on `Table.Root` now name the table instead of the wrapper around it, unless the wrapper has its own `role`. Column headers get `scope="col"`.
