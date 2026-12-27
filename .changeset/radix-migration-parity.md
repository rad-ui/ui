---
"@radui/ui": minor
---

Additions that let Radix UI and shadcn/ui code move over with fewer changes. Nothing you use today is renamed or removed.

- DropdownMenu, ContextMenu and Menubar: `Content` takes `side`, `align`, `sideOffset`, `alignOffset`, `collisionBoundary`, `collisionPadding`, `avoidCollisions`, `sticky` and `arrowPadding`. They win over the same props on `Root`.
- Dialog, AlertDialog and the menus: `Content` takes `onEscapeKeyDown`, `onPointerDownOutside`, `onFocusOutside`, `onInteractOutside` and `onCloseAutoFocus`, and the dialogs also take `onOpenAutoFocus`. Calling `event.preventDefault()` keeps the popup open, or leaves focus where it is.
- Popover, Tooltip, HoverCard and the menus set `--rad-ui-floating-available-width`, `--rad-ui-floating-available-height`, `--rad-ui-floating-reference-width`, `--rad-ui-floating-reference-height` and `--rad-ui-floating-transform-origin` on their content, as Select and Combobox do.
- Tooltip: new `Portal` and `Arrow` parts. Without them the tooltip works as before.
- Types: `Dialog.Trigger` and `AlertDialog.Trigger` list the native button props, so `onClick` gets a typed event. `children` is optional on `Menubar.Root`, `Select.Root`, `Combobox.Root` and `Autocomplete.Root`.
- NavigationMenu: new `List` and `Indicator` parts, `asChild` on `Link`, and `value` on `Item` is optional.
- Select: the trigger shows the selected item's label before the list first opens, also when items are inside your own components. It showed the raw value before.
- DropdownMenu, ContextMenu, Select and Combobox `Root`, the menus' `Sub` and `Menubar.Menu` take `wrapper={false}` to render no `div` around their children, as Dialog and Popover do. The parent's flex, grid and child selectors then apply to the trigger. On `NavigationMenu.Root` it puts `className` on the `<nav>`; the items then need a `List`.
- Select and Combobox: `keepChildren` on `Trigger` always shows its children as they are, such as an icon next to a `Value` that is inside your own component. By default the selected label takes their place. `Value` also takes content as `children`.
- Tabs: `List` has `data-orientation`.
- Slider: `data-disabled` is only present on a disabled slider. It was `data-disabled="false"` otherwise, so `[data-disabled]` styles always applied. `Track`, `Range` and `Thumb` have `data-orientation`, and the thumb is positioned without the theme's CSS.
- Popover: `onOpenAutoFocus` can stop `initialFocus` with `event.preventDefault()`. Fixed: `initialFocus`, and a `modal` popover without it, focused the popover itself instead of its first field. An inline `onOpenAutoFocus` or `onCloseAutoFocus` ran again on every render, and `onCloseAutoFocus` also ran before the popover had opened, taking focus to the trigger.
- The events passed to `onOpenAutoFocus`, `onCloseAutoFocus`, `onPointerDownOutside`, `onFocusOutside` and `onInteractOutside` are DOM events now. `target` is the content or the element outside. `originalEvent` stays.
- Checkbox, RadioGroup, Tabs, Accordion and the menus' `RadioGroup` accept change handlers typed for a `boolean` or for your own union of strings. Checkbox no longer lists `null` as a value it passes; it never did.
- Fixed: with `asChild` (and `Slot`), an empty `className`, `style` or event handler on the child removed the one passed down, so `<Button asChild><AlertDialog.Cancel className="" /></Button>` lost its styles.
- Fixed: the thumb of a vertical Slider was upside down, with 0 at the top, while the range and the pointer counted from the bottom.
- Fixed: Accordion and Collapsible panels that start open measured 0 when a child is sized with the panel's height variable.
- Fixed: Popover, Select and Combobox left focus on the trigger when their content had a `transition-duration` for every property, as Tailwind's `duration-100` sets.
