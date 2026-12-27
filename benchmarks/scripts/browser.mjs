import { chromium } from 'playwright';
import { bundle } from './lib.mjs';

/** CHROMIUM_PATH uses an installed browser instead of the one Playwright downloads. */
export const launch = () => chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    // The network flags keep the browser from phoning home while it is being timed.
    args: ['--js-flags=--expose-gc', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']
});

export const html = (script) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Benchmark</title><script type="module">${script.replaceAll('</script', '<\\/script')}</script></head>
<body><div id="root"></div></body>
</html>`;

/** A page of its own for one bundle, served from memory. */
export const openPage = async(browser, script, { init } = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    if (init) await page.addInitScript(init);
    await page.route('**/*', (route) => (route.request().url() === 'http://bench.test/'
        ? route.fulfill({ contentType: 'text/html', body: html(script) })
        : route.abort()));
    await page.goto('http://bench.test/');
    return { page, errors, close: () => context.close() };
};

const build = async(library, contents) => {
    const result = await bundle(library, {
        stdin: { contents, resolveDir: new URL('../src', import.meta.url).pathname, loader: 'tsx', sourcefile: 'entry.tsx' },
        outfile: 'out.js'
    });
    return result.outputFiles[0].text;
};

/** The fixture driven by the harness, with React included. */
export const buildHarness = (library, { component, scenario }) => build(library, `
import Fixture from './${library.src}/${component}';
import { install } from './harness';
install(Fixture, ${JSON.stringify(scenario)});`);

/** The fixture on its own, uncontrolled, between two plain buttons. */
export const buildPage = (library, component) => build(library, `
import { createRoot } from 'react-dom/client';
import Fixture from './${library.src}/${component}';
createRoot(document.getElementById('root')).render(<main><h1>Test page</h1><h2>Component</h2><button>Before</button><Fixture /><button>After</button></main>);`);
