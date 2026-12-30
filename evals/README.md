# Evaluations

Do coding agents write correct UIs with `@radui/ui`? 24 small tasks, each graded by running the code. Nothing here calls a model or needs a key, and **no model has been run yet, so there are no scores**.

## Grade a model

```bash
(cd docs && pnpm install)          # the published @radui/ui the code runs against
node evals/run.mjs prompts --out /tmp/prompts
# Give each prompt to a model. Save the answers as /tmp/answers/<task-id>.md or .tsx
node evals/run.mjs grade --input /tmp/answers --json /tmp/results.json
```

`--context none` leaves the component reference out of the prompts, `components` (the default) adds the files of the components a task is about, and `full` adds `llms-full.txt`. Comparing `none` with `components` tells you whether the reference helps. `--task a,b` picks tasks. `--against local` grades against `dist/` instead of the published version.

The answers are code from outside: it runs in a headless browser with the network cut off, and is bundled and type-checked, never run in Node. Still, grade answers you don't trust in a container.

## Stages

| Stage | Passes when |
| --- | --- |
| types | it type-checks with an app's strict settings |
| renders | it renders in Chromium without an exception, a React error or a library warning |
| axe | no WCAG 2.2 A or AA violation, at rest and in each state the check opens |
| behaviour | the task's Playwright script passes: roles, names, keyboard, focus, form data |

A task passes when all four do. axe findings that the library itself causes in 1.3.0 are listed in `lib/browser.mjs` and ignored.

## Tasks

Each folder in `tasks/` has `prompt.md`, `check.mjs`, a `reference.tsx` that must pass and a `broken.tsx` with one plausible mistake. The first line of `broken.tsx` names the stage that must reject it. Checks wait for visible results, never for time.

```bash
node evals/self-test.mjs           # every reference passes, every broken one fails where it says
node evals/check-examples.mjs      # the examples and code blocks in the docs
node evals/check-registry.mjs      # the styled components of the shadcn registry
```

All three run in CI (`.github/workflows/agent-docs.yml`).
