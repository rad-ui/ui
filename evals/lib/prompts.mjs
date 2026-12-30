import fs from 'node:fs';
import path from 'node:path';
import { repoRoot } from './workspace.mjs';

const publicDirectory = path.join(repoRoot, 'docs', 'public');

const INSTRUCTIONS = `Write one TypeScript React file (.tsx) that solves the task below.

- Use components from \`@radui/ui\`, imported per component (\`import Button from '@radui/ui/Button'\`). React is available. Nothing else is installed.
- Default-export one component that takes no props.
- Names in quotes are exact: use them as the visible text or accessible name.
- Answer with the file in one code block.`;
const THEMED = '- The app already loads Rad UI\'s theme stylesheet and wraps your component in `Theme` and `<main>`. Don\'t add them.';
const BARE = '- Nothing is set up around your component: it is the whole app.';

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

const readReference = (name) => {
    const file = [kebab(name), name.toLowerCase()].map((slug) => path.join(publicDirectory, 'llms', `${slug}.md`)).find((candidate) => fs.existsSync(candidate));
    if (!file) throw new Error(`No reference for ${name} in docs/public/llms/.`);
    return fs.readFileSync(file, 'utf8').trim();
};

/**
 * `none` tests what the model already knows; `components` adds the reference
 * of the components a task is about; `full` adds llms-full.txt.
 */
const contextFor = (task, context) => {
    if (context === 'none') return '';
    if (context === 'full') return fs.readFileSync(path.join(publicDirectory, 'llms-full.txt'), 'utf8').trim();
    if (context === 'components') return task.components.map(readReference).join('\n\n');
    throw new Error('--context is none, components or full.');
};

export const buildPrompt = (task, context) => [
    `${INSTRUCTIONS}\n${task.theme ? THEMED : BARE}`,
    contextFor(task, context) && `<documentation>\n${contextFor(task, context)}\n</documentation>`,
    `<task>\n${task.prompt}\n</task>`
].filter(Boolean).join('\n\n');

export const writePrompts = (tasks, { directory, context }) => {
    if (!directory) throw new Error('Pass --out <dir>.');
    fs.mkdirSync(directory, { recursive: true });
    tasks.forEach((task) => fs.writeFileSync(path.join(directory, `${task.id}.md`), `${buildPrompt(task, context)}\n`));
    console.log(`Wrote ${tasks.length} prompts to ${directory}. Save each answer as <task-id>.tsx or .md and run \`grade --input\`.`);
};
