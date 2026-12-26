// Bundles the audit page from src/ and serves it. Playwright starts this; run it by hand to
// look at a fixture: `node e2e/audit/serve.mjs`, then open http://127.0.0.1:8201/?c=Dialog
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.AUDIT_PORT ?? 8201);

const { outputFiles } = await build({
    entryPoints: [path.join(here, 'page/main.tsx')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    jsx: 'automatic',
    sourcemap: 'inline',
    define: { 'process.env.NODE_ENV': '"development"' },
    tsconfig: path.resolve(here, '../../tsconfig.json')
});
const script = outputFiles[0].contents;
const html = await readFile(path.join(here, 'page/index.html'));

createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    if (pathname === '/page.js') {
        response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }).end(script);
    } else if (pathname === '/') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html);
    } else {
        response.writeHead(404).end();
    }
}).listen(port, '127.0.0.1', () => console.log(`Audit page on http://127.0.0.1:${port}`));
