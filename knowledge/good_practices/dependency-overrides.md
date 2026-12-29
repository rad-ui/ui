# Dependency overrides

`overrides` in the root `package.json` force a transitive dependency onto a version its parent does not ask for. Add one only when no release of the parent has the fix, and record it here. They affect this repo's installs only, never people who install `@radui/ui`.

| Override | Why | Remove when |
| --- | --- | --- |
| `eslint-config-standard` > `eslint` | It asks for ESLint 8; the repo uses 9. Not a security override. | The config accepts ESLint 9. |
| `fork-ts-checker-webpack-plugin` > `minimatch` | 9.2.4 (latest) asks for minimatch 9; the fix is in 11.0.8. | It asks for minimatch 11.0.8+, or Storybook drops it. |
| `webpack-dev-middleware` | `@storybook/builder-webpack5` 10 asks for 6.x, which has no fix. | The repo moves to Storybook 11, which uses 8.3+. |
| `css-what`, `domutils` | Pulled in by css-select 4 through `html-webpack-plugin` > `pretty-error` > `renderkid`, and through `rollup-plugin-postcss` > `cssnano` 5 > `svgo` 2. No parent has a release on a fixed version. The fixed versions are ESM-only, so tooling needs Node 20.19+ or 22.12+. | Both chains are gone. |
| `@jest/reporters`, `jest-config`, `jest-runtime` > `glob` | Jest 30.3 asks for glob 10, and 30.5 for glob 13; both use a vulnerable minimatch. | Jest asks for glob 14.0.8+. |

After removing one, run `npm install` and check that `npm audit` stays clean for that package.
