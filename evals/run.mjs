#!/usr/bin/env node
// Grades generated solutions. It never calls a model: write the prompts out,
// run them wherever you like, and point this at the answers.
//
//   node evals/run.mjs prompts --out <dir> [--context none|components|full]
//   node evals/run.mjs grade --input <dir> [--json <file>] [--task <id>,…] [--against published|local]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { launch, usePreinstalledChromium } from './lib/browser.mjs';
import { STAGES, grade } from './lib/grade.mjs';
import { writePrompts } from './lib/prompts.mjs';
import { extractSource } from './lib/extract-source.mjs';
import { loadTasks } from './lib/tasks.mjs';
import { createWorkspace } from './lib/workspace.mjs';

const { positionals: [command], values } = parseArgs({
    allowPositionals: true,
    options: {
        input: { type: 'string' },
        out: { type: 'string' },
        json: { type: 'string' },
        task: { type: 'string' },
        context: { type: 'string', default: 'components' },
        against: { type: 'string', default: 'published' }
    }
});

const readSolution = (directory, id) => {
    for (const name of [`${id}.tsx`, `${id}.md`, `${id}.txt`]) {
        const file = path.join(directory, name);
        if (fs.existsSync(file)) return extractSource(fs.readFileSync(file, 'utf8'), name.endsWith('.tsx'));
    }
    return null;
};

const runGrade = async (tasks) => {
    if (!values.input) throw new Error('Pass --input <dir> with one <task-id>.tsx (or .md) per task.');
    const solutions = [];
    const missing = [];
    for (const task of tasks) {
        const source = readSolution(values.input, task.id);
        if (source === null) missing.push(task.id);
        else solutions.push({ task, source });
    }
    if (!solutions.length) throw new Error(`No solutions in ${values.input}. Expected files such as ${tasks[0].id}.tsx.`);

    usePreinstalledChromium();
    const workspace = createWorkspace(values.against);
    const browser = await launch();
    try {
        const mark = (stage) => stage === null ? '-' : stage.passed ? 'pass' : 'FAIL';
        console.log(`Grading ${solutions.length} solutions against @radui/ui ${workspace.version} (${values.against})\n`);
        console.log(['task'.padEnd(26), ...STAGES.map((name) => name.padEnd(10))].join(''));
        const results = await grade(solutions, {
            workspace,
            browser,
            onResult: (result) => {
                console.log([result.id.padEnd(26), ...STAGES.map((name) => mark(result.stages[name]).padEnd(10))].join(''));
                for (const name of STAGES) result.stages[name]?.problems.slice(0, 4).forEach((problem) => console.log(`    ${name}: ${problem.replaceAll('\n', '\n      ')}`));
            }
        });
        const passed = results.filter((result) => result.passed).length;
        console.log(`\n${passed} of ${tasks.length} tasks passed${missing.length ? ` (no answer for: ${missing.join(', ')})` : ''}.`);
        if (values.json) {
            fs.writeFileSync(values.json, `${JSON.stringify({ library: workspace.version, against: values.against, tasks: tasks.length, passed, missing, results }, null, 2)}\n`);
        }
    } finally {
        await browser.close();
        workspace.remove();
    }
};

try {
    const tasks = await loadTasks(values.task?.split(','));
    if (command === 'grade') await runGrade(tasks);
    else if (command === 'prompts') writePrompts(tasks, { directory: values.out, context: values.context });
    else throw new Error('Usage: node evals/run.mjs prompts --out <dir> | grade --input <dir>');
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
