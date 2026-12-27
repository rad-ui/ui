/**
 * Timings for a 10,000 x 20 grid in Chromium with production React. Not a test: numbers depend on
 * the machine. Run with `npx tsx e2e/browser/data-grid.perf.ts` (CHROMIUM_PATH as for the tests).
 */
import { chromium } from '@playwright/test';
import { mount } from './utils';

const percentile = (values: number[], p: number) => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(values.length * p))];
const summary = (values: number[]) => `median ${percentile(values, 0.5).toFixed(1)} ms, p95 ${percentile(values, 0.95).toFixed(1)} ms, max ${Math.max(...values).toFixed(1)} ms`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage();

await mount(page, 'data-grid.fixtures', 'Large');
await page.getByRole('grid').waitFor();
await page.waitForTimeout(500);
console.log('rows in the DOM', await page.getByRole('row').count(), 'of 10001; cells', await page.locator('[aria-colindex]').count());

// Scrolling: time from the scroll event to the end of its handlers, frame gaps, and rows missing from view.
for (const [name, step] of [['steady scroll, 120 px per frame', 120], ['fast scroll, 1,500 px per frame', 1500]] as const) {
    const result = await page.evaluate(async(distance) => {
        const root = document.querySelector('[role="grid"]')!;
        root.scrollTop = 0;
        await new Promise((resolve) => setTimeout(resolve, 200));
        const work: number[] = [];
        const gaps: number[] = [];
        let blank = 0;
        let started = 0;
        root.addEventListener('scroll', () => { started = performance.now(); }, { capture: true });
        // Added after the grid's own listener, so it runs when that is done.
        root.addEventListener('scroll', () => { work.push(performance.now() - started); });
        let previous = performance.now();
        for (let frame = 0; frame < 150; frame += 1) {
            root.scrollTop += distance;
            await new Promise<void>((resolve) => requestAnimationFrame((now) => {
                gaps.push(now - previous);
                previous = now;
                // Scroll handlers have run by now; this is what will be painted.
                const box = root.getBoundingClientRect();
                const rows = Array.from(root.querySelectorAll('[data-slot="data-grid-row"]')).map((row) => row.getBoundingClientRect());
                if (!rows.some((row) => row.top <= box.top + 34) || !rows.some((row) => row.bottom >= box.bottom - 2)) blank += 1;
                resolve();
            }));
        }
        return { work, gaps: gaps.slice(1), blank };
    }, step);
    console.log(`${name}: work ${summary(result.work)}; frame ${summary(result.gaps)}; frames with rows missing ${result.blank} of 150`);
}

const timed = async(name: string, keys: string[], times: number) => {
    const values: number[] = [];
    for (let index = 0; index < times; index += 1) {
        await page.evaluate(() => {
            (window as any).__key = new Promise((resolve) => {
                const once = new AbortController();
                document.addEventListener('keydown', ({ key }) => {
                    if (key === 'Control') return;
                    once.abort();
                    const start = performance.now();
                    requestAnimationFrame(() => setTimeout(() => resolve(performance.now() - start)));
                }, { capture: true, signal: once.signal });
            });
        });
        await page.keyboard.press(keys[index % keys.length]);
        values.push(await page.evaluate(() => (window as any).__key));
    }
    console.log(`${name}: key to painted frame ${summary(values)}`);
};
await page.getByRole('gridcell').first().click();
await timed('ArrowRight', ['ArrowRight'], 19);
await timed('ArrowDown', ['ArrowDown'], 60);
await timed('PageDown', ['PageDown'], 30);
await timed('Control+End, Control+Home', ['Control+End', 'Control+Home'], 20);
await timed('select all 10,000 (Control+A), first press', ['Control+a'], 1);

const sort = await page.evaluate(async() => {
    const trigger = document.querySelectorAll<HTMLElement>('[data-slot="data-grid-sort-trigger"]')[3];
    const values: number[] = [];
    for (let index = 0; index < 4; index += 1) {
        const start = performance.now();
        trigger.click();
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
        values.push(performance.now() - start);
    }
    return values;
});
console.log(`sort 10,000 rows: press to painted frame ${summary(sort)}`);
await browser.close();
