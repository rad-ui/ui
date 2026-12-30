#!/usr/bin/env node
// Checks the styled components of the shadcn registry (docs/registry/ui):
// strict types, no console errors, axe in every state, and the behaviour a
// person would notice, all in Chromium against the published @radui/ui.
//
//   node evals/check-registry.mjs              builds registry/demo.tsx here
//   node evals/check-registry.mjs --url <url>  the same demo served by an app
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import { audit, expectWithin as expect, launch, openPage, usePreinstalledChromium } from './lib/browser.mjs';
import { bundle } from './lib/bundle.mjs';
import { typecheck } from './lib/typecheck.mjs';
import { createWorkspace, repoRoot } from './lib/workspace.mjs';

const require = createRequire(import.meta.url);
const { values } = parseArgs({ options: { url: { type: 'string' }, screenshots: { type: 'string' } } });
const source = path.join(repoRoot, 'docs', 'registry', 'ui');
const names = JSON.parse(fs.readFileSync(path.join(source, 'registry.json'), 'utf8')).items.map((item) => item.name);

const UTILS = `import { clsx, type ClassValue } from 'clsx'
export const cn = (...inputs: ClassValue[]) => clsx(inputs)
`;

/** The demo as one page, with the files laid out the way the shadcn CLI lays them out. */
const buildDemo = async (workspace) => {
    const file = (name) => path.join(workspace.directory, name);
    fs.mkdirSync(file('components/ui'), { recursive: true });
    fs.mkdirSync(file('lib'));
    fs.writeFileSync(file('lib/utils.ts'), UTILS);
    fs.symlinkSync(path.join(repoRoot, 'node_modules', 'clsx'), file('node_modules/clsx'), 'dir');
    const components = names.map((name) => {
        fs.copyFileSync(path.join(source, `${name}.tsx`), file(`components/ui/${name}.tsx`));
        return file(`components/ui/${name}.tsx`);
    });
    fs.copyFileSync(path.join(repoRoot, 'evals', 'registry', 'demo.tsx'), file('demo.tsx'));

    const unused = names.filter((name) => !fs.readFileSync(file('demo.tsx'), 'utf8').includes(`@/components/ui/${name}"`));
    if (unused.length) throw new Error(`evals/registry/demo.tsx doesn't use: ${unused.join(', ')}`);

    const alias = { '@/*': [`${workspace.directory}/*`] };
    const errors = [...typecheck([...components, file('demo.tsx')], workspace, { paths: alias })]
        .flatMap(([name, problems]) => problems.map((problem) => `${path.basename(name)} ${problem}`));
    if (errors.length) throw new Error(`Type errors:\n${errors.join('\n')}`);

    const tokens = fs.readFileSync(path.join(repoRoot, 'evals', 'registry', 'tokens.css'), 'utf8');
    const { css } = await require('postcss')([require('@tailwindcss/postcss')({ base: repoRoot })])
        .process(`@import "tailwindcss" source(none);\n@source "${workspace.directory}";\n${tokens}`, { from: path.join(repoRoot, 'evals', 'registry.css') });
    const html = await bundle(file('demo.tsx'), workspace, { theme: false, alias: { '@': workspace.directory } });
    return html.replace('</style>', () => `${css}</style>`);
};

/** Drives the demo. Every wait is on a visible result, never on time. */
const check = async (page, auditState) => {
    const button = (name) => page.getByRole('button', { name, exact: true });
    await auditState('at rest');

    await button('Open dialog').click();
    const dialog = page.getByRole('dialog', { name: 'Edit profile' });
    await expect(dialog).toBeVisible();
    await expect.poll(async () => {
        const box = await dialog.boundingBox();
        const { width, height } = page.viewportSize();
        return Math.abs(box.x + box.width / 2 - width / 2) < 12 && Math.abs(box.y + box.height / 2 - height / 2) < 2;
    }, { message: 'the dialog is centred' }).toBe(true);
    await auditState('dialog');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button('Open dialog')).toBeFocused();

    await button('Open alert').click();
    const alert = page.getByRole('alertdialog', { name: 'Delete project?' });
    await expect(alert).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(alert).toBeVisible();
    await auditState('alert dialog');
    await button('Cancel').click();
    await expect(alert).toBeHidden();

    for (const side of ['bottom', 'right']) {
        await button(`Open ${side} drawer`).click();
        const drawer = page.getByRole('dialog', { name: `Filters ${side}` });
        await expect(drawer).toBeVisible();
        await expect.poll(async () => {
            const box = await drawer.boundingBox();
            const { width, height } = page.viewportSize();
            return side === 'bottom' ? Math.round(box.y + box.height) === height : Math.round(box.x + box.width) >= width - 16 && box.x < width;
        }, { message: `the ${side} drawer reached its edge` }).toBe(true);
        await auditState(`${side} drawer`);
        if (side === 'right') {
            await button('Apply').click();
        } else {
            const box = await drawer.boundingBox();
            const x = box.x + box.width / 2;
            await page.mouse.move(x, box.y + 20);
            await page.mouse.down();
            await page.mouse.move(x, box.y + 60, { steps: 4 });
            await page.mouse.move(x, box.y + box.height, { steps: 8 });
            await page.mouse.up();
        }
        await expect(drawer).toBeHidden();
    }

    await button('Open popover').click();
    await expect(page.getByRole('dialog', { name: 'Share' })).toBeVisible();
    await auditState('popover');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Share' })).toBeHidden();

    await button('Hover me').hover();
    await expect(page.getByRole('tooltip')).toHaveText('Saves the draft');
    await auditState('tooltip');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();

    await button('Open menu').click();
    await expect(page.getByRole('menu').first()).toBeVisible();
    await auditState('menu');
    const grid = page.getByRole('menuitemcheckbox', { name: 'Show grid' });
    await grid.click();
    await expect(grid).toHaveAttribute('aria-checked', 'false');
    await page.getByRole('menuitemradio', { name: 'By date' }).click();
    await expect(page.getByRole('menuitemradio', { name: 'By date' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitem', { name: 'More' }).press('ArrowRight');
    await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Archive' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);

    await button('Open menu').click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const toast = page.getByRole('status').filter({ hasText: 'Renamed' });
    await expect(toast).toBeVisible();
    await toast.getByRole('button', { name: 'Dismiss' }).click();
    await expect(toast).toHaveCount(0);
    await button('Show toast').click();
    await expect(page.getByText('All changes are safe.')).toBeVisible();
    await auditState('toast');

    const email = page.getByRole('textbox', { name: 'Email' });
    await expect(email).toHaveAccessibleDescription(/For receipts/);
    await expect(page.getByRole('textbox', { name: 'Bio' })).toHaveAccessibleDescription(/Too short/);
    await expect(page.getByRole('textbox', { name: 'Bio' })).toHaveAttribute('aria-invalid', 'true');

    const plan = page.getByRole('combobox', { name: 'Plan' });
    await expect(plan).toContainText('Pro');
    await plan.click();
    await expect(page.getByRole('option', { name: 'Pro' })).toHaveAttribute('aria-selected', 'true');
    await auditState('select');
    await page.getByRole('option', { name: 'Free' }).click();
    await expect(page.getByText('Plan is free')).toBeVisible();
    await expect(plan).toContainText('Free');

    const country = page.getByRole('combobox', { name: 'Country' });
    await expect(country).toContainText('Pick a country');
    await country.click();
    const search = page.getByRole('combobox', { name: 'Search countries' });
    await search.fill('zz');
    await expect(page.getByText('No results found.')).toBeVisible();
    await search.fill('jap');
    await expect(page.getByRole('option')).toHaveCount(1);
    await auditState('combobox');
    await page.getByRole('option', { name: 'Japan' }).click();
    await expect(country).toContainText('Japan');

    await page.getByRole('tab', { name: 'Account' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tabpanel')).toHaveText('Billing panel');

    await button('Refunds?').click();
    await expect(page.getByText('Within 30 days.')).toBeVisible();
    await button('Refunds?').click();
    await expect(page.getByText('Within 30 days.')).toBeHidden();

    await page.getByText('Accept terms').click();
    await expect(page.getByRole('checkbox', { name: 'Accept terms' })).toBeChecked();
    await page.getByText('Large').click();
    await expect(page.getByRole('radio', { name: 'Large' })).toBeChecked();
    await page.getByText('Wi-Fi').click();
    await expect(page.getByRole('switch', { name: 'Wi-Fi' })).toBeChecked();
    const slider = page.getByRole('slider', { name: 'Volume' });
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('Volume is 41')).toBeVisible();
    const track = await slider.locator('xpath=..').boundingBox();
    await page.mouse.click(track.x + track.width * 0.75, track.y + track.height / 2);
    await expect(page.getByText(/^Volume is 7\d$/)).toBeVisible();
    // The thumb is drawn where its value says.
    const thumb = await slider.boundingBox();
    expect(Math.abs(thumb.x + thumb.width / 2 - (track.x + track.width * 0.75))).toBeLessThan(12);
    await expect(page.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '60');
    await auditState('after use');
};

usePreinstalledChromium();
const workspace = values.url ? null : createWorkspace('published');
const browser = await launch();
const problems = [];
try {
    const target = values.url ? { url: values.url } : { html: await buildDemo(workspace) };
    for (const viewport of [{ width: 1024, height: 900 }, { width: 390, height: 844 }]) {
        const { context, page, errors } = await openPage(browser, target.html, { viewport, url: target.url });
        const label = `${viewport.width}px`;
        const shoot = async (state) => values.screenshots && page.screenshot({ path: path.join(values.screenshots, `${label}-${state.replaceAll(' ', '-')}.png`) });
        try {
            await check(page, async (state) => {
                await shoot(state);
                problems.push(...(await audit(page)).map((problem) => `${label} axe, ${state}: ${problem}`));
            });
        } catch (error) {
            problems.push(`${label} behaviour: ${error.message}`);
        }
        problems.push(...new Set(errors.map((error) => `${label} console: ${error}`)));
        await context.close();
    }
} catch (error) {
    problems.push(error.message);
} finally {
    await browser.close();
    workspace?.remove();
}

if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
}
console.log(`All ${names.length} registry components type-check${values.url ? ` (skipped: served from ${values.url})` : ''}, work and pass axe at 1024 and 390px.`);
