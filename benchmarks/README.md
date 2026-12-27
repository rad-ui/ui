# Benchmarks

Compares `@radui/ui` with Radix (`radix-ui`), Base UI (`@base-ui/react`) and React Aria Components. The results are published as they are, also where Rad UI loses: [results/REPORT.md](results/REPORT.md). This folder has its own `package.json` with exact versions and isn't part of the published package.

## Run it

```bash
npm ci
npx playwright install chromium   # or set CHROMIUM_PATH to a Chromium you have
npm run bench                     # everything, about 45 minutes
```

Each part also runs on its own: `npm run size`, `install-cost`, `commits`, `a11y`, `runtime`, then `npm run report`. `ROUNDS=2 npm run runtime` is a quick try, and its numbers are too noisy to publish. The file is written after each round, and `RESUME=1` goes on after an interruption. Close other programs before a real run.

The [Benchmarks workflow](../.github/workflows/benchmarks.yml) runs every week and on demand. It uploads the results as an artifact and commits nothing. Timings from its shared machines vary from run to run, so compare libraries within one run, not runs with each other.

### Measure a change before it is published

By default Rad UI comes from npm, like the others. With `LOCAL=1` the build in this checkout is measured next to it, as one more column:

```bash
npm run build:rollup:process      # in the repo root, after npm install
npm run prepare:local             # here: packs that build the way npm would publish it
LOCAL=1 npm run bench
```

## What is compared

The exact versions are in `package.json`. Every library implements the same fixtures in `src/<library>/` with the same content, features and options, and no styles. The harness (`src/harness.tsx`) opens, updates and closes them through their controlled props, the same way for all.

- **Size:** one esbuild setup for all, React left out, gzip level 9 and Brotli 11.
- **Install:** a fresh `npm install` next to React. Dependencies aren't locked there, because users don't get a lockfile either, so this can change over time.
- **Runtime:** median and spread over many page loads in random order, with warm-up. A difference is only called one when it is larger than the noise (`scripts/stats.mjs`).
- **React commits:** counted through the hook that React DevTools uses, in a separate run.
- **Accessibility:** axe on closed and open states, and one keyboard and ARIA script for all (`scripts/a11y-checks.mjs`).

Where the comparison isn't like for like is listed in [CAVEATS.md](CAVEATS.md) and at the end of the report.

## Accessibility

A failed check can be the test's fault, so each one was repeated by hand in Chromium while looking at the page. What was seen, with the versions in `package.json`:

- **Rad UI, typing on a closed select:** nothing happens, also after the list has been opened and closed once. Radix, Base UI and React Aria select the option.
- **Radix, Arrow Up on a menu button:** the menu stays closed. Arrow Down, Enter and Space work.
- **Base UI, tooltip:** has no `role` and the trigger has no `aria-describedby`. Its docs say to give the trigger an `aria-label` that matches the text instead.
- **React Aria, select:** the trigger is a plain button with `aria-haspopup="listbox"`.
- **Base UI and React Aria, accordion:** arrow keys, Home and End don't move between headers. The APG doesn't list those keys for accordions, so this isn't a fault.

If a new version fails a check, look at the page before believing the script. `ONLY=select npm run a11y` runs one component without writing results.

## Does the package work in a real project?

`npm run consumers` installs Rad UI into fresh projects and uses it there: CommonJS and ES modules in Node, TypeScript, Vite, and Next.js with the App Router, on React 18 and 19. It takes about ten minutes. `LOCAL=1 npm run consumers` does it with the packed local build, which is worth doing before a change to the build is released.

## Update the versions

Change the exact versions in `package.json`, run `npm install`, check that the fixtures still follow each library's docs, and run everything again.
