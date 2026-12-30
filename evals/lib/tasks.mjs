import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from './workspace.mjs';

export const tasksDirectory = path.join(repoRoot, 'evals', 'tasks');

/**
 * A task is a folder:
 *   prompt.md       what the model is asked for
 *   check.mjs       `export const components` (what it is about) and a default
 *                   async function that drives the page; it throws to fail
 *   reference.tsx   a solution that passes every stage
 *   broken.tsx      a plausible wrong one; its first line says which stage must
 *                   reject it: `// fails: types | renders | axe | behaviour`
 */
export const loadTasks = async (only) => {
    const ids = fs.readdirSync(tasksDirectory).filter((id) => fs.existsSync(path.join(tasksDirectory, id, 'check.mjs'))).sort();
    const unknown = (only ?? []).filter((id) => !ids.includes(id));
    if (unknown.length) throw new Error(`Unknown task: ${unknown.join(', ')}. Tasks: ${ids.join(', ')}`);

    return Promise.all(ids.filter((id) => !only || only.includes(id)).map(async (id) => {
        const directory = path.join(tasksDirectory, id);
        const { default: check, components, theme = true, viewport } = await import(pathToFileURL(path.join(directory, 'check.mjs')).href);
        return {
            id,
            directory,
            check,
            components,
            theme,
            viewport,
            prompt: fs.readFileSync(path.join(directory, 'prompt.md'), 'utf8').trim()
        };
    }));
};
