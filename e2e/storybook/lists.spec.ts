import { test, expect, Locator } from '@playwright/test';

import { gotoManagerStory, storyPreviewFrame } from './utils';

/** The option or item that an input or list points at. */
const active = (owner: Locator) => owner.evaluate((element) => {
    const id = element.getAttribute('aria-activedescendant');
    return id ? element.ownerDocument.getElementById(id)?.textContent?.trim() : null;
});
const expectActive = (owner: Locator, name: string | null) => expect.poll(() => active(owner)).toBe(name);

const isInView = (scroller: Locator, name: string) => scroller.evaluate((element, text) => {
    const option = Array.from(element.querySelectorAll('[role="option"]')).find((entry) => entry.textContent === text);
    if (!option) return false;
    const outer = element.getBoundingClientRect();
    const inner = option.getBoundingClientRect();
    return inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1;
}, name);

test('a virtualized Combobox opens at its value, and keys and typing reach every option', async({ page }) => {
    await gotoManagerStory(page, 'components-combobox--virtualized');
    const preview = storyPreviewFrame(page);
    const trigger = preview.getByRole('combobox', { name: 'Option', exact: true });
    await trigger.click();

    const search = preview.getByRole('combobox', { name: 'Search options' });
    const scroller = preview.getByTestId('virtual-scroller');
    await expect(search).toBeFocused();
    await expectActive(search, 'Option 7000');
    await expect.poll(() => isInView(scroller, 'Option 7000')).toBe(true);
    expect(await scroller.getByRole('option').count()).toBeLessThan(30);

    await page.keyboard.press('End');
    await expectActive(search, 'Option 9999');
    await expect.poll(() => isInView(scroller, 'Option 9999')).toBe(true);
    await page.keyboard.press('Home');
    await expect.poll(() => isInView(scroller, 'Option 0')).toBe(true);

    // Scrolling away leaves nothing to point at; the pointer then highlights without scrolling.
    await scroller.hover();
    await page.mouse.wheel(0, 3000);
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(3000);
    await scroller.getByRole('option', { name: 'Option 96', exact: true }).hover();
    await expectActive(search, 'Option 96');
    expect(await scroller.evaluate((element) => element.scrollTop)).toBe(3000);

    await page.keyboard.type('4321');
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('Option 4321');
    await expect(trigger).toBeFocused();
});

test('a virtualized Autocomplete shows its popup before any option has rendered', async({ page }) => {
    await gotoManagerStory(page, 'components-autocomplete--virtualized');
    const preview = storyPreviewFrame(page);
    const input = preview.getByRole('combobox', { name: 'Option', exact: true });
    await input.click();
    await expect(preview.getByRole('option', { name: 'Option 0', exact: true })).toBeVisible();
    await page.keyboard.type('zzz');
    await expect(preview.getByText('No option matches')).toBeVisible();
});

test('grid arrows move in two dimensions, mirrored in RTL', async({ page }) => {
    for (const [story, next] of [['grid', 'ArrowRight'], ['grid-rtl', 'ArrowLeft']]) {
        await gotoManagerStory(page, `components-combobox--${story}`);
        const preview = storyPreviewFrame(page);
        const trigger = preview.getByRole('combobox', { name: 'Emoji', exact: true });
        await trigger.click();
        const search = preview.getByRole('combobox', { name: 'Search emoji' });
        await expectActive(search, '😀');
        const cell = async() => (await preview.getByRole('gridcell', { name: 'joy' }).boundingBox())?.x ?? 0;
        const first = (await preview.getByRole('gridcell', { name: 'grin' }).boundingBox())?.x ?? 0;
        // The key moves towards where the next cell really is.
        expect(await cell() > first).toBe(next === 'ArrowRight');
        await page.keyboard.press(next);
        await expectActive(search, '😂');
        await page.keyboard.press('ArrowDown');
        await expectActive(search, '🐱');
        await page.keyboard.press('Enter');
        await expect(trigger).toHaveText('🐱 cat');
    }
});

test('a menu search keeps focus through submenus, with keys and with the pointer', async({ page }) => {
    await gotoManagerStory(page, 'components-dropdownmenu--with-search');
    const preview = storyPreviewFrame(page);
    const trigger = preview.getByRole('button', { name: 'Actions' });
    await trigger.click();
    const search = preview.getByRole('searchbox', { name: 'Search actions' });
    await expect(search).toBeFocused();

    await page.keyboard.type('sh');
    await expectActive(search, 'Share');
    await page.keyboard.press('Enter');
    const people = preview.getByRole('searchbox', { name: 'Search people' });
    await expect(people).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(people).toHaveCount(0);
    await expect(search).toBeFocused();
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');

    // Passing over a submenu's trigger doesn't take focus; entering the submenu does.
    await preview.getByRole('menuitem', { name: 'Share' }).hover();
    await expect(people).toBeVisible();
    await expect(search).toBeFocused();
    await preview.getByRole('menuitem', { name: 'Grace' }).hover();
    await expect(people).toBeFocused();
    await expectActive(people, 'Grace');
    await page.keyboard.press('Enter');
    await expect(people).toHaveCount(0);
    await expect(trigger).toBeFocused();
});
