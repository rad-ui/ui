// Writes what coding agents read about Rad UI, into public/:
//
//   llms.txt               index of every page, component file and registry item
//   llms-full.txt          the rules plus every component file in one document
//   llms/<component>.md    parts, props, data attributes, keyboard, one example
//
// Everything about components comes from the installed @radui/ui and the docs
// pages (see agent-docs/), so it describes the version the docs run on.
// Runs in `prebuild`. Commit the result; CI runs it with --check and fails if
// the committed files differ.
import fs from 'fs';
import path from 'path';
import { docsNavigationSections } from '../app/docs/docsNavigationSections';
import { components as componentList } from '../app/docs/componentGroups';
import { fxNavigationSections } from '../app/fx/fxNavigationSections';
import { comparisons } from '../app/compare/data';
import { buildReference } from './agent-docs/build-reference.mjs';
import { demoteHeadings, renderComponent } from './agent-docs/render-markdown.mjs';

const BASE_URL = 'https://www.rad-ui.com';
const publicDir = path.join(__dirname, '..', 'public');
const { version } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'node_modules', '@radui', 'ui', 'package.json'), 'utf8'));

// Keyed by version, so an entry disappears once the docs run on a release that fixes it.
const knownIssues = JSON.parse(fs.readFileSync(path.join(__dirname, 'agent-docs', 'known-issues.json'), 'utf8'));
const { reference, problems } = buildReference(componentList, knownIssues[version]);
const isCheck = process.argv.includes('--check');
if (problems.length) {
  // What the package doesn't accept is left out of the output either way, so a
  // build (Vercel, or docs against an unreleased library) goes on; CI doesn't.
  console.error(`The docs and the published @radui/ui ${version} disagree:\n`);
  problems.forEach((problem: string) => console.error(`  ${problem}`));
  console.error('\nFix the docs page (docs/app/docs/components/) and run `pnpm llms:build` again.');
  process.exit(1);
}

const uiRegistry = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'registry', 'ui', 'registry.json'), 'utf8'));
const rules = fs.readFileSync(path.join(__dirname, 'agent-docs', 'rules.md'), 'utf8').trim();
const componentUrl = (slug: string) => `${BASE_URL}/llms/${slug}.md`;

function generateLlmsTxt() {
  let content = `# Rad UI

> Rad UI is a headless React component library (npm: @radui/ui ${version}) focused on accessibility, TypeScript and composition, with an optional theme. This index links a markdown reference for every component.

Read the reference of a component before using it: part names and props differ from Radix, Base UI and shadcn/ui. ${BASE_URL}/llms-full.txt has the setup rules and all references in one file.

## Core
- [Introduction](${BASE_URL}/docs/first-steps/introduction)
- [Installation](${BASE_URL}/docs/first-steps/installation)
- [Usage](${BASE_URL}/docs/first-steps/usage)
- [Changelog](${BASE_URL}/docs/first-steps/changelog)

## Components
${reference.map((component: any) => `- [${component.name}](${componentUrl(component.slug)}): ${component.purpose}`).join('\n')}

`;

  docsNavigationSections.forEach((section: any) => {
    if (section.type === 'CATEGORY') {
      if (section.title === 'First Steps' || section.title === 'Components') {
        return;
      }

      content += `## ${section.title}\n`;
      section.items.forEach((item: any) => {
        if (item.path) {
          content += `- [${item.title}](${BASE_URL}${item.path})\n`;
        }
      });
      content += '\n';
    }
  });

  content += `## Rad UI FX
> Accessible animated components (text effects, backgrounds), installed as source through a shadcn-compatible registry. Each registry item lists its accessibility rules in \`meta.accessibility\`.
`;
  fxNavigationSections.forEach((section: any) => {
    section.items.forEach((item: any) => {
      content += `- [${section.title === 'Getting Started' ? `FX ${item.title}` : item.title}](${BASE_URL}${item.path})\n`;
    });
  });
  content += `- [FX registry index](${BASE_URL}/r/registry.json)

## Styled components (shadcn registry)
> Rad UI components styled with Tailwind and shadcn/ui's colour tokens, installed as source. \`npx shadcn@latest add ${BASE_URL}/r/ui/<name>.json\`
${uiRegistry.items.map((item: any) => `- [${item.title}](${BASE_URL}/r/ui/${item.name}.json): ${item.description}`).join('\n')}
- [Registry index](${BASE_URL}/r/ui/registry.json)

`;

  content += `## Resources
- [GitHub](https://github.com/rad-ui/ui)
- [Playground](${BASE_URL}/playground)
- [Colors](${BASE_URL}/colors)
- [Theme generator](${BASE_URL}/theme-generator): one brand colour to an accessible 12-step accent + gray theme (light and dark, WCAG AA text), exported as --rad-ui-* CSS variables; the theme is encoded in the URL
- [Compare Rad UI with other libraries](${BASE_URL}/compare)
${comparisons.map((item) => `- [Rad UI vs ${item.name}](${BASE_URL}/compare/${item.slug})`).join('\n')}
- [Full AI reference](${BASE_URL}/llms-full.txt)
- [Package facts](${BASE_URL}/package-facts.json)

`;

  return content;
}

function generateLlmsFullTxt() {
  const guides = docsNavigationSections.find((section: any) => section.title === 'Guides')?.items ?? [];

  let content = `# Rad UI Full Reference

Rad UI is an open-source React component library for teams building custom design systems. It focuses on headless behavior, accessibility, composition, TypeScript types, and optional theme styling.

## Package
- npm package: \`@radui/ui\`
- repository: https://github.com/rad-ui/ui
- docs: ${BASE_URL}/docs/first-steps/introduction
- version described here: ${version}
- install command: npm install @radui/ui
- primary import style: import Button from '@radui/ui/Button'
- optional theme CSS: import '@radui/ui/themes/default.css'
- optional theme wrapper: import Theme from '@radui/ui/Theme'

## Rules
${rules}

## Styling Model
- Components can be consumed headlessly and styled by the application.
- The optional default theme provides ready-to-use CSS variables, color scales, and component recipes.
- Per-component imports keep bundles focused.
- Theme color families use a shared numeric scale so surfaces, borders, accents, and text map predictably.

`;

  content += `## Implementation Guides\n`;
  guides.forEach((item: any) => {
    content += `- ${item.title}: ${BASE_URL}${item.path}\n`;
  });

  content += `
## Rad UI FX (animated components)
- Registry index: ${BASE_URL}/r/registry.json
- Install one: npx shadcn@latest add ${BASE_URL}/r/<name>.json (files go to components/fx/)
- Or add \`"registries": { "@rad-ui": "${BASE_URL}/r/{name}.json" }\` to components.json and run npx shadcn@latest add @rad-ui/<name>
- Every item's \`meta.accessibility\` lists rules to keep (visually hidden text, aria-hidden decorative layers, reduced-motion fallbacks). Do not remove them when editing.
- Apps with their own motion setting can set data-rad-fx-motion="reduce" on an ancestor.
${fxNavigationSections.flatMap((section: any) => section.items).map((item: any) => `- ${item.title}: ${BASE_URL}${item.path}`).join('\n')}

## Useful Agent Notes
- Prefer per-component imports such as @radui/ui/Dialog, @radui/ui/Select, and @radui/ui/Button.
- Use the styling and design token guides when integrating with an existing design system.
- Use the accessibility, keyboard interaction, screen reader testing, and mobile touch QA guides for high-confidence implementation checks.
- Building a responsive layout? Follow the mobile layouts guide (${BASE_URL}/docs/guides/mobile-layouts): anything reachable on desktop must stay reachable on a phone (sidebar to Drawer, list then detail, no hover-only controls, 24px minimum touch targets). The showcases at ${BASE_URL}/showcase are working references.
`;

  content += `
# Component reference

One section per component, generated from the types and code of @radui/ui ${version}. The same text is at ${BASE_URL}/llms/<component>.md.

${reference.map((component: any) => demoteHeadings(renderComponent(component, { version, baseUrl: BASE_URL }))).join('\n')}`;

  return content;
}

const outputs = new Map<string, string>([
  ['llms.txt', generateLlmsTxt()],
  ['llms-full.txt', generateLlmsFullTxt()],
  ...reference.map((component: any): [string, string] => [
    `llms/${component.slug}.md`,
    renderComponent(component, { version, baseUrl: BASE_URL })
  ])
]);

const read = (file: string) => {
  const target = path.join(publicDir, file);
  return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
};
const generatedDir = path.join(publicDir, 'llms');
const stale = (fs.existsSync(generatedDir) ? fs.readdirSync(generatedDir) : []).map((file) => `llms/${file}`).filter((file) => !outputs.has(file));

if (isCheck) {
  const outdated = [...stale, ...[...outputs].filter(([file, content]) => read(file) !== content).map(([file]) => file)];
  if (outdated.length) {
    console.error(`Out of date in docs/public/: ${outdated.join(', ')}\nRun \`pnpm llms:build\` in docs/ and commit the result.`);
    process.exit(1);
  }
  console.log(`llms files are up to date with @radui/ui ${version} (${outputs.size} files).`);
} else {
  fs.mkdirSync(generatedDir, { recursive: true });
  stale.forEach((file) => fs.unlinkSync(path.join(publicDir, file)));
  outputs.forEach((content, file) => fs.writeFileSync(path.join(publicDir, file), content, 'utf8'));
  console.log(`Generated ${outputs.size} llms files for @radui/ui ${version}.`);
}
