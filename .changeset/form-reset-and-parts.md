---
"@radui/ui": minor
---

`NumberField`, `Slider` and `OTPField` return to their default value when their form resets, like native inputs. Before, they kept the edited value and submitted it.

New options: `disabled` on `Slider.Thumb` locks one thumb while the others move; `openOnHover={false}` on a menu's `Sub` makes the submenu open on click only; `forceMount` on `ScrollArea.Scrollbar` and `Avatar.Image` keeps them rendered when there is nothing to scroll or the image fails.

`Combobox.Chips`: the arrow keys move between chips, Backspace and Delete remove the focused one, and focus goes to the next chip or the trigger instead of being lost. Chips can't be removed while the Combobox is read-only.

Fixed: an `onClick` on `Toggle` stopped it from toggling. Dragging a `Slider` that was covered by a text selection stopped after the first move.
