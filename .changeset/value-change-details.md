---
"@radui/ui": minor
---

Value callbacks now say why the value changed, and can stop it. `onValueChange` on Accordion, Autocomplete, CheckboxGroup, Combobox, NumberField, OTPField, RadioGroup, Select, Slider, TabNav, Tabs, ToggleGroup, `Toolbar.ToggleGroup` and the menus' `RadioGroup`, `onCheckedChange` on Checkbox, Switch and the menus' `CheckboxItem`, `onPressedChange` on Toggle, `onInputValueChange` on Select and Combobox, and `onOpenChange` on Collapsible get details as a second argument: the `reason` (`item-press`, `keyboard`, `input-change`, `clear-press`, `form-reset`...), the DOM `event`, and `cancel()` to keep the current value.

As with `onOpenChange`, only handlers that take a second parameter receive them; one-parameter handlers are called exactly as before. In TypeScript, a wrapper that calls one of these props itself now has to pass the details on.

`onValueCommit` on NumberField and Slider gets the `reason` and `event` in the same way.
