Setup:
- The optional theme needs both lines: `import '@radui/ui/themes/default.css'` once, and `<Theme classNamespace="rad-ui">` around the app. Without `classNamespace` the components emit no class names and the stylesheet matches nothing. Repeat it on nested `Theme`s.
- `Theme` is dark unless you say otherwise. Pass `appearance="light"`, `"dark"` or `"system"`.
- Import each component from its own path: `import Dialog from '@radui/ui/Dialog'`. Parts are properties: `Dialog.Root`, not `DialogRoot`.
- In Next.js, a file that uses `Dialog.Root` and friends needs `'use client'`. In a Server Component use `import * as Dialog from '@radui/ui/Dialog'`: parts of the default import are undefined there.

Composition:
- Popups (Dialog, AlertDialog, Drawer, Popover, HoverCard, Select, Combobox, Autocomplete and the menus) put `Content` inside `Portal`. `Tooltip` has no Portal part; its Content portals itself. Dialogs also need an `Overlay` before the Content.
- `Select` and `Combobox` triggers show an option's label only if they can see the items. When items come from your own component, pass `items` (`{ value, label }` pairs) to the Root, or the raw value shows until the list has been open.
- `asChild` hands a part's behaviour to its single child element. The child must accept a ref and spread its props. Never nest a `Button` inside a `Trigger` without `asChild`: that is a button in a button.
- Give every dialog a `Title`. Name icon-only buttons, and Select and Combobox triggers without a visible label, with `aria-label`.
- Wrap form controls in `Field.Root` with `Field.Label`, `Field.Control`, `Field.Description` and `Field.Error`. That sets ids, `aria-describedby` and `aria-invalid`. `Field.Control asChild` turns a `TextField` into the control.

State:
- Uncontrolled by default; pass `defaultOpen`, `defaultValue`, `defaultChecked` or `defaultPressed`. Controlled pairs are `open`/`onOpenChange`, `value`/`onValueChange`, `checked`/`onCheckedChange` and `pressed`/`onPressedChange`. The callback gets the value, not an event.
- Style from attributes, not from React state: `[data-state="open"]`, `[data-disabled]`, `[data-highlighted]`. Each component reference lists what every part sets.
- Do not re-implement focus trapping, arrow keys, typeahead, Escape or outside-press handling. The parts do it.
