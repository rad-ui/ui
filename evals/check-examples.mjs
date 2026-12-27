#!/usr/bin/env node
// Every example the docs publish (and the agent reference copies) must
// type-check in strict mode, render without a React or library warning, and
// pass axe with the default theme. Anatomies are outlines with empty parts, so
// they are only type-checked and rendered.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { audit, launch, openPage, usePreinstalledChromium } from './lib/browser.mjs';
import { bundle } from './lib/bundle.mjs';
import { typecheck } from './lib/typecheck.mjs';
import { createWorkspace, repoRoot } from './lib/workspace.mjs';

const { values } = parseArgs({ options: { only: { type: 'string' }, against: { type: 'string', default: 'published' } } });
const componentsRoot = path.join(repoRoot, 'docs', 'app', 'docs', 'components');

// Needs a router, so it can only be type-checked.
const TYPES_ONLY = new Set(['scroll-area/docs/full-page.tsx']);

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
});

// A page shows a file's code by reading it in codeUsage; other .tsx files are the site's own demos.
const SHOWN = /getSourceCodeFromPath\(\s*['"`]docs\/app\/docs\/components\/([^'"`]+\.tsx)['"`]/g;
const examples = [...new Set(walk(componentsRoot)
    .filter((file) => /codeusage\.\w+$/i.test(file))
    .flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(SHOWN)]
        .map(([, example]) => example.replace(/^\$\{\w+\}/, path.relative(componentsRoot, file).split(path.sep)[0]))))]
    .filter((file) => !values.only || file.includes(values.only))
    .sort();

usePreinstalledChromium();
const workspace = createWorkspace(values.against);
const browser = await launch();
const failures = [];
try {
    const copies = new Map(examples.map((example) => {
        const copy = path.join(workspace.directory, example.replaceAll('/', '__'));
        fs.copyFileSync(path.join(componentsRoot, example), copy);
        return [example, copy];
    }));
    const typeErrors = typecheck([...copies.values()], workspace);

    for (const [example, copy] of copies) {
        const problems = typeErrors.get(copy).map((problem) => `types: ${problem}`);
        if (!TYPES_ONLY.has(example)) {
            const isAnatomy = /anatomy/i.test(example);
            try {
                const { context, page, errors } = await openPage(browser, await bundle(copy, workspace));
                problems.push(...new Set(errors.map((error) => `renders: ${error}`)));
                if (!isAnatomy) problems.push(...(await audit(page))
                    // Tailwind isn't loaded here, so the examples' own spacing between controls is missing.
                    .filter((problem) => !problem.startsWith('target-size'))
                    .map((problem) => `axe: ${problem}`));
                await context.close();
            } catch (error) {
                problems.push(`renders: ${error.message}`);
            }
        }
        if (problems.length) failures.push(`${example}\n${problems.map((problem) => `    ${problem}`).join('\n')}`);
    }
} finally {
    await browser.close();
    workspace.remove();
}

if (failures.length) {
    console.error(`${failures.length} of ${examples.length} examples have problems:\n\n${failures.join('\n')}`);
    process.exit(1);
}
console.log(`All ${examples.length} docs examples type-check and render without warnings against @radui/ui ${workspace.version}.`);
