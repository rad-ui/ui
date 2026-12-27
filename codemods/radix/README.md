# Radix UI to Rad UI

Rewrites a React codebase from Radix Primitives (`@radix-ui/react-*` and `radix-ui`) to `@radui/ui`, including component files copied from shadcn/ui.

**Status: not published.** The code it writes needs a release of `@radui/ui` after 1.3.0. It uses parts and props that 1.3.0 doesn't have, and adds `"@radui/ui": "^1.4.0"` to `package.json`. To move by hand today, read [Migrating from Radix UI](../../docs/app/docs/guides/migrating-from-radix/content.mdx).

## Run it

It needs Node 20 or later.

```bash
cd codemods/radix
npm install
npm run build
node dist/cli.js ../../../my-app --dry
```

| Option | What it does |
| --- | --- |
| `--dry` | Reports what would change and writes nothing |
| `--diff` | With `--dry`, also prints the new text of each file |
| `--json <file>` | Writes the report as JSON |
| `--force` | Runs even when the directory has uncommitted changes or isn't in git |

Then:

1. Install packages.
2. Search for `TODO(rad-ui)` and decide each one.
3. Run your type check. What it finds is also for you to fix.
4. Run your formatter. The tool keeps your formatting, but some lines get longer.
5. Try each popup with mouse and keyboard.

A second run changes nothing.

## What it does

- Rewrites namespace, named, aliased and default imports, and `import * as Radix from 'radix-ui'`.
- Renames parts, props, types and CSS variables, in scripts and stylesheets.
- Follows your own components. If `TooltipContent` in `components/ui` passes its props to Radix, the props where you use it are updated too, through re-exports and path aliases.
- Writes out Radix's defaults where Rad UI's are different, so behaviour stays the same.
- Moves the packages in `package.json`, also when a monorepo lists them at the root. Your lockfile is up to your package manager.

It leaves alone:

- **Primitives without an equivalent**, such as Toast and Form. They stay on Radix and are in the report.
- **A primitive it can't fully follow**, for example when the namespace is stored in an object or loaded with `import()`. A Radix part doesn't work in a Rad UI Root, so then the whole primitive stays on Radix, in every file.
- Radix inside your dependencies, such as `cmdk` and `vaul`. They work next to Rad UI.

When a prop has no counterpart, a comment with the original text takes its place:

```tsx
<HoverCard.Content /* TODO(rad-ui): use `collisionAvoidance` in Rad UI. Was: avoidCollisions={false} */>
```

## Behaviour that stays different

The report repeats these for the primitives you use.

- **Menus:** items are `button`s, not `div`s. Arrow keys wrap around at the ends.
- **Select:** with nothing selected, the list opens under the trigger, also where Radix opens it over the trigger. Typing on a closed Select doesn't pick an option.
- **NavigationMenu:** renders `div`s, not a `ul` with `li`s, and has no `data-motion`, so panels don't slide in from the side.
- **ToggleGroup** with `type="single"` is announced as toggle buttons, not radio buttons.
- **Slider:** the size of the thumb is read from a `size-4` or `w-4` class on it. Set `--rad-slider-thumb-size` on the Root for any other way of sizing it; the default is 20px.
- **ScrollArea:** a scrollbar that isn't needed stays in the page, hidden.
- **Dialog and Popover:** a text field that gets focus on open doesn't have its text selected.
- Near the edge of the window, menus and popovers may align to the other side of the trigger, where Radix shifts them.

## How well it works

Tested in December 2026 against a build of this branch, on public code:

| Code | Files changed | Need no hand work | What's left |
| --- | --- | --- | --- |
| shadcn/ui: every component file (current, Tailwind 4 and older versions) and 610 examples | 156 | 156 | Toast stays on Radix |
| [taxonomy](https://github.com/shadcn-ui/taxonomy) | 27 | 27 | Toast stays on Radix |
| [chatbot-ui](https://github.com/mckaywrigley/chatbot-ui) | 32 | 32 | Toast stays on Radix |
| [documenso](https://github.com/documenso/documenso) | 100 | 100 | Toast stays on Radix |
| [langfuse](https://github.com/langfuse/langfuse) | 76 | 70 | 10 files by hand, 4 of them files the tool didn't change |
| [excalidraw](https://github.com/excalidraw/excalidraw) | 26 | 23 | 3 files and a stylesheet by hand |

"Need no hand work" means no TODO and no new type error. In the five apps that is 252 of 261 files (97%).

What this does and doesn't say:

- The apps were only type-checked, not run. For langfuse and documenso the check covered the changed files and what they import, without the types that their build generates, so it can miss mistakes.
- taxonomy needed `"moduleResolution": "bundler"` and TypeScript 5 first. The report says so when it applies.
- The shadcn/ui examples were rendered in Chromium before and after. 598 of 610 look the same. The others have a spinner that was caught at another moment, or a slider thumb a few pixels off.
- 34 scripted checks with mouse and keyboard ran on both versions. 27 gave the same result. The one that users will notice is typing on a closed Select.
- The older shadcn/ui files (`forwardRef`, `@radix-ui/react-*`) were type-checked, not rendered.

## What Rad UI lacks

What got in the way in those five apps, most frequent first:

1. **A Toast with `open` on each toast.** 3 apps, about 500 `toast()` calls. The one component file stays on Radix.
2. **Typing on a closed Select.** 3 apps, 146 Selects. Radix picks the matching option.
3. **`data-motion` on NavigationMenu panels.** 3 apps, 24 classes that now do nothing.
4. **Types: `type` is optional on a single Accordion.** 3 places in 1 app that extract the type with `{ type: "single" }`.
5. **`onEscapeKeyDown`, `onPointerDownOutside` and `onCloseAutoFocus` on `Select.Content`.** 3 props in 1 file.
6. **`virtualRef` on `Popover.Anchor`.** 2 places in 1 app. Rad UI has `anchor` on `Popover.Content`.
7. **Types: `onSelect` on menu items gets a React event.** 2 handlers in 1 app are typed for a DOM `Event`.
8. **Types: menu items are buttons.** 1 component typed as a `div`.
9. **Types: a Slider's value is always `number | number[]`.** 1 component.
10. **Types: `onValueChange` on Select takes no handler for a union of strings.** 1 component. The tool adds a cast where the function is written in place.
11. **`"indeterminate"` on menu checkbox items.** 1 component.
12. **DismissableLayer.** 1 file.


## Work on it

```bash
npm test            # fixtures and CLI tests; the type check needs `npm run build:rollup` in the root first
UPDATE=1 npm test   # rewrite the expected output after a change on purpose, then read the diff
npm run check:types
```

- `src/mapping.ts` says what each part and prop becomes. Start there.
- `src/analyze.ts` finds the imports and the components that wrap Radix parts.
- `src/transform.ts` and `src/values.ts` make the edits, as text changes on the original file.
- `test/fixtures/` has the input and output for every primitive.
