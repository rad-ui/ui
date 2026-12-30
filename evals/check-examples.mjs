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

// Code blocks of the guides and code kept in strings are often fragments, so
// they are only type-checked, and only for what they say about the library:
// names and modules a fragment leaves out (`YourApp`, `./actions`) are fine.
const MISSING_CONTEXT = new Set([2304, 2307, 2552, 2503, 18004, 7006, 7031, 7005, 7034, 2741, 2300, 2440, 2448, 2451, 2454]);
const packageDirectory = path.join(repoRoot, 'docs', 'node_modules', '@radui', 'ui', 'dist', 'components');
const componentNames = fs.readdirSync(packageDirectory).map((name) => name.match(/^([A-Z]\w+)\.d\.ts$/)?.[1]).filter(Boolean);

const readFragments = (file) => {
    const text = fs.readFileSync(file, 'utf8');
    const blocks = file.endsWith('.mdx')
        ? [...text.matchAll(/^```(?:tsx|jsx)\b[^\n]*\n([\s\S]*?)^```/gm)]
        : [...text.matchAll(/\bcode: ?`((?:[^`\\$]|\\.)*)`/g)];
    return blocks
        .map((match) => ({ line: text.slice(0, match.index).split('\n').length, code: match[1] }))
        .filter(({ code }) => code.includes('@radui/ui') || componentNames.some((name) => code.includes(`<${name}`)))
        .map(({ line, code }) => {
            // Bare elements between statements get wrapped, so the block parses.
            const statements = code.replaceAll('…', '').split(/\n(?=<[^/]|[^\s<})\]>/])/)
                .map((part) => /^<[^/]/.test(part) ? `void (<>${part}</>);` : part).join('\n');
            const missing = componentNames.filter((name) => new RegExp(`<${name}\\b`).test(code) && !new RegExp(`\\b(import|const|function)\\b[^;\\n]*\\b${name}\\b`).test(code));
            const imports = missing.map((name) => `import ${name} from '@radui/ui/${name}'`).join('\n');
            return { name: `${path.relative(repoRoot, file)}:${line}`, code: `${imports}\n${statements}\nexport {}\n` };
        });
};
const fragments = values.only ? [] : walk(path.join(repoRoot, 'docs', 'app'))
    .filter((file) => /\.mdx$|codeusage\.js$|app\/page\.tsx$/i.test(file))
    .flatMap(readFragments);

/** The first `Tooltip.Root` whose `Tooltip` is a default import, in a file that isn't a client component. */
const usesPartsOnTheServer = (code) => /^\s*['"]use client['"]/.test(code)
    ? null
    : [...code.matchAll(/import (\w+)(?:, \{[^}]*\})? from ['"]@radui\/ui\//g)]
        .map(([, name]) => code.match(new RegExp(`<(${name}\\.\\w+)`))?.[1]).find(Boolean);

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
    const fragmentCopies = new Map(fragments.map((fragment, index) => {
        const copy = path.join(workspace.directory, `fragment-${index}.tsx`);
        fs.writeFileSync(copy, fragment.code);
        return [fragment.name, copy];
    }));
    const typeErrors = typecheck([...copies.values()], workspace);
    const fragmentErrors = typecheck([...fragmentCopies.values()], workspace, { ignore: MISSING_CONTEXT });
    for (const [name, copy] of fragmentCopies) {
        const problems = fragmentErrors.get(copy);
        if (problems.length) failures.push(`${name}\n${problems.map((problem) => `    types: ${problem}`).join('\n')}`);
    }

    for (const [example, copy] of copies) {
        const problems = typeErrors.get(copy).map((problem) => `types: ${problem}`);
        if (!/anatomy/i.test(example)) {
            const part = usesPartsOnTheServer(fs.readFileSync(copy, 'utf8'));
            if (part) problems.push(`needs "use client": in a Server Component ${part} is undefined`);
        }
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
    console.error(`${failures.length} of ${examples.length + fragments.length} examples have problems:\n\n${failures.join('\n')}`);
    process.exit(1);
}
console.log(`All ${examples.length} docs examples type-check and render without warnings, and ${fragments.length} code blocks in guides type-check, against @radui/ui ${workspace.version}.`);
