import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { build } from 'esbuild';
import { compile } from 'sass';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const css = compile(path.join(root, 'src/design-systems/clarity/default.scss'), { loadPaths: [root], silenceDeprecations: ['import'] }).css;

const bundle = async(contents: string, platform: 'browser' | 'node') => {
    const result = await build({
        stdin: { contents, resolveDir: here, loader: 'tsx', sourcefile: 'entry.tsx' },
        bundle: true,
        format: platform === 'node' ? 'cjs' : 'iife',
        platform,
        write: false,
        jsx: 'automatic',
        logLevel: 'error',
        define: { 'process.env.NODE_ENV': '"development"' },
        tsconfig: path.join(root, 'tsconfig.json')
    });
    return result.outputFiles[0].text;
};

const html = (body: string) => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dates</title><style>${css}</style></head><body data-rad-ui-design-system="clarity"><div id="root">${body}</div></body></html>`;

/** Mounts a component from date-components in the page, without server HTML. */
const mount = async(page: Page, name: string) => {
    const script = await bundle(`import { createRoot } from 'react-dom/client'; import { ${name} as App } from './date-components'; createRoot(document.getElementById('root')!).render(<App />);`, 'browser');
    await page.setContent(html(''));
    await page.addScriptTag({ content: script });
    await expect(page.locator('main')).toBeVisible();
};

/** Renders on a "server" in another time zone and language, then hydrates in the page. */
const hydrate = async(page: Page, name: string, server: { TZ: string; LC_ALL: string }) => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rad-dates-')), 'server.cjs');
    fs.writeFileSync(file, await bundle(`import { renderToString } from 'react-dom/server'; import { Done, ${name} as App } from './date-components'; process.stdout.write(renderToString(<><App /><Done /></>));`, 'node'));
    const markup = execFileSync(process.execPath, [file], { env: { ...process.env, ...server }, encoding: 'utf8' });
    fs.rmSync(path.dirname(file), { recursive: true });
    const problems: string[] = [];
    page.on('console', (message) => { if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text()); });
    page.on('pageerror', (error) => problems.push(String(error)));
    await page.setContent(html(markup));
    const before = await page.locator('#root').innerHTML();
    const script = await bundle(`import { hydrateRoot } from 'react-dom/client'; import { Done, ${name} as App } from './date-components';
        hydrateRoot(document.getElementById('root')!, <><App /><Done /></>, { onRecoverableError: (error) => console.error('recovered: ' + error) });`, 'browser');
    await page.addScriptTag({ content: script });
    await page.waitForFunction(() => (window as unknown as { hydrated?: boolean }).hydrated);
    return { before, markup, problems };
};

const day = (page: Page, date: string) => page.locator(`button[data-date="${date}"]`);
const segment = (page: Page, unit: string, index = 0) => page.locator(`input[data-type="${unit}"]`).nth(index);
const shown = (page: Page) => page.locator('[role="spinbutton"]').evaluateAll((nodes) => nodes.map((node) => (node as HTMLInputElement).value || '_').join(' '));

test.describe('server HTML from another time zone and language', () => {
    // It's 10 July on the server, 9 July in the browser.
    const now = new Date('2026-07-09T20:00:00Z');

    for (const name of ['Unknown', 'StrictUnknown']) {
        test.describe(name, () => {
            test.use({ timezoneId: 'America/Los_Angeles', locale: 'ar-EG' });
            test('hydrates without a mismatch, then shows the browser\'s own', async({ page }) => {
                await page.clock.setFixedTime(now);
                const { markup, problems } = await hydrate(page, name, { TZ: 'Pacific/Kiritimati', LC_ALL: 'de_DE.UTF-8' });
                // The server doesn't guess the user's month.
                expect(markup).toMatch(/data-testid="calendar"[^>]*visibility:hidden|visibility:hidden[^>]*data-testid="calendar"/);
                expect(markup).not.toContain('aria-current');
                expect(problems).toEqual([]);
                await expect(page.getByTestId('calendar')).toBeVisible();
                await expect(page.locator('[aria-current="date"]')).toHaveAttribute('data-date', '2026-07-09');
                await expect(page.locator('[data-slot="calendar-heading"]')).toHaveText('يوليو ٢٠٢٦');
                await expect(page.locator('[data-slot="date-field-segments"]').first()).toHaveAttribute('dir', 'rtl');
                await expect(page.locator('[data-slot="date-picker-value"]')).toContainText('٢٠٢٦');
            });
        });
    }

    test.describe('a picker that starts open', () => {
        test.use({ timezoneId: 'America/Los_Angeles', locale: 'ar-EG' });
        test('hydrates, and focus lands on the browser\'s today', async({ page }) => {
            await page.clock.setFixedTime(now);
            const { problems } = await hydrate(page, 'StrictOpen', { TZ: 'Pacific/Kiritimati', LC_ALL: 'de_DE.UTF-8' });
            await expect(day(page, '2026-07-09')).toBeFocused();
            expect(problems).toEqual([]);
            await page.keyboard.press('Enter');
            await expect(page.getByTestId('popup')).toHaveCount(0);
            await expect(page.getByTestId('trigger')).toBeFocused();
            expect(await shown(page)).toBe('٠٩ ٠٧ ٢٠٢٦');
        });
    });

    test.describe('with the locale and today given', () => {
        test.use({ timezoneId: 'America/Los_Angeles', locale: 'en-US' });
        test('the server HTML is final', async({ page }) => {
            const { before, problems } = await hydrate(page, 'Known', { TZ: 'Pacific/Kiritimati', LC_ALL: 'de_DE.UTF-8' });
            expect(problems).toEqual([]);
            expect(await page.locator('#root').innerHTML()).toBe(before);
            await expect(page.getByRole('grid', { name: 'juillet 2026' })).toBeVisible();
        });
    });
});

for (const [timezoneId, instant, today] of [
    ['Asia/Kolkata', '2026-07-09T18:31:00Z', '2026-07-10'], // one minute past midnight
    ['America/New_York', '2026-07-10T03:59:00Z', '2026-07-09'], // one minute to midnight
    ['Pacific/Kiritimati', '2026-07-09T12:00:00Z', '2026-07-10'],
    ['Pacific/Pago_Pago', '2026-07-09T12:00:00Z', '2026-07-09'],
    ['America/New_York', '2026-03-08T07:30:00Z', '2026-03-08'], // the clocks have just gone forward
    ['Europe/London', '2026-10-25T01:30:00Z', '2026-10-25'], // and back
    ['Africa/Cairo', '2026-04-24T00:30:00Z', '2026-04-24'] // this day has no midnight
]) {
    test.describe(`${timezoneId} at ${instant}`, () => {
        test.use({ timezoneId, locale: 'en-US' });
        test('picks and submits the day that was pressed', async({ page }) => {
            await page.clock.setFixedTime(new Date(instant));
            await mount(page, 'Single');
            await page.getByTestId('trigger').click();
            await expect(day(page, today)).toBeFocused();
            await expect(day(page, today)).toHaveAttribute('aria-current', 'date');
            await day(page, today).click();
            await page.getByRole('button', { name: 'Save' }).click();
            await expect(page.getByTestId('saved')).toHaveText(`{"visit":"${today}"}`);
        });
    });
}

test.describe('picker with mouse and keyboard', () => {
    test.use({ locale: 'en-US', timezoneId: 'Asia/Kolkata' });

    test('keeps focus inside while open and gives it back', async({ page }) => {
        await mount(page, 'Required');
        await page.getByTestId('trigger').click();
        await expect(day(page, '2026-07-09')).toBeFocused();
        // The popup sends focus from its end back to its start a frame later, so each stop is waited for.
        for (const stop of [page.locator('[data-slot="calendar-previous"]'), page.locator('[data-slot="calendar-next"]'), day(page, '2026-07-09')]) {
            await page.keyboard.press('Tab');
            await expect(stop).toBeFocused();
        }
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('popup')).toHaveCount(0);
        await expect(page.getByTestId('trigger')).toBeFocused();
    });

    test('focus stays on a day through two years of Page Down', async({ page }) => {
        await mount(page, 'Required');
        await page.getByTestId('trigger').click();
        await expect(day(page, '2026-07-09')).toBeFocused();
        for (let press = 0; press < 24; press += 1) await page.keyboard.press('PageDown');
        await expect(day(page, '2028-07-09')).toBeFocused();
        await page.keyboard.press('Shift+PageUp');
        await expect(day(page, '2027-07-09')).toBeFocused();
        await page.keyboard.press('Space');
        expect(await shown(page)).toBe('07 09 2027');
        await expect(page.getByTestId('trigger')).toBeFocused();
    });

    test('Alt + Down opens from a segment, and closing returns there', async({ page }) => {
        await mount(page, 'Required');
        await segment(page, 'day').click();
        await page.keyboard.press('Alt+ArrowDown');
        await expect(day(page, '2026-07-09')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(segment(page, 'day')).toBeFocused();
    });

    test('pressing another control closes the calendar and focuses that control', async({ page }) => {
        await mount(page, 'Required');
        await page.getByTestId('trigger').click();
        await expect(day(page, '2026-07-09')).toBeFocused();
        await page.getByLabel('Before').click();
        await expect(page.getByTestId('popup')).toHaveCount(0);
        await expect(page.getByLabel('Before')).toBeFocused();
    });

    test('pressing the trigger again closes it', async({ page }) => {
        await mount(page, 'Required');
        await page.getByTestId('trigger').click();
        await expect(page.getByTestId('popup')).toBeVisible();
        await page.getByTestId('trigger').click();
        await expect(page.getByTestId('popup')).toHaveCount(0);
    });

    test('a range previews under the mouse, over two months', async({ page }) => {
        await mount(page, 'Range');
        await page.getByTestId('trigger').click();
        await day(page, '2026-07-30').click();
        await day(page, '2026-08-02').hover();
        await expect(page.locator('button[data-selected]')).toHaveCount(4);
        await day(page, '2026-07-28').hover();
        await expect(page.locator('button[data-selected]')).toHaveCount(3);
        await expect(day(page, '2026-07-28')).toHaveAttribute('data-range-start', '');
        await day(page, '2026-08-03').click();
        await expect(page.getByTestId('popup')).toHaveCount(0);
        expect(await shown(page)).toBe('07 30 2026 08 03 2026');
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByTestId('saved')).toHaveText('{"visit":"2026-07-30/2026-08-03"}');
    });

    test('a range by keyboard alone; Escape first gives up the start', async({ page }) => {
        await mount(page, 'Range');
        await page.getByTestId('trigger').focus();
        await page.keyboard.press('Enter');
        await expect(day(page, '2026-07-09')).toBeFocused();
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowDown');
        await expect(page.locator('button[data-selected]')).toHaveCount(8);
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('popup')).toBeVisible();
        await expect(page.locator('button[data-selected]')).toHaveCount(0);
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Enter');
        expect(await shown(page)).toBe('07 15 2026 07 16 2026');
    });
});

test('handlers of the consumer\'s own run next to ours on every part', async({ page }) => {
    await mount(page, 'Handlers');
    await segment(page, 'month').click();
    await page.keyboard.press('ArrowDown');
    expect(await shown(page)).toBe('06 07 2026 07 14 2026');
    await page.getByTestId('trigger').click();
    await expect(day(page, '2026-06-07')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(day(page, '2026-06-08')).toBeFocused();
    for (const name of ['Next month', 'Previous month']) {
        await page.getByRole('button', { name }).click();
        await page.keyboard.press('Shift');
    }
    await day(page, '2026-06-10').click();
    await day(page, '2026-06-12').hover();
    await expect(page.locator('button[data-selected]')).toHaveCount(3);
    await day(page, '2026-06-12').click();
    await expect(page.getByTestId('popup')).toHaveCount(0);
    expect(await shown(page)).toBe('06 10 2026 06 12 2026');
    await expect(page.getByTestId('trigger')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(day(page, '2026-06-10')).toBeFocused();
    await page.getByRole('button', { name: 'Close' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('popup')).toHaveCount(0);
    await expect(page.getByTestId('trigger')).toBeFocused();
    await page.getByRole('button', { name: 'Clear' }).focus();
    await page.keyboard.press('Enter');
    await expect(segment(page, 'month')).toBeFocused();
    const calls = await page.evaluate(() => (window as unknown as { calls: Record<string, number> }).calls);
    const expected = ['root', 'input', 'segment', 'clear', 'trigger', 'content', 'calendar', 'previous', 'next', 'grid', 'day', 'close']
        .flatMap((part) => ['click', 'keydown', 'focus'].map((type) => `${part} ${type}`));
    expect(expected.filter((name) => !calls[name])).toEqual([]);
});

test.describe('typing', () => {
    test.use({ locale: 'en-US' });

    test('types, corrects, pastes and clears with real keys', async({ page }) => {
        await mount(page, 'Single');
        await segment(page, 'month').click();
        await page.keyboard.type('7/9/2026');
        expect(await shown(page)).toBe('07 09 2026');
        await expect(segment(page, 'year')).toBeFocused();
        // Over a digit that's already there.
        await segment(page, 'day').click();
        await page.keyboard.type('09');
        await segment(page, 'day').click();
        await page.keyboard.type('19');
        expect(await shown(page)).toBe('07 19 2026');
        await segment(page, 'day').click();
        await page.keyboard.press('Backspace');
        expect(await shown(page)).toBe('07 _ 2026');
        await page.keyboard.press('Backspace');
        await expect(segment(page, 'month')).toBeFocused();

        // Segments that fill up move on by themselves; the separators typed after them skip nothing.
        await segment(page, 'month').click();
        await page.keyboard.type('03/04/2025');
        expect(await shown(page)).toBe('03 04 2025');

        // Paste through the real clipboard.
        await page.getByLabel('Before').fill('5 Dec 2027');
        await page.getByLabel('Before').press('ControlOrMeta+a');
        await page.getByLabel('Before').press('ControlOrMeta+c');
        await segment(page, 'day').click();
        await page.keyboard.press('ControlOrMeta+v');
        expect(await shown(page)).toBe('12 05 2027');

        await page.getByRole('button', { name: 'Clear' }).click();
        expect(await shown(page)).toBe('_ _ _');
        await expect(segment(page, 'month')).toBeFocused();
    });

    test('a press between segments, or on a separator, edits the date', async({ page }) => {
        await mount(page, 'Single');
        await page.locator('[data-slot="date-field-literal"]').first().click();
        await expect(segment(page, 'month')).toBeFocused();
    });

    test('native validation blocks submission and focuses the first empty segment', async({ page }) => {
        await mount(page, 'Required');
        await segment(page, 'month').click();
        await page.keyboard.type('07');
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByTestId('saved')).toBeEmpty();
        await expect(segment(page, 'day')).toBeFocused();
        await expect(page.locator('[data-slot="date-picker-root"]')).toHaveAttribute('data-invalid', '');
        await page.keyboard.type('01');
        await page.keyboard.type('2026');
        // Before `min`. The browser writes this date in the computer's own order, whatever the page's locale.
        const input = page.locator('[data-slot="date-form-validation"]');
        expect(await input.evaluate((node: HTMLInputElement) => [node.validity.rangeUnderflow, node.validationMessage])).toEqual([true, expect.stringMatching(/07\/05\/2026|05\/07\/2026/)]);
        await segment(page, 'day').click();
        await page.keyboard.type('05');
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByTestId('saved')).toHaveText('{"visit":"2026-07-05"}');
        await page.getByRole('button', { name: 'Reset' }).click();
        await expect.poll(() => shown(page)).toBe('_ _ _');
    });

    test('a day that doesn\'t exist blocks submission until it\'s corrected', async({ page }) => {
        await mount(page, 'Single');
        await segment(page, 'month').click();
        await page.keyboard.type('02302026');
        const mismatch = () => page.locator('[data-slot="date-form-validation"]').evaluate((node: HTMLInputElement) => node.validity.patternMismatch);
        expect(await mismatch()).toBe(true);
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.locator('[data-slot="date-picker-root"]')).toHaveAttribute('data-invalid', '');
        await expect(page.getByTestId('saved')).toBeEmpty();
        await segment(page, 'day').click();
        await page.keyboard.type('28');
        expect(await mismatch()).toBe(false);
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByTestId('saved')).toHaveText('{"visit":"2026-02-28"}');
    });

    test('in a Field: the label focuses it, and Form points at what is missing', async({ page }) => {
        await mount(page, 'InField');
        await page.getByText('Date of birth').click();
        await expect(segment(page, 'month')).toBeFocused();
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByText('Enter a date.')).toBeVisible();
        await expect(segment(page, 'month')).toBeFocused();
        await page.keyboard.type('02291992');
        await expect(page.getByText('Enter a date.')).toHaveCount(0);
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.getByTestId('saved')).toHaveText('{"birthday":"1992-02-29"}');
    });
});

test.describe('touch', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 }, locale: 'en-US' });

    test('taps pick a range; the popup fits the screen', async({ page }) => {
        await mount(page, 'OneMonthRange');
        await page.getByTestId('trigger').tap();
        const popup = page.getByTestId('popup');
        await expect(popup).toBeVisible();
        const box = await popup.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(360);
        // Nothing sticks out of the popup.
        const last = await day(page, '2026-07-31').boundingBox();
        expect(last!.y + last!.height).toBeLessThanOrEqual(box!.y + box!.height);
        const target = await day(page, '2026-07-14').boundingBox();
        expect(Math.min(target!.width, target!.height)).toBeGreaterThanOrEqual(24);
        await day(page, '2026-07-14').tap();
        await expect(page.locator('button[data-selected]')).toHaveCount(1);
        await page.getByRole('button', { name: 'Next month' }).tap();
        await day(page, '2026-08-03').tap();
        await expect(popup).toHaveCount(0);
        expect(await shown(page)).toBe('07 14 2026 08 03 2026');
    });

    test('a tapped segment asks for the number keyboard and takes inserted text', async({ page }) => {
        await mount(page, 'Single');
        await segment(page, 'month').tap();
        await expect(segment(page, 'month')).toBeFocused();
        await expect(segment(page, 'month')).toHaveAttribute('inputmode', 'numeric');
        // Smaller text would make iOS zoom in.
        expect(await segment(page, 'month').evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(16);
        // How on-screen keyboards type: no key events.
        for (const char of '12') await page.keyboard.insertText(char);
        await expect(segment(page, 'day')).toBeFocused();
        for (const char of '252026') await page.keyboard.insertText(char);
        expect(await shown(page)).toBe('12 25 2026');
    });
});

test.describe('direction', () => {
    const inOrder = (page: Page, testId: string) => page.getByTestId(testId).locator('[role="spinbutton"]').evaluateAll((nodes) =>
        nodes.map((node) => ({ x: node.getBoundingClientRect().x, type: node.getAttribute('data-type')![0] })).sort((a, b) => a.x - b.x).map(({ type }) => type).join(''));

    test('segments sit where the locale\'s own text puts the numbers', async({ page }) => {
        await mount(page, 'Directions');
        for (const locale of ['en-US', 'de', 'he', 'fa-IR', 'ur', 'ar-EG', 'ar-AE', 'ja']) {
            // Where the browser draws day, month and year in the same date as plain text.
            const expected = await page.evaluate((tag) => {
                const formatter = new Intl.DateTimeFormat(tag, { calendar: 'gregory', timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' });
                const element = document.createElement('div');
                element.dir = ['he', 'fa-IR', 'ur', 'ar-EG', 'ar-AE'].includes(tag) ? 'rtl' : 'ltr';
                document.body.append(element);
                const node = document.createTextNode('');
                element.append(node);
                let offset = 0;
                const spots = formatter.formatToParts(new Date('2026-07-09T00:00Z')).map(({ type, value }) => {
                    const from = offset;
                    offset += value.length;
                    node.data += value;
                    return { type, from, to: offset };
                }).filter(({ type }) => type !== 'literal');
                const order = spots.map(({ type, from, to }) => {
                    const range = document.createRange();
                    range.setStart(node, from);
                    range.setEnd(node, to);
                    return { type: type[0], x: range.getBoundingClientRect().x };
                }).sort((a, b) => a.x - b.x).map(({ type }) => type).join('');
                element.remove();
                return order;
            }, locale);
            expect(`${locale} ${await inOrder(page, locale)}`).toBe(`${locale} ${expected}`);
        }
    });

    test('in a right-to-left calendar, Left goes to the next day, which is on the left', async({ page }) => {
        await mount(page, 'Directions');
        await day(page, '2026-07-09').focus();
        const from = await day(page, '2026-07-09').boundingBox();
        await page.keyboard.press('ArrowLeft');
        await expect(day(page, '2026-07-10')).toBeFocused();
        const to = await day(page, '2026-07-10').boundingBox();
        expect(to!.x).toBeLessThan(from!.x);
        await expect(day(page, '2026-07-10')).toHaveText('١٠');
    });
});

for (const name of ['LightRange', 'DarkRange']) {
    test(`${name}: axe finds nothing, contrast included`, async({ page }) => {
        await mount(page, name);
        const check = async() => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => `${node.html.slice(0, 160)} ${node.any[0]?.message ?? ''}`).join(' | ')}`);
        expect(await check()).toEqual([]);
        await page.getByTestId('trigger').click();
        await expect(day(page, '2026-07-07')).toBeFocused();
        await expect(page.getByTestId('popup')).toHaveCSS('opacity', '1');
        expect(await check()).toEqual([]);
        // The popup is drawn in the theme it belongs to.
        await page.screenshot({ path: test.info().outputPath(`${name}.png`) });
    });
}
