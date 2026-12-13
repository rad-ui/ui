---
"@radui/ui": minor
---

`Field` now works with `RadioGroup` and `CheckboxGroup`. Inside a `Field.Root`, the group takes the field's `name`, `disabled` and `required`, is labelled by `Field.Label` and described by `Field.Description`, shows the field's invalid state, and drives `data-filled`, `data-dirty`, `data-focused` and `data-touched`. `required` and `validate` run on the group's value (the checked values array for a checkbox group), so a `Form` blocks submit, shows `Field.Error` and focuses the group.

New `Field.Item` wraps one item of the group with its own `Field.Label` and `Field.Description`, which then label and describe that item's control (`RadioGroup.Item`, `CheckboxGroup.Trigger` or `Checkbox`). `disabled` on `Field.Item` disables only that item.

Also fixed: `aria-label`, `aria-labelledby` and `aria-describedby` on `CheckboxGroup.Root` now land on the element with `role="group"`, so the group gets its accessible name.
