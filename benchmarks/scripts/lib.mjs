import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(ROOT, '..');
export const RESULTS = path.join(ROOT, 'results');
export const TMP = path.join(ROOT, '.tmp');
/** Holds node_modules/@radui/ui, packed from this checkout by prepare-local.mjs. */
export const LOCAL_CONSUMER = path.join(ROOT, '.local', 'consumer');

export const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

/** Compared libraries, all from npm. `src` is the fixture folder, `install` the package a consumer installs. */
export const LIBRARIES = [
    { id: 'radui', name: 'Rad UI', src: 'radui', install: '@radui/ui' },
    { id: 'radix', name: 'Radix', src: 'radix', install: 'radix-ui' },
    { id: 'base-ui', name: 'Base UI', src: 'base-ui', install: '@base-ui/react' },
    { id: 'react-aria', name: 'React Aria Components', src: 'react-aria', install: 'react-aria-components' }
];

/** LOCAL=1 also measures the Rad UI in this checkout, to see what a change does before it is published. */
export const LOCAL_BUILD = { id: 'radui-local', name: 'Rad UI (local build)', src: 'radui', local: true, install: '@radui/ui' };

export const MEASURED = process.env.LOCAL ? [...LIBRARIES, LOCAL_BUILD] : LIBRARIES;

export const COMPONENTS = ['accordion', 'checkbox', 'dialog', 'menu', 'select', 'switch', 'tabs', 'tooltip'];

export const versionOf = (library) => {
    const base = library.local ? LOCAL_CONSUMER : ROOT;
    return JSON.parse(fs.readFileSync(path.join(base, 'node_modules', library.install, 'package.json'), 'utf8')).version;
};

export const requireLocal = () => {
    if (MEASURED.includes(LOCAL_BUILD) && !fs.existsSync(path.join(LOCAL_CONSUMER, 'node_modules', '@radui', 'ui', 'package.json'))) {
        throw new Error('The local Rad UI build is missing. Run `npm run build:rollup:process` in the repo root, then `npm run prepare:local` here.');
    }
};

/** Resolves @radui/ui to the packed checkout instead of the npm version, through its real `exports`. */
const localRadUi = {
    name: 'local-radui',
    setup(build) {
        build.onResolve({ filter: /^@radui\/ui(\/|$)/ }, (args) => {
            if (args.pluginData === 'local-radui') return undefined;
            return build.resolve(args.path, { kind: args.kind, resolveDir: LOCAL_CONSUMER, pluginData: 'local-radui' });
        });
    }
};

/** One set of bundler options for every library. */
export const bundle = (library, options) => esbuild.build({
    absWorkingDir: ROOT,
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    legalComments: 'none',
    define: { 'process.env.NODE_ENV': '"production"' },
    write: false,
    metafile: true,
    logLevel: 'error',
    ...options,
    plugins: library.local ? [localRadUi] : []
});

const git = (...args) => {
    try {
        return execFileSync('git', args, { cwd: REPO, encoding: 'utf8' }).trim();
    } catch {
        return null;
    }
};

/** Identifies the packed local build by its contents. */
const buildHash = () => {
    const dist = path.join(LOCAL_CONSUMER, 'node_modules', '@radui', 'ui', 'dist');
    const hash = createHash('sha256');
    for (const file of fs.readdirSync(dist, { recursive: true }).sort()) {
        if (/\.c?js$/.test(file)) hash.update(file).update(fs.readFileSync(path.join(dist, file)));
    }
    return hash.digest('hex').slice(0, 16);
};

/** Where and on what a result was measured. */
export const environment = () => ({
    date: new Date().toISOString(),
    commit: git('rev-parse', 'HEAD'),
    // What was measured. The report refuses results that don't agree on it.
    versions: Object.fromEntries(MEASURED.map((library) => [library.id, library.local ? `${versionOf(library)} ${buildHash()}` : versionOf(library)])),
    esbuild: pkg.dependencies.esbuild,
    react: pkg.dependencies.react,
    node: process.version,
    os: `${os.type()} ${os.release()}`,
    cpu: os.cpus()[0]?.model ?? 'unknown',
    cores: os.cpus().length,
    ci: Boolean(process.env.CI),
    machine: process.env.CI ? 'GitHub Actions hosted runner' : (process.env.BENCH_MACHINE ?? 'local machine')
});

export const writeResult = (name, data) => {
    fs.mkdirSync(RESULTS, { recursive: true });
    const file = path.join(RESULTS, `${name}.json`);
    // Number lists go on one line: the samples would take thousands of them.
    fs.writeFileSync(file, `${JSON.stringify(data, null, 2).replace(/\[[\s\d.,-]+\]/g, (list) => list.replace(/\s+/g, ''))}\n`);
    console.log(`Wrote ${path.relative(REPO, file)}`);
};

export const readResult = (name) => {
    const file = path.join(RESULTS, `${name}.json`);
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
};
