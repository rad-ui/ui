import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';
import { PRIMITIVES } from '../src/mapping.ts';
import { project, run } from './project.ts';

/**
 * Each `name.in.tsx` is migrated and compared with `name.out.tsx`. After a change on purpose, run
 * `UPDATE=1 npm test` and read the diff.
 */
const directory = path.join(import.meta.dirname, 'fixtures');
const names = fs.readdirSync(directory).filter((file) => file.endsWith('.in.tsx')).map((file) => file.slice(0, -'.in.tsx'.length));
const read = (name: string) => fs.readFileSync(path.join(directory, name), 'utf8');

/** Type errors in the migrated fixtures that are a person's job. Each has a TODO or is a known gap. */
const EXPECTED_ERRORS: Record<string, RegExp[]> = JSON.parse(read('expected-errors.json'), (_, value) => typeof value === 'string' ? new RegExp(value) : value);

for (const name of names) {
    test(`migrates ${name}`, () => {
        const root = project({
            'package.json': JSON.stringify({ dependencies: { 'radix-ui': '1', tailwindcss: '4' } }),
            'src/app.tsx': read(`${name}.in.tsx`)
        });
        const output = run(root).text('src/app.tsx');
        if (process.env.UPDATE) fs.writeFileSync(path.join(directory, `${name}.out.tsx`), output);
        assert.equal(output, read(`${name}.out.tsx`));

        const second = run(root);
        assert.deepEqual(second.migration.files.map(({ file }) => file), [], 'a second run changes nothing');
        assert.deepEqual(second.migration.packages, []);
    });
}

test('every primitive has a fixture', () => {
    const sources = names.map((name) => read(`${name}.in.tsx`)).join('\n');
    const missing = Object.keys(PRIMITIVES).filter((name) => {
        const packageName = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
        return !sources.includes(`@radix-ui/react-${packageName}'`) && !new RegExp(`\\{[^}]*\\b${name}\\b[^}]*\\} from 'radix-ui'`).test(sources) && !sources.includes(`Radix.${name}.`);
    });
    assert.deepEqual(missing, []);
});

const dist = path.resolve(import.meta.dirname, '../../../dist/components');

test('fixtures type-check before and after', { skip: fs.existsSync(dist) ? false : 'build the library first: npm run build:rollup' }, () => {
    const options: ts.CompilerOptions = {
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        target: ts.ScriptTarget.ES2022,
        types: [],
        paths: { '@radui/ui/*': [`${dist}/*.d.ts`], react: [path.resolve(import.meta.dirname, '../node_modules/@types/react')] }
    };
    const files = names.flatMap((name) => [`${name}.in.tsx`, `${name}.out.tsx`]).map((file) => path.join(directory, file));
    const program = ts.createProgram(files, options);
    const unexpected: string[] = [];
    const seen = new Set<RegExp>();
    for (const file of files) {
        const allowed = EXPECTED_ERRORS[path.basename(file)] ?? [];
        for (const diagnostic of ts.getPreEmitDiagnostics(program, program.getSourceFile(file))) {
            const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
            const match = allowed.find((pattern) => pattern.test(message));
            if (match) seen.add(match);
            else unexpected.push(`${path.basename(file)}: ${message.slice(0, 600)}`);
        }
    }
    assert.deepEqual(unexpected, []);
    assert.deepEqual(Object.values(EXPECTED_ERRORS).flat().filter((pattern) => !seen.has(pattern)), [], 'expected errors that no longer happen');
});
