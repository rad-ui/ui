import path from 'node:path';
import type { Migration } from './migrate.ts';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const formatReport = (migration: Migration, { dry }: { dry: boolean }): string => {
    const relative = (file: string) => path.relative(migration.root, file) || path.basename(file);
    const lines: string[] = [];
    const section = (title: string, entries: string[]) => {
        if (entries.length > 0) lines.push('', title, ...entries.map((entry) => `  ${entry}`));
    };
    const { blocked, dropped, failures, files, migrated, packages, todos, unsupported } = migration;

    if (migrated.length + blocked.length + unsupported.length === 0) return 'No Radix UI imports found.';

    lines.push(`${dry ? 'Would change' : 'Changed'} ${plural(files.length, 'file')}, with ${plural(todos.length, 'TODO')} to look at.`);

    section('Moved to @radui/ui', migrated.map(({ primitive, files: count }) => `${primitive} (${plural(count, 'file')})`));
    section('Left on Radix: this project uses something Rad UI doesn\'t have', blocked.flatMap(({ primitive, files: users, reasons }) => [
        `${primitive} (${plural(users.length, 'file')})`,
        ...reasons.slice(0, 5).map(({ file, line, reason }) => `  ${relative(file)}:${line} ${reason}`),
        ...(reasons.length > 5 ? [`  and ${reasons.length - 5} more`] : [])
    ]));
    section('Left on Radix: no equivalent in Rad UI', unsupported.map(({ primitive, files: users, reason }) => `${primitive} (${plural(users.length, 'file')}): ${reason}`));
    section('To decide by hand (each has a TODO(rad-ui) comment)', todos.map(({ file, line, message }) => `${relative(file)}:${line} ${message}`));
    section('Removed, nothing to do', dropped.map(({ text, count }) => `${text} ×${count}`));
    section('package.json', packages.flatMap(({ file, added, removed, reactTooOld, oldModuleResolution }) => [
        `${relative(file)}: ${[added && 'added @radui/ui', removed.length > 0 && `removed ${removed.join(', ')}`].filter(Boolean).join('; ')}`,
        ...(reactTooOld ? [`  React ${reactTooOld} is too old: Rad UI needs React 18.2 or later`] : []),
        ...(oldModuleResolution ? ['  tsconfig.json: set "moduleResolution" to "bundler" (TypeScript 5) or "node16"; with "node" TypeScript can\'t find @radui/ui/…'] : [])
    ]));
    section('Behaviour to check', migrated.flatMap(({ primitive, notes }) => notes.map((note) => `${primitive}: ${note}`)));
    section('Failed, left as they were', failures.map(({ file, error }) => `${relative(file)}: ${error}`));

    lines.push('', dry ? 'Nothing was written (--dry).' : 'Install packages, then run your type check and formatter.');
    return lines.join('\n');
};
