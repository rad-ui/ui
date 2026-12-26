---
"@radui/ui": patch
---

Smaller bundles for components that open popups. `dist` now imports Floating UI and `clsx`, which npm already installs with the package, instead of carrying its own copy of them, and each component brings in only the Floating UI parts it uses. Minified and gzipped without React, `Dialog` goes from 34.0 to 22.0 KiB, `Select` from 41.6 to 36.7 KiB and `Tooltip` from 27.6 to 25.5 KiB. An app that also uses Floating UI itself no longer ships it twice. Nothing changes in the API.
