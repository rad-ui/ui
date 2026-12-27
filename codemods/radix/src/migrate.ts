import path from 'node:path';
import { Analysis, Blocker, reasonUnsupported } from './analyze.ts';
import { MANUAL_TEXT, PRIMITIVES } from './mapping.ts';
import { PackageChange, updatePackages } from './packages.ts';
import { FileResult, replaceTextIn, TODO, Todo, transformFile } from './transform.ts';
import { Workspace } from './workspace.ts';

export type Migration = {
    root: string;
    /** Files whose text changed. */
    files: FileResult[];
    packages: PackageChange[];
    /** Primitives moved, with the number of files that import them. */
    migrated: Array<{ primitive: string; files: number; notes: string[] }>;
    /** Primitives Rad UI has, that this project uses in a way that can't be moved. */
    blocked: Array<{ primitive: string; files: string[]; reasons: Blocker[] }>;
    /** Primitives Rad UI doesn't have. */
    unsupported: Array<{ primitive: string; files: string[]; reason: string }>;
    todos: Todo[];
    dropped: Array<{ text: string; count: number }>;
    /** Files the tool failed on. They're left as they were. */
    failures: Array<{ file: string; error: string }>;
};

/** Works out the whole migration without writing anything. */
export const migrate = (root: string): Migration => {
    const workspace = new Workspace(path.resolve(root));
    const analysis = new Analysis(workspace);
    const files: FileResult[] = [];
    const failures: Migration['failures'] = [];

    for (const file of analysis.files.values()) {
        try {
            files.push(transformFile(analysis, file));
        } catch (error) {
            failures.push({ file: file.path, error: error instanceof Error ? error.message : String(error) });
        }
    }

    // Stylesheets, Tailwind configs and class-name helpers use Radix variables without importing Radix.
    const moved = (primitive: string) => analysis.used.has(primitive) && !analysis.isBlocked(primitive);
    const seen = new Set(analysis.files.keys());
    for (const file of [...workspace.styles, ...workspace.scripts]) {
        if (seen.has(file)) continue;
        const before = workspace.read(file);
        if (!before.includes('radix') && !/(?:delayed|instant)-open/.test(before)) continue;
        const result = replaceTextIn(before, (primitive) => !moved(primitive), (name) => analysis.usesLibraryKeyframes(file, `${name}-down`));
        const todos: Todo[] = [];
        let after = result.text;
        if (workspace.styles.includes(file) && analysis.used.size > 0) after = commentStyles(file, after, todos);
        if (after !== before) files.push({ file, before, after, todos, dropped: [] });
    }

    const changed = files.filter((file) => file.after !== file.before);
    const texts = new Map(changed.map((file) => [file.file, file.after]));
    const dropped = new Map<string, number>();
    for (const text of files.flatMap((file) => file.dropped)) dropped.set(text, (dropped.get(text) ?? 0) + 1);

    return {
        root: workspace.root,
        files: changed,
        packages: updatePackages(workspace, (file) => texts.get(file) ?? workspace.read(file)),
        migrated: [...analysis.used].filter(([primitive]) => moved(primitive))
            .map(([primitive, users]) => ({ primitive, files: users.size, notes: PRIMITIVES[primitive].notes ?? [] }))
            .sort((a, b) => a.primitive.localeCompare(b.primitive)),
        blocked: [...analysis.used].filter(([primitive]) => !moved(primitive))
            .map(([primitive, users]) => ({
                primitive,
                files: [...users],
                reasons: analysis.blockers.filter((blocker) => blocker.primitive === primitive)
            })),
        unsupported: [...analysis.unsupported].map(([primitive, users]) => ({ primitive, files: [...users], reason: reasonUnsupported(primitive) })),
        todos: files.flatMap((file) => file.todos),
        dropped: [...dropped].map(([text, count]) => ({ text, count })),
        failures
    };
};

/** Marks CSS rules that target Radix's own DOM. */
const commentStyles = (file: string, text: string, todos: Todo[]): string => text.split('\n').flatMap((line, index) => {
    const found = line.match(MANUAL_TEXT)?.[0];
    if (!found || line.includes(TODO)) return [line];
    const message = `\`${found}\` is only on Radix elements; target the Rad UI part instead`;
    todos.push({ file, line: index + 1, message, primitive: null });
    return [`${line.match(/^\s*/)![0]}/* ${TODO} ${message} */`, line];
}).join('\n');
