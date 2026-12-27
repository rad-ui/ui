# Building UI with @radui/ui

For code that uses the published library: docs demos, showcases, example apps.

1. Read `docs/public/llms/<component>.md` for each component before you write. It lists the parts, props, data attributes and keyboard behaviour of the version the docs run on. Part and prop names differ from Radix, Base UI and shadcn/ui.
2. Follow the setup, composition and state rules in `docs/scripts/agent-docs/rules.md`.
3. Check what you wrote: `node evals/check-examples.mjs --only <component>` type-checks, renders and runs axe on the examples a docs page shows.

The reference is generated. To change it, edit the docs page, the types in `src/` (they show up after a release) or `docs/scripts/agent-docs/`, then run `pnpm llms:build` in `docs/`. After editing `docs/registry/`, run `pnpm registry:build`. CI fails when the committed output is out of date.
