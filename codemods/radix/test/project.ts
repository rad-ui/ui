import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after } from 'node:test';
import { migrate } from '../src/migrate.ts';

const roots: string[] = [];
after(() => roots.forEach((root) => fs.rmSync(root, { recursive: true, force: true })));

/** Writes a project to a temporary directory and returns its path. */
export const project = (files: Record<string, string>): string => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'codemod-radix-'));
    roots.push(root);
    for (const [name, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
        fs.writeFileSync(path.join(root, name), text);
    }
    return root;
};

/** Migrates the project in place, as the CLI does. */
export const run = (root: string) => {
    const migration = migrate(root);
    for (const { file, after: text } of [...migration.files, ...migration.packages]) fs.writeFileSync(file, text);
    return { migration, text: (name: string) => fs.readFileSync(path.join(root, name), 'utf8') };
};
