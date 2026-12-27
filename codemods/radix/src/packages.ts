import path from 'node:path';
import { ts } from 'ts-morph';
import { primitiveFromPackage } from './mapping.ts';
import type { PackageJson, Workspace } from './workspace.ts';

/** The first `@radui/ui` release with everything the output relies on. */
export const RAD_UI_RANGE = '^1.4.0';

const FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const;
const isRadix = (name: string) => name === 'radix-ui' || primitiveFromPackage(name) !== null;

export type PackageChange = { file: string; before: string; after: string; added: boolean; removed: string[]; reactTooOld: string | null; oldModuleResolution: boolean };

/** Adds Rad UI where it is imported now, and removes the Radix packages nothing in the package mentions any more. */
const lists = (owner: PackageJson, matches: (name: string) => boolean) => FIELDS.some((field) => Object.keys(owner.json[field] ?? {}).some(matches));

/** Adds Rad UI where it is imported now, and removes the Radix packages nothing in the package mentions any more. */
export const updatePackages = (workspace: Workspace, textOf: (file: string) => string): PackageChange[] => {
    const files = [...workspace.scripts, ...workspace.styles];
    const changed = files.filter((file) => textOf(file) !== workspace.read(file));
    // In a monorepo the root's package.json may hold what a package below it imports.
    const needsRadUi = new Set<PackageJson>();
    const touched = new Set<PackageJson>();
    for (const file of changed) {
        const above = workspace.packages.filter((entry) => file.startsWith(entry.directory + path.sep))
            .sort((a, b) => b.directory.length - a.directory.length);
        above.forEach((entry) => touched.add(entry));
        const owner = above.find((entry) => lists(entry, isRadix)) ?? above[0];
        if (owner && usesRadUi(textOf(file))) needsRadUi.add(owner);
    }

    const changes: PackageChange[] = [];
    for (const owner of touched) {
        const texts = files.filter((file) => file.startsWith(owner.directory + path.sep)).map(textOf);
        const before = workspace.read(owner.file);
        const json = JSON.parse(before);
        const removed: string[] = [];
        for (const field of FIELDS) {
            for (const name of Object.keys(json[field] ?? {})) {
                if (!isRadix(name) || texts.some((text) => text.includes(`"${name}`) || text.includes(`'${name}`))) continue;
                delete json[field][name];
                removed.push(name);
            }
        }
        const added = needsRadUi.has(owner) && !lists(owner, (name) => name === '@radui/ui');
        if (added) {
            json.dependencies = Object.fromEntries(Object.entries({ ...json.dependencies, '@radui/ui': RAD_UI_RANGE })
                .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
        }
        if (!added && removed.length === 0) continue;
        const indent = before.match(/^\{\r?\n([ \t]+)/)?.[1] ?? '  ';
        const react = FIELDS.map((field) => json[field]?.react).find(Boolean);
        const major = Number(String(react ?? '').match(/\d+/)?.[0] ?? 18);
        changes.push({
            file: owner.file,
            before,
            after: JSON.stringify(json, null, indent) + (before.endsWith('\n') ? '\n' : ''),
            added,
            removed,
            reactTooOld: added && major < 18 ? react : null,
            oldModuleResolution: added && usesOldResolution(owner.directory)
        });
    }
    return changes;
};

const usesRadUi = (text: string) => /["']@radui\/ui(?:\/[A-Za-z]+)?["']/.test(text);

/** Rad UI's imports need TypeScript to read `exports` in package.json, which `moduleResolution: "node"` doesn't. */
const usesOldResolution = (directory: string): boolean => {
    const file = path.join(directory, 'tsconfig.json');
    if (!ts.sys.fileExists(file)) return false;
    const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(file, ts.sys.readFile).config ?? {}, { ...ts.sys, readDirectory: () => [] }, directory);
    return options.moduleResolution === ts.ModuleResolutionKind.Node10 || options.moduleResolution === ts.ModuleResolutionKind.Classic;
};
