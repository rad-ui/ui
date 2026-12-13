---
"@radui/ui": minor
---

New `ScrollArea.Content`: wraps the content inside `ScrollArea.Viewport`. It is at least as wide as what it holds (`min-width: fit-content`), so wide content scrolls sideways instead of wrapping, and it carries the root's overflow attributes (`data-has-overflow-x/y`, `data-overflow-{x,y}-{start,end}` and the `--scroll-area-overflow-*` distances) so the content itself can be styled by them.
