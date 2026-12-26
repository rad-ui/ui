import { RADIX_TEXT } from './analyze.ts';
import { primitiveFromPackage } from './mapping.ts';
import type { PackageJson, Workspace } from './workspace.ts';

/** The first `@radui/ui` release with everything the output relies on. */
export const RAD_UI_RANGE = '^1.4.0';

const FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const;
const isRadix = (name: string) => name === 'radix-ui' || primitiveFromPackage(name) !== null;

export type PackageChange = { file: string; before: string; after: string; added: boolean; removed: string[]; reactTooOld: string | null };

/** Adds Rad UI where it is imported now, and removes the Radix packages nothing in the package mentions any more. */
export const updatePackages = (workspace: Workspace, textOf: (file: string) => string): PackageChange[] => {
    const filesByPackage = new Map<PackageJson, string[]>();
    for (const file of [...workspace.scripts, ...workspace.styles]) {
        const owner = workspace.packageOf(file);
        if (owner) filesByPackage.set(owner, [...(filesByPackage.get(owner) ?? []), file]);
    }
    const changes: PackageChange[] = [];
    for (const [owner, files] of filesByPackage) {
        const texts = files.map(textOf);
        const usesRadUi = texts.some((text) => /["']@radui\/ui(?:\/[A-Za-z]+)?["']/.test(text));
        // Only touch packages this run changed.
        if (!usesRadUi || !files.some((file) => RADIX_TEXT.test(workspace.read(file)) || textOf(file) !== workspace.read(file))) continue;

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
        const added = !FIELDS.some((field) => json[field]?.['@radui/ui']);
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
            reactTooOld: major < 18 ? react : null
        });
    }
    return changes;
};
