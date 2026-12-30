#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { migrate } from './migrate.ts';
import { formatReport } from './report.ts';

const HELP = `Moves a React project from Radix UI, including shadcn/ui files built on it, to @radui/ui.

Usage: radix-to-rad-ui [directory] [options]

  --dry           Show what would change without writing anything
  --diff          With --dry, also print the new text of each changed file
  --json <file>   Write the report as JSON
  --force         Run even when the directory has uncommitted changes
  --help          Show this help
`;

const main = (): number => {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            dry: { type: 'boolean', default: false },
            diff: { type: 'boolean', default: false },
            json: { type: 'string' },
            force: { type: 'boolean', default: false },
            help: { type: 'boolean', short: 'h', default: false }
        }
    });
    if (values.help) {
        console.log(HELP);
        return 0;
    }
    const root = path.resolve(positionals[0] ?? '.');
    if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
        console.error(`Not a directory: ${root}`);
        return 1;
    }
    if (!values.dry && !values.force) {
        const status = spawnSync('git', ['status', '--porcelain', '--', '.'], { cwd: root, encoding: 'utf8' });
        if (status.status !== 0 || status.stdout.trim() !== '') {
            console.error('Commit or discard your changes first, so you can review and undo the migration with git. Use --force to run anyway, or --dry to look first.');
            return 1;
        }
    }

    const migration = migrate(root);
    if (!values.dry) {
        for (const { file, after } of [...migration.files, ...migration.packages]) fs.writeFileSync(file, after);
    } else if (values.diff) {
        for (const { file, after } of migration.files) console.log(`--- ${path.relative(root, file)}\n${after}`);
    }
    if (values.json) {
        const relative = (key: string, value: unknown) => key === 'before' || key === 'after'
            ? undefined
            : typeof value === 'string' && value.startsWith(root + path.sep) ? path.relative(root, value) : value;
        fs.writeFileSync(values.json, `${JSON.stringify(migration, relative, 2)}\n`);
    }
    console.log(formatReport(migration, { dry: values.dry }));
    return migration.failures.length > 0 ? 1 : 0;
};

process.exitCode = main();
