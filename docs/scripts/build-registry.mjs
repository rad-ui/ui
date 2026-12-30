// Builds the shadcn-compatible registries served from rad-ui.com/r/.
//
//   registry/registry.json     →  public/r/registry.json,    public/r/<name>.json      (FX)
//   registry/ui/registry.json  →  public/r/ui/registry.json, public/r/ui/<name>.json   (styled components)
//
// Each item file has its sources inlined. Install with:
//   npx shadcn@latest add https://www.rad-ui.com/r/<name>.json
//
// Runs in `prebuild`; run `pnpm registry:build` after editing anything in registry/.
// `--check` fails if the committed output differs. `--base-url` and `--out` build
// a copy to serve locally: items that need each other link by absolute URL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const docsRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({
    options: {
        check: { type: 'boolean', default: false },
        'base-url': { type: 'string', default: 'https://www.rad-ui.com' },
        out: { type: 'string', default: path.join(docsRoot, 'public', 'r') }
    }
});
const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';
const { dependencies } = JSON.parse(fs.readFileSync(path.join(docsRoot, 'package.json'), 'utf8'));

const json = (value) => JSON.stringify(value, null, 2) + '\n';

/** Returns `[path under public/r, content]` for one registry. */
const build = (source, folder) => {
    const registry = JSON.parse(fs.readFileSync(path.join(docsRoot, 'registry', source), 'utf8'));
    const names = new Set();
    const outputs = registry.items.map((item) => {
        if (names.has(item.name)) throw new Error(`Duplicate registry item: ${item.name}`);
        names.add(item.name);

        const files = item.files.map((file) => {
            const absolute = path.join(docsRoot, file.path);
            if (!absolute.startsWith(path.join(docsRoot, 'registry') + path.sep)) {
                throw new Error(`${item.name}: ${file.path} must live in docs/registry/`);
            }
            return { ...file, content: fs.readFileSync(absolute, 'utf8') };
        });
        return [`${folder}${item.name}.json`, json({ $schema: ITEM_SCHEMA, ...item, files })];
    });
    return [[`${folder}registry.json`, json(registry)], ...outputs];
};

/**
 * A plain name in `registryDependencies` means shadcn's own item of that name,
 * so ours are written as URLs. The components are written against the version of
 * @radui/ui the docs run on, so that is the oldest one an app may have.
 */
const linkItems = ([file, content]) => {
    const value = JSON.parse(content);
    for (const item of value.items ?? [value]) {
        if (item.registryDependencies) item.registryDependencies = item.registryDependencies.map((name) => `${values['base-url']}/r/ui/${name}.json`);
        item.dependencies = item.dependencies.map((name) => name === '@radui/ui' ? `${name}@${dependencies[name]}` : name);
    }
    return [file, json(value)];
};

const outputs = new Map([...build('registry.json', ''), ...build(path.join('ui', 'registry.json'), 'ui/').map(linkItems)]);

const existing = fs.existsSync(values.out)
    ? fs.readdirSync(values.out, { recursive: true }).map((file) => file.split(path.sep).join('/')).filter((file) => file.endsWith('.json'))
    : [];
const stale = existing.filter((file) => !outputs.has(file));

if (values.check) {
    const outdated = [...outputs]
        .filter(([file, content]) => !existing.includes(file) || fs.readFileSync(path.join(values.out, file), 'utf8') !== content)
        .map(([file]) => file);
    if (outdated.length || stale.length) {
        console.error(`Out of date in docs/public/r/: ${[...outdated, ...stale].join(', ')}\nRun \`pnpm registry:build\` in docs/ and commit the result.`);
        process.exit(1);
    }
    console.log(`The registries are up to date (${outputs.size} files).`);
} else {
    fs.mkdirSync(path.join(values.out, 'ui'), { recursive: true });
    stale.forEach((file) => fs.unlinkSync(path.join(values.out, file)));
    outputs.forEach((content, file) => fs.writeFileSync(path.join(values.out, file), content));
    console.log(`Built ${outputs.size} registry files into ${path.relative(process.cwd(), values.out) || '.'}`);
}
