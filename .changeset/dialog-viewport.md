---
"@radui/ui": minor
---

New `Dialog.Viewport` and `AlertDialog.Viewport`: a container for the content, inside the Portal, that positions the dialog and scrolls when it is taller than the screen, so long dialogs scroll as a whole instead of scrolling inside a clipped box. It carries the dialog's `data-state`, `data-nested`, `data-nested-dialog-open` and transition attributes. A press on the viewport around the dialog closes it like a press outside. The default theme makes it a fixed scroll layer and centres the content in it.
