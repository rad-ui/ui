---
"@radui/ui": minor
---

New `Viewport` part for `Popover`, `HoverCard` and `Tooltip`. Put it inside Content around the children. When one popup is shared by several detached triggers (`handle`) and moves from one trigger to another while open, the old content stays on screen as an inert copy (`[data-previous]`, with `data-ending-style`) while the new content enters (`[data-current]`, with `data-starting-style` for one frame). The viewport carries `data-transitioning` during the swap and `data-activation-direction` (`left`, `right down`, …) so the motion can follow the pointer. The default theme crossfades and nudges the new content from the side the popup came from.

Fixed: pressing another detached trigger while a Popover is open now moves it to that trigger. Before, the press counted as a click outside (and the focus move as focus leaving), so the popover closed first.
