import fs from 'node:fs';
import path from 'node:path';
import { bundle } from './bundle.mjs';
import { audit, expectWithin, openPage } from './browser.mjs';
import { typecheck } from './typecheck.mjs';

export const STAGES = ['types', 'renders', 'axe', 'behaviour'];

// Playwright colours its messages for a terminal.
const plain = (error) => String(error?.message ?? error).replace(/\u001b\[\d+m/g, '').split('\n').filter((line) => line.trim()).slice(0, 6).join('\n');

/**
 * Grades solutions, each `{ task, source }`, and returns one result per
 * solution: `{ id, passed, stages: { types, renders, axe, behaviour } }`, where
 * a stage is `{ passed, problems }` or null when it could not run.
 */
export const grade = async (solutions, { workspace, browser, onResult = () => {} }) => {
    const files = solutions.map(({ task, source }, index) => {
        const file = path.join(workspace.directory, `${String(index).padStart(3, '0')}-${task.id}.tsx`);
        fs.writeFileSync(file, source);
        return file;
    });
    const typeErrors = typecheck(files, workspace);

    const results = [];
    for (const [index, { task }] of solutions.entries()) {
        const result = await gradeOne(task, files[index], typeErrors.get(files[index]), { workspace, browser });
        results.push(result);
        onResult(result);
    }
    return results;
};

const stage = (problems) => ({ passed: problems.length === 0, problems });

const gradeOne = async (task, file, typeErrors, { workspace, browser }) => {
    // Type errors don't stop the rest: what a wrong prop does at runtime is worth knowing.
    const stages = { types: stage(typeErrors), renders: null, axe: null, behaviour: null };
    const finish = () => ({ id: task.id, passed: STAGES.every((name) => stages[name]?.passed), stages });

    let html;
    try {
        html = await bundle(file, workspace, { theme: task.theme });
    } catch (error) {
        stages.renders = stage([plain(error)]);
        return finish();
    }

    const { context, page, errors } = await openPage(browser, html, { viewport: task.viewport });
    const axeProblems = [];
    const auditState = async (label) => axeProblems.push(...(await audit(page)).map((problem) => `${label}: ${problem}`));
    try {
        const isEmpty = await page.locator('#root').evaluate((root) => root.innerText.trim() === '' && !root.querySelector('input, button, img, svg'));
        if (isEmpty) errors.push('The page is empty.');
        if (!errors.some((error) => error.startsWith('Uncaught')) && !isEmpty) {
            await auditState('at rest');
            // The check audits the states it reaches (`await audit('dialog open')`), where most violations are.
            try {
                await task.check({ page, context, expect: expectWithin, audit: auditState });
                stages.behaviour = stage([]);
            } catch (error) {
                stages.behaviour = stage([plain(error)]);
            }
            stages.axe = stage([...new Set(axeProblems)]);
        }
        stages.renders = stage([...new Set(errors)]);
    } finally {
        await context.close();
    }
    return finish();
};
