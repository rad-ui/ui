import type { Page } from '@playwright/test';
import { build, type BuildOptions } from 'esbuild';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import * as sass from 'sass';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../..');

const bundle = async(contents: string, options: BuildOptions) => {
    const result = await build({
        stdin: { contents, resolveDir: directory, loader: 'tsx', sourcefile: 'entry.tsx' },
        bundle: true,
        write: false,
        logLevel: 'error',
        jsx: 'automatic',
        // Production React, so timings mean something.
        define: { 'process.env.NODE_ENV': '"production"' },
        tsconfig: path.join(root, 'tsconfig.json'),
        ...options
    });
    return result.outputFiles![0].text;
};

const PAGE_URL = 'http://component.test/';

const cache = new Map<string, Promise<string>>();
const cached = (key: string, make: () => Promise<string>) => {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key)!;
};

const themeCss = (theme: string) => cached(`css:${theme}`, async() => (
    sass.compile(path.join(root, `src/design-systems/${theme}/default.scss`), { loadPaths: [root], logger: sass.Logger.silent }).css
));

/** Mounts one component of a fixtures module on a blank page, with a theme's styles unless `theme` is null. */
export const mount = async(page: Page, fixtures: string, name: string, { theme = 'clarity', hydrate = false }: { theme?: string | null; hydrate?: boolean } = {}) => {
    const imports = `import React from 'react'; import * as fixtures from './${fixtures}'; const element = React.createElement(fixtures['${name}']);`;
    let html = '';
    if (hydrate) {
        const server = await cached(`server:${fixtures}:${name}`, () => bundle(
            `${imports} import { renderToString } from 'react-dom/server'; export default renderToString(element);`,
            { platform: 'node', format: 'cjs', define: { 'process.env.NODE_ENV': '"development"' } }
        ));
        const module = { exports: {} as { default: string } };
        // eslint-disable-next-line no-new-func
        new Function('module', 'exports', 'require', server)(module, module.exports, createRequire(import.meta.url));
        html = module.exports.default;
    }
    const script = await cached(`client:${fixtures}:${name}:${hydrate}`, () => bundle(
        hydrate
            ? `${imports} import { hydrateRoot } from 'react-dom/client'; (window as any).__hydrate = () => hydrateRoot(document.getElementById('root')!, element);`
            : `${imports} import { createRoot } from 'react-dom/client'; createRoot(document.getElementById('root')!).render(element);`,
        { platform: 'browser', format: 'iife', ...(hydrate ? { define: { 'process.env.NODE_ENV': '"development"' } } : null) }
    ));
    const document = `<!doctype html><html lang="en"><head><title>Test</title><style>${theme ? await themeCss(theme) : ''}</style></head><body ${theme ? `data-rad-ui-design-system="${theme}"` : ''}><main id="root">${html}</main></body></html>`;
    // A real navigation, answered here: after a second setContent, Chromium ignores setPointerCapture.
    await page.unrouteAll();
    await page.route(PAGE_URL, (route) => route.fulfill({ contentType: 'text/html', body: document }));
    await page.goto(PAGE_URL);
    await page.addScriptTag({ content: script });
    return html;
};
