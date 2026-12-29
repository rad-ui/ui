---
"@radui/ui": minor
---

New in preview: `DataGrid`, an interactive grid for rows and columns of data. The API may still change. For a static table, keep using `Table`.

- Keyboard navigation as in the ARIA grid pattern, with one tab stop, controls inside cells, and right-to-left.
- Sorting by one or several columns, or by your server with `manualSorting`.
- Row selection by row id: single, multiple, Shift ranges, select all, disabled rows.
- Column resizing by pointer and keyboard, hidden columns, pinned columns and a sticky header.
- Virtualized rows, with a fixed height or measured.
- Empty and loading states.

No new dependencies.
