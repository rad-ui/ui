---
"@radui/ui": patch
---

Select and Combobox triggers keep `renderValue`'s argument types in the published declarations, so the callback no longer has implicitly `any` parameters.
