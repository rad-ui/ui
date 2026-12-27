// Installs a packed @radui/ui into fresh projects and uses it there: plain Node (CommonJS and
// ES modules), TypeScript, Vite, and Next.js with the App Router, on React 18 and 19.
//
//   node consumers/check.mjs                  this checkout (needs `npm run prepare:local`)
//   node consumers/check.mjs --published      the npm version pinned in package.json, as a control
//   node consumers/check.mjs --floating=0.27.16   with that version of @floating-ui/react
//   --react=18|19, --only=node,types,vite,next    run a part of it
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch } from '../scripts/browser.mjs';
import { pkg, requireLocal, ROOT } from '../scripts/lib.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => arg.replace(/^--/, '').split('=')).map(([key, value]) => [key, value ?? true]));
const parts = args.only ? args.only.split(',') : ['node', 'types', 'vite', 'next'];
const reacts = args.react ? [args.react] : ['18', '19'];
const port = Number(process.env.PORT ?? 8203);
if (!args.published) requireLocal();

const RADUI = args.published ? pkg.dependencies['@radui/ui'] : `file:${path.join(ROOT, '.local', 'radui-ui.tgz')}`;
const VERSIONS = {
    18: { react: '18.3.1', 'react-dom': '18.3.1', '@types/react': '18.3.33', '@types/react-dom': '18.3.7', next: '14.2.35' },
    // Next 15 and later need React 19 for the App Router.
    19: { react: '19.3.1', 'react-dom': '19.3.1', '@types/react': '19.3.4', '@types/react-dom': '19.3.0', next: '16.4.5' }
};
const TOOLS = { typescript: '5.8.3', '@types/node': '22.20.8' };

const demo = fs.readFileSync(path.join(ROOT, 'consumers', 'Demo.tsx'), 'utf8');
let failures = 0;
const report = (name, ok, detail = '') => {
    if (!ok) failures += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`);
};

const run = (cwd, command, ...rest) => {
    try {
        const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };
        return { ok: true, output: execFileSync(command, rest, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
    } catch (error) {
        return { ok: false, output: `${error.stdout ?? ''}${error.stderr ?? error.message}` };
    }
};
const tail = (text) => text.trim().split('\n').slice(-12).join('\n');

const project = (react, { dependencies = {}, files, type }) => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'radui-consumer-'));
    const { next, ...reactVersions } = VERSIONS[react];
    const all = { ...reactVersions, ...TOOLS, '@radui/ui': RADUI, '@floating-ui/react': args.floating ?? '0.27.20', ...dependencies };
    for (const [file, contents] of Object.entries({ 'package.json': JSON.stringify({ name: 'consumer', private: true, type, dependencies: all }), ...files })) {
        fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
        fs.writeFileSync(path.join(cwd, file), contents);
    }
    // Peer dependency conflicts make npm fail here, so a pass also covers the peer ranges.
    const installed = run(cwd, 'npm', 'install', '--no-audit', '--no-fund', '--loglevel=error');
    if (!installed.ok) throw new Error(tail(installed.output));
    const lock = JSON.parse(fs.readFileSync(path.join(cwd, 'package-lock.json'), 'utf8')).packages;
    for (const name of ['react', 'react-dom', '@floating-ui/react']) {
        const copies = Object.keys(lock).filter((key) => key.endsWith(`node_modules/${name}`));
        report(`  one copy of ${name}`, copies.length === 1, copies.length === 1 ? lock[copies[0]].version : copies.join(', '));
    }
    return { cwd, remove: () => fs.rmSync(cwd, { recursive: true, force: true }) };
};

/** Every public entry point loads, is the same object as in the main entry, and renders on the server. */
const nodeBody = `
const failures = [];
const names = Object.keys(manifest.exports).filter((key) => /^\\.\\/[A-Z]/.test(key)).map((key) => key.slice(2));
for (const name of names) {
    const entry = await load('@radui/ui/' + name);
    if (!entry.default) failures.push(name + ' has no default export');
    if (root[name] && root[name] !== entry.default) failures.push(name + ' differs between the main entry and its subpath');
}
const h = React.createElement;
const D = root.Dialog; const S = (await load('@radui/ui/Select')).default;
const html = renderToString(h(D.Root, null, h(D.Trigger, null, 'Open dialog'), h(D.Portal, null, h(D.Content, null, h(D.Title, null, 'Title')))))
    + renderToString(h(S.Root, null, h(S.Trigger, null, h(S.Value, { placeholder: 'Pick' }))));
if (!html.includes('Open dialog') || !html.includes('Pick')) failures.push('server markup: ' + html);
if (failures.length) { console.error(failures.join('\\n')); process.exit(1); }
console.log(names.length + ' entry points');`;
const NODE_FILES = {
    'check.cjs': `const React = require('react'); const { renderToString } = require('react-dom/server');
const manifest = JSON.parse(require('fs').readFileSync('node_modules/@radui/ui/package.json', 'utf8'));
const root = require('@radui/ui'); const load = async(id) => require(id);
(async() => {${nodeBody}})().catch((error) => { console.error(error); process.exit(1); });`,
    'check.mjs': `import React from 'react'; import { renderToString } from 'react-dom/server'; import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync('node_modules/@radui/ui/package.json', 'utf8'));
const root = await import('@radui/ui'); const load = (id) => import(id);
${nodeBody}`
};

/** Uses the page like a person would, and collects everything React or the browser complains about. */
const usePage = async(url, { hydrated }) => {
    const browser = await launch();
    const problems = [];
    try {
        const page = await browser.newPage();
        page.setDefaultTimeout(15000);
        page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
        page.on('console', (message) => {
            if (message.type() === 'error' && !/favicon|404/.test(message.text())) problems.push(`console: ${message.text()}`);
        });
        const response = await page.goto(url, { waitUntil: 'networkidle' });
        if (hydrated && !(await response.text()).includes('Open dialog')) problems.push('the server sent no markup');
        const check = async(name, action) => {
            try {
                await action();
            } catch (error) {
                problems.push(`${name}: ${error.message.split('\n')[0]}`);
            }
        };
        await check('dialog', async() => {
            await page.getByRole('button', { name: 'Open dialog' }).click();
            await page.getByRole('dialog', { name: 'Edit profile' }).waitFor();
            console.log(`       Floating UI context seen by the app inside Dialog: ${await page.locator('[data-probe]').textContent()}`);
            await page.keyboard.press('Escape');
            await page.getByRole('dialog').waitFor({ state: 'detached' });
        });
        await check('menu', async() => {
            await page.getByRole('button', { name: 'Open menu' }).click();
            await page.keyboard.press('ArrowDown');
            await page.getByRole('menuitem', { name: 'Paste' }).waitFor();
            await page.keyboard.press('Escape');
            await page.getByRole('menu').waitFor({ state: 'detached' });
        });
        await check('select', async() => {
            await page.getByRole('combobox', { name: 'Fruit' }).click();
            await page.getByRole('option', { name: 'Apple' }).click();
            await page.getByRole('combobox', { name: 'Fruit' }).filter({ hasText: /apple/i }).waitFor();
        });
        await check('tooltip', async() => {
            await page.getByRole('button', { name: 'Save' }).hover();
            await page.getByText('Saves the file').first().waitFor();
            await page.mouse.move(0, 0);
        });
        await check('tabs', async() => {
            await page.getByRole('tab', { name: 'Two' }).click();
            await page.getByText('Second panel').waitFor();
        });
        await check('accordion', async() => {
            await page.getByRole('button', { name: 'Details' }).click();
            await page.getByText('Accordion body').waitFor();
        });
        await check('combobox', async() => {
            await page.getByText('Open combobox').click();
            await page.getByRole('option', { name: 'Kiwi' }).waitFor();
        });
    } finally {
        await browser.close();
    }
    return problems;
};

const serve = async(name, cwd, command, options) => {
    const server = spawn(process.execPath, command, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    server.stdout.on('data', (chunk) => { log += chunk; });
    server.stderr.on('data', (chunk) => { log += chunk; });
    try {
        const url = `http://localhost:${port}/`;
        for (let attempt = 0; ; attempt++) {
            try {
                await fetch(url);
                break;
            } catch (error) {
                if (attempt > 120 || server.exitCode !== null) throw new Error(`server did not start: ${tail(log)}`, { cause: error });
                await new Promise((resolve) => setTimeout(resolve, 500));
            }
        }
        const problems = await usePage(url, options);
        report(name, problems.length === 0, problems.join('\n     '));
    } finally {
        const closed = new Promise((resolve) => server.once('exit', resolve));
        server.kill();
        await closed;
    }
};

const tsconfig = (compilerOptions, include) => JSON.stringify({
    // skipLibCheck stays off, so a broken declaration in the package fails too.
    compilerOptions: { strict: true, noEmit: true, jsx: 'react-jsx', target: 'es2022', lib: ['es2022', 'dom', 'dom.iterable'], skipLibCheck: false, types: [], ...compilerOptions },
    include
});

for (const react of reacts) {
    console.log(`\n@radui/ui ${args.published ? `${RADUI} from npm` : 'packed from this checkout'}, React ${VERSIONS[react].react}`);

    if (parts.includes('node') || parts.includes('types')) {
        const { cwd, remove } = project(react, {
            files: {
                ...NODE_FILES,
                'src/Demo.tsx': demo,
                'src/Demo.cts': 'import ui = require("@radui/ui"); import Dialog = require("@radui/ui/Dialog"); export const trigger = ui.Dialog.Trigger; export const dialog = Dialog;',
                'tsconfig.bundler.json': tsconfig({ module: 'esnext', moduleResolution: 'bundler' }, ['src/Demo.tsx']),
                'src/esm/package.json': '{ "type": "module" }',
                'src/esm/Demo.tsx': demo,
                'tsconfig.nodenext.json': tsconfig({ module: 'nodenext', moduleResolution: 'nodenext' }, ['src/esm/Demo.tsx']),
                'tsconfig.cjs.json': tsconfig({ module: 'nodenext', moduleResolution: 'nodenext' }, ['src/Demo.cts'])
            }
        });
        if (parts.includes('node')) {
            for (const file of ['check.cjs', 'check.mjs']) {
                const { ok, output } = run(cwd, process.execPath, file);
                report(file === 'check.cjs' ? 'CommonJS' : 'ES modules in Node', ok, ok ? output.trim() : tail(output));
            }
        }
        if (parts.includes('types')) {
            for (const mode of ['bundler', 'nodenext', 'cjs']) {
                const { ok, output } = run(cwd, process.execPath, 'node_modules/typescript/bin/tsc', '-p', `tsconfig.${mode}.json`);
                report(`types, ${mode}`, ok, ok ? '' : tail(output));
            }
        }
        remove();
    }

    if (parts.includes('vite')) {
        const { cwd, remove } = project(react, {
            type: 'module',
            dependencies: { vite: '8.4.6', '@vitejs/plugin-react': '6.4.0' },
            files: {
                'index.html': '<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>',
                'main.tsx': 'import { StrictMode } from "react"; import { createRoot } from "react-dom/client"; import Demo from "./Demo"; createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);',
                'vite.config.js': 'import react from "@vitejs/plugin-react"; export default { plugins: [react()] };',
                'Demo.tsx': demo
            }
        });
        const vite = 'node_modules/vite/bin/vite.js';
        await serve('Vite dev', cwd, [vite, '--port', String(port), '--strictPort'], { hydrated: false });
        const built = run(cwd, process.execPath, vite, 'build');
        report('Vite build', built.ok, built.ok ? '' : tail(built.output));
        if (built.ok) await serve('Vite preview', cwd, [vite, 'preview', '--port', String(port), '--strictPort'], { hydrated: false });
        remove();
    }

    if (parts.includes('next')) {
        const { cwd, remove } = project(react, {
            dependencies: { next: VERSIONS[react].next },
            files: {
                // What create-next-app writes; without it Next 14 picks the old "node" resolution, which can't read `exports`.
                'tsconfig.json': JSON.stringify({ compilerOptions: { strict: true, noEmit: true, jsx: 'preserve', module: 'esnext', moduleResolution: 'bundler', esModuleInterop: true, isolatedModules: true, resolveJsonModule: true, skipLibCheck: true, lib: ['dom', 'dom.iterable', 'esnext'], plugins: [{ name: 'next' }] }, include: ['next-env.d.ts', '**/*.ts', '**/*.tsx'], exclude: ['node_modules'] }),
                'app/layout.tsx': 'import type { ReactNode } from "react"; export const metadata = { title: "Consumer" }; export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }',
                // A Server Component that imports the library itself: this only builds if the 'use client' directives survived.
                'app/page.tsx': 'import { Badge } from "@radui/ui"; import Button from "@radui/ui/Button"; import Demo from "../Demo"; export default function Page() { return <><Badge>New</Badge><Button>From the server</Button><Demo /></>; }',
                'Demo.tsx': demo
            }
        });
        const next = 'node_modules/next/dist/bin/next';
        await serve(`Next ${VERSIONS[react].next} dev`, cwd, [next, 'dev', '-p', String(port)], { hydrated: true });
        // Next 16 builds with Turbopack by default and still has webpack; Next 14 builds with webpack.
        for (const flags of react === '19' ? [[], ['--webpack']] : [[]]) {
            fs.rmSync(path.join(cwd, '.next'), { recursive: true, force: true });
            const label = `Next ${VERSIONS[react].next} ${react === '18' || flags.length ? 'webpack' : 'Turbopack'}`;
            const built = run(cwd, process.execPath, next, 'build', ...flags);
            report(`${label} build`, built.ok, built.ok ? '' : tail(built.output));
            if (built.ok) await serve(`${label} start`, cwd, [next, 'start', '-p', String(port)], { hydrated: true });
        }
        remove();
    }
}
console.log(failures ? `\n${failures} failed` : '\nAll passed');
process.exitCode = failures ? 1 : 0;
