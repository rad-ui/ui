# Browser audit

Uses every component in `src/components/ui` the way people do, in real browsers. Jest runs in jsdom, which has no layout, pointer capture, focus rules or form validation, so it misses bugs these specs catch.

```bash
npm run test:audit                              # Chromium, Firefox and WebKit
npm run test:audit -- --project=chromium -g Dialog
node e2e/audit/serve.mjs                        # then open http://127.0.0.1:8201/?c=Dialog
```

CI runs it on pull requests (`.github/workflows/browser-audit.yml`).

- `page/fixtures.tsx`: one example per component. A new component needs one; `render.spec.ts` fails without it.
- `page/scenes.tsx`: pages for one bug or combination.
- `page/harness.tsx`: `Part` wraps a component's part. It sets the test id and a ref and, when asked, adds consumer handlers or `asChild`.
- Query string: `c` (fixture), `props` (JSON for its root), `dir=rtl`, `within=dialog|form|fieldset`, `handlers=1`, `asChild=1`.

`inEveryMode` runs a scenario three times: as is, with handlers on every part, and with `asChild` too. Every test also fails on a console error or warning.
