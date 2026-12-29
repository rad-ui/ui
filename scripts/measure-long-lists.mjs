/**
 * Measures how long Combobox, Select and Autocomplete keep the browser busy with many options,
 * rendered in full and `virtualized`, in Chromium with production React.
 *
 *   node scripts/measure-long-lists.mjs [--count 10000] [--lists combobox,select] [--virtualized-only]
 *
 * Set CHROMIUM_PATH to use a browser that Playwright didn't install. Numbers are main-thread
 * milliseconds (script, style and layout) per action, so compare them on one machine only.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const option = (name, fallback) => {
    const index = process.argv.indexOf(`--${name}`);
    return index === -1 ? fallback : process.argv[index + 1];
};
const count = Number(option('count', 10_000));
const lists = option('lists', 'combobox,select,autocomplete').split(',');
const modes = process.argv.includes('--virtualized-only') ? [true] : [false, true];
const REPEAT = 5;

const { outputFiles } = await build({
    entryPoints: [path.join(root, 'scripts/fixtures/long-lists.tsx')],
    bundle: true,
    write: false,
    logLevel: 'error',
    format: 'iife',
    jsx: 'automatic',
    tsconfig: path.join(root, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"production"' }
});
const html = '<!doctype html><meta charset="utf-8"><div id="root"></div><script src="/page.js"></script>';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function measure(list, virtualized) {
    const page = await browser.newPage({ viewport: { width: 800, height: 700 } });
    page.setDefaultTimeout(300_000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('http://lists.test/**', (route) => (route.request().url().endsWith('/page.js')
        ? route.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text })
        : route.fulfill({ contentType: 'text/html', body: html })));
    await page.goto(`http://lists.test/?count=${count}&virtualized=${virtualized ? 1 : 0}&list=${list}`);
    const session = await page.context().newCDPSession(page);
    await session.send('Performance.enable');
    const busy = async() => {
        const { metrics } = await session.send('Performance.getMetrics');
        return metrics.find((metric) => metric.name === 'TaskDuration').value * 1000;
    };
    // Two frames after the action, everything it caused has been drawn.
    const settle = () => page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50)));
    }));
    const time = async(action) => {
        await settle();
        const before = await busy();
        await action();
        await settle();
        return await busy() - before;
    };
    const median = async(action) => {
        const times = [];
        for (let index = 0; index < REPEAT; index++) times.push(await time(() => action(index)));
        return times.sort((a, b) => a - b)[Math.floor(REPEAT / 2)];
    };

    const result = { list, virtualized };
    result.open = await time(() => page.getByTestId('open').click());
    await page.getByRole('option').first().waitFor();
    await settle();
    result['options in the page'] = await page.getByRole('option').count();
    result['arrow key'] = await median(() => page.keyboard.press('ArrowDown'));
    if (list !== 'autocomplete') result['End key'] = await time(() => page.keyboard.press('End'));
    result[list === 'select' ? 'typeahead key' : 'typed character'] = await time(() => page.keyboard.press(list === 'select' ? 'o' : '9'));
    if (errors.length) result.errors = errors.join('; ');
    await page.close();
    return result;
}

const results = [];
for (const list of lists) {
    for (const virtualized of modes) {
        const result = await measure(list, virtualized);
        results.push(Object.fromEntries(Object.entries(result).map(([key, value]) => [key, typeof value === 'number' ? Math.round(value * 10) / 10 : value])));
        console.log(JSON.stringify(results.at(-1)));
    }
}
await browser.close();
console.log(`\nMain-thread ms with ${count} options`);
console.table(results);
