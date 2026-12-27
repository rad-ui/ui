// axe on the closed and open state of each component, and the checklist in a11y-checks.mjs.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { CheckFailed, COMPONENT_CHECKS, createTools } from './a11y-checks.mjs';
import { buildPage, launch, openPage } from './browser.mjs';
import { environment, MEASURED, requireLocal, versionOf, writeResult } from './lib.mjs';

requireLocal();

const only = process.env.ONLY; // e.g. ONLY=select, to look into one component
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const axeSource = fs.readFileSync(axePath, 'utf8');

const runAxe = async(page) => {
    await page.evaluate(axeSource);
    return page.evaluate(async() => {
        const { violations, incomplete } = await window.axe.run(document, { resultTypes: ['violations', 'incomplete'] });
        const slim = (items) => items.map(({ id, impact, tags, help, nodes }) => ({
            id, impact, help, wcag: tags.some((tag) => /^wcag\d+a+$/.test(tag)), nodes: nodes.length, example: nodes[0].html.slice(0, 200)
        }));
        return { violations: slim(violations), incomplete: slim(incomplete) };
    });
};

const browser = await launch();
const results = {};
try {
    for (const [component, { show, checks }] of Object.entries(COMPONENT_CHECKS)) {
        if (only && only !== component) continue;
        results[component] = {};
        for (const library of MEASURED) {
            const script = await buildPage(library, component);
            const inPage = async(action) => {
                const { page, errors, close } = await openPage(browser, script);
                try {
                    await page.getByText('Before', { exact: true }).waitFor();
                    const value = await action(createTools(page), page);
                    if (errors.length) throw new Error(`${library.id} ${component}: ${errors.join('; ')}`);
                    return value;
                } finally {
                    await close();
                }
            };
            const axe = {
                closed: await inPage((t, page) => runAxe(page)),
                open: await inPage(async(t, page) => {
                    await show(t);
                    await page.waitForTimeout(200);
                    return runAxe(page);
                })
            };
            const outcomes = {};
            for (const { id, run } of checks) {
                outcomes[id] = await inPage(async(t) => {
                    try {
                        await run(t);
                        return { pass: true };
                    } catch (error) {
                        // A broken script is not a failed library.
                        if (!(error instanceof CheckFailed)) throw error;
                        return { pass: false, reason: error.message };
                    }
                });
            }
            results[component][library.id] = { axe, checks: outcomes };
            const failed = Object.entries(outcomes).filter(([, { pass }]) => !pass);
            const issues = axe.open.violations.map(({ id, wcag }) => (wcag ? id : `${id} (best practice)`));
            console.log(`${component.padEnd(10)} ${library.id.padEnd(11)} ${checks.length - failed.length}/${checks.length}${issues.length ? `, axe: ${issues.join(', ')}` : ''}`);
            failed.forEach(([id, { reason }]) => console.log(`    ${id}: ${reason}`));
        }
    }
} finally {
    await browser.close();
}
if (!only) {
    writeResult('a11y', {
        environment: environment(),
        axe: JSON.parse(fs.readFileSync(axePath.replace('axe.min.js', 'package.json'), 'utf8')).version,
        versions: Object.fromEntries(MEASURED.map((library) => [library.id, versionOf(library)])),
        checklist: Object.fromEntries(Object.entries(COMPONENT_CHECKS).map(([component, { checks }]) => [component, checks.map(({ id, title, required, note }) => ({ id, title, required, note }))])),
        results
    });
}
