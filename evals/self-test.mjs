#!/usr/bin/env node
// Checks the checks: every reference solution must pass, and every broken one
// must be rejected at the stage it names.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { launch, usePreinstalledChromium } from './lib/browser.mjs';
import { STAGES, grade } from './lib/grade.mjs';
import { buildPrompt } from './lib/prompts.mjs';
import { loadTasks } from './lib/tasks.mjs';
import { createWorkspace } from './lib/workspace.mjs';

const { values } = parseArgs({ options: { task: { type: 'string' }, against: { type: 'string', default: 'published' } } });
const tasks = await loadTasks(values.task?.split(','));
const failures = [];

const solutions = tasks.flatMap((task) => ['reference', 'broken'].map((kind) => {
    const source = fs.readFileSync(path.join(task.directory, `${kind}.tsx`), 'utf8');
    const expected = kind === 'broken' ? source.match(/^\/\/ fails: (\w+)/)?.[1] : null;
    if (kind === 'broken' && !STAGES.includes(expected)) failures.push(`${task.id}: broken.tsx must start with "// fails: ${STAGES.join(' | ')}"`);
    return { task, kind, source, expected };
}));
tasks.forEach((task) => buildPrompt(task, 'components'));

usePreinstalledChromium();
const workspace = createWorkspace(values.against);
const browser = await launch();
try {
    console.log(`Checking ${tasks.length} tasks against @radui/ui ${workspace.version} (${values.against})`);
    let index = 0;
    await grade(solutions, {
        workspace,
        browser,
        onResult: (result) => {
            const { kind, expected } = solutions[index++];
            const failed = STAGES.filter((name) => result.stages[name] && !result.stages[name].passed);
            const ok = kind === 'reference' ? result.passed : failed.includes(expected);
            console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${result.id} ${kind}${kind === 'broken' ? ` (rejected by ${failed.join(', ') || 'nothing'})` : ''}`);
            if (ok) return;
            const problems = STAGES.flatMap((name) => (result.stages[name]?.problems ?? []).map((problem) => `    ${name}: ${problem}`));
            failures.push(`${result.id} ${kind}: ${kind === 'reference' ? 'must pass' : `must fail at ${expected}`}\n${problems.join('\n')}`);
        }
    });
} finally {
    await browser.close();
    workspace.remove();
}

if (failures.length) {
    console.error(`\n${failures.join('\n')}`);
    process.exit(1);
}
console.log(`\nAll ${tasks.length} reference solutions pass and all ${tasks.length} broken ones are rejected.`);
