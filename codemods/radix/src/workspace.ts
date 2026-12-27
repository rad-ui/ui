import fs from 'node:fs';
import path from 'node:path';
import { ts } from 'ts-morph';

const SCRIPT = /\.(?:[cm]?[jt]sx?)$/;
const STYLE = /\.(?:css|scss|sass|less|pcss)$/;
const IGNORED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'storybook-static', 'vendor', 'public']);
const EXTENSIONS = ['', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.cjs', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];

type Aliases = { base: string; paths: Array<{ prefix: string; suffix: string; targets: string[] }> };
export type PackageJson = { file: string; directory: string; name?: string; json: Record<string, any> };

/** The project on disk: its files, and what an import specifier points to. */
export class Workspace {
    readonly scripts: string[] = [];
    readonly styles: string[] = [];
    readonly packages: PackageJson[] = [];
    private readonly texts = new Map<string, string>();
    private readonly aliases = new Map<string, Aliases | null>();
    private readonly known = new Set<string>();

    constructor(readonly root: string) {
        this.walk(root);
        this.scripts.sort();
        this.styles.sort();
        this.scripts.forEach((file) => this.known.add(file));
    }

    private walk(directory: string) {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (entry.name.startsWith('.') && entry.name !== '.storybook') continue;
            const full = path.join(directory, entry.name);
            if (entry.isDirectory()) {
                if (!IGNORED.has(entry.name)) this.walk(full);
            } else if (entry.name === 'package.json') {
                try {
                    const json = JSON.parse(this.read(full));
                    this.packages.push({ file: full, directory, name: json.name, json });
                } catch {
                    // Not a package we can read; leave it alone.
                }
            } else if (SCRIPT.test(entry.name) && !entry.name.endsWith('.d.ts')) {
                this.scripts.push(full);
            } else if (STYLE.test(entry.name)) {
                this.styles.push(full);
            }
        }
    }

    read(file: string): string {
        let text = this.texts.get(file);
        if (text === undefined) {
            text = fs.readFileSync(file, 'utf8');
            this.texts.set(file, text);
        }
        return text;
    }

    relative(file: string) {
        return path.relative(this.root, file) || path.basename(file);
    }

    /** The package a file belongs to: the closest package.json above it. */
    packageOf(file: string): PackageJson | undefined {
        return this.packages
            .filter((entry) => file.startsWith(entry.directory + path.sep))
            .sort((a, b) => b.directory.length - a.directory.length)[0];
    }

    /** Whether the file's package, or one above it, lists something from Tailwind, such as `tailwind-merge` or a shared config. */
    usesTailwind(file: string): boolean {
        return this.packages.some(({ directory, json }) => file.startsWith(directory + path.sep)
            && ['dependencies', 'devDependencies', 'peerDependencies'].some((field) => Object.keys(json[field] ?? {}).some((name) => name.includes('tailwind'))));
    }

    private find(base: string): string | null {
        // `./dialog.js` may mean `./dialog.tsx`.
        const bases = /\.[cm]?jsx?$/.test(base) ? [base, base.replace(/\.[cm]?jsx?$/, '')] : [base];
        for (const candidate of bases) {
            const extension = EXTENSIONS.find((suffix) => this.known.has(candidate + suffix));
            if (extension !== undefined) return candidate + extension;
        }
        return null;
    }

    private aliasesFor(directory: string): Aliases | null {
        const cached = this.aliases.get(directory);
        if (cached !== undefined) return cached;
        let result: Aliases | null = null;
        const config = ['tsconfig.json', 'jsconfig.json', 'tsconfig.app.json'].map((name) => path.join(directory, name))
            .find((file) => fs.existsSync(file) && this.readAliases(file));
        if (config) result = this.readAliases(config);
        else if (directory !== this.root && directory.startsWith(this.root)) result = this.aliasesFor(path.dirname(directory));
        this.aliases.set(directory, result);
        return result;
    }

    private readAliases(file: string): Aliases | null {
        const parsed = ts.parseJsonConfigFileContent(ts.readConfigFile(file, ts.sys.readFile).config ?? {}, {
            ...ts.sys,
            readDirectory: () => []
        }, path.dirname(file));
        const { paths, baseUrl, pathsBasePath } = parsed.options as ts.CompilerOptions & { pathsBasePath?: string };
        if (!paths && !baseUrl) return null;
        const base = baseUrl ?? pathsBasePath ?? path.dirname(file);
        const entries = Object.entries(paths ?? {}).map(([pattern, targets]) => {
            const [prefix, suffix = ''] = pattern.split('*');
            return { prefix, suffix, targets };
        });
        if (baseUrl) entries.push({ prefix: '', suffix: '', targets: ['*'] });
        return { base, paths: entries };
    }

    /** The project file an import points to, or null for packages and files outside the project. */
    resolve(from: string, specifier: string): string | null {
        if (specifier.startsWith('.')) return this.find(path.resolve(path.dirname(from), specifier));

        const aliases = this.aliasesFor(path.dirname(from));
        for (const { prefix, suffix, targets } of aliases?.paths ?? []) {
            const exact = targets.every((target) => !target.includes('*')) && specifier === prefix;
            if (!exact && !(specifier.startsWith(prefix) && specifier.endsWith(suffix))) continue;
            if (!exact && targets.every((target) => !target.includes('*'))) continue;
            const rest = specifier.slice(prefix.length, specifier.length - suffix.length || undefined);
            for (const target of targets) {
                const found = this.find(path.resolve(aliases!.base, target.split('*').join(rest)));
                if (found) return found;
            }
        }

        const owner = this.packages.find(({ name }) => name && (specifier === name || specifier.startsWith(`${name}/`)));
        if (!owner?.name) return null;
        const subpath = specifier.slice(owner.name.length).replace(/^\//, '');
        const exported = this.fromExports(owner, subpath);
        if (exported) return exported;
        const candidates = subpath
            ? [subpath, `src/${subpath}`]
            : [owner.json.source, owner.json.types, owner.json.module, owner.json.main, 'src/index', 'index'].filter((entry) => typeof entry === 'string');
        for (const candidate of candidates) {
            const found = this.find(path.resolve(owner.directory, candidate));
            if (found) return found;
        }
        return null;
    }

    private fromExports(owner: PackageJson, subpath: string): string | null {
        const { exports } = owner.json;
        if (!exports || typeof exports !== 'object') return null;
        const wanted = subpath ? `./${subpath}` : '.';
        const targetsOf = (entry: unknown): string[] => typeof entry === 'string'
            ? [entry]
            : entry && typeof entry === 'object' ? Object.values(entry).flatMap(targetsOf) : [];
        for (const [pattern, entry] of Object.entries(exports)) {
            const [prefix, suffix] = pattern.split('*');
            const matches = suffix === undefined ? pattern === wanted : wanted.startsWith(prefix) && wanted.endsWith(suffix);
            if (!matches) continue;
            const rest = suffix === undefined ? '' : wanted.slice(prefix.length, wanted.length - suffix.length || undefined);
            for (const target of targetsOf(entry)) {
                const found = this.find(path.resolve(owner.directory, target.split('*').join(rest)));
                if (found) return found;
            }
        }
        return null;
    }
}
