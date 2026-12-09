import { test, expect } from '@playwright/test';

import { gotoManagerStory, storyPreviewFrame } from './utils';

test('a required radio group in a Field blocks submit, shows its error and focuses a radio', async({ page }) => {
    await gotoManagerStory(page, 'components-field--groups');
    const preview = storyPreviewFrame(page);

    await preview.getByRole('button', { name: 'Launch server' }).click();
    await expect(preview.getByText('Pick a storage type.')).toBeVisible();
    await expect(preview.getByRole('radio', { name: 'SSD' })).toBeFocused();
    await expect(preview.getByRole('radiogroup', { name: 'Storage type' })).toHaveAttribute('aria-invalid', 'true');

    // An item label activates its own radio; the error goes away.
    await preview.getByText('HDD', { exact: true }).click();
    await expect(preview.getByRole('radio', { name: 'HDD' })).toHaveAttribute('aria-checked', 'true');
    await expect(preview.getByText('Pick a storage type.')).toHaveCount(0);

    // A disabled Field.Item disables only its checkbox.
    await expect(preview.getByRole('checkbox', { name: 'HTTP', exact: true })).toBeDisabled();
    await expect(preview.getByRole('checkbox', { name: 'HTTPS' })).toBeEnabled();
});

test('scrubbing with a ScrubAreaCursor locks the pointer and draws the cursor', async({ page }) => {
    await gotoManagerStory(page, 'components-numberfield--group-and-scrub-cursor');
    const preview = storyPreviewFrame(page);
    const area = preview.getByText('Width', { exact: true });
    const input = preview.getByRole('spinbutton', { name: 'Width' });
    await expect(input).toHaveValue('120');

    const box = await area.boundingBox();
    if (!box) throw new Error('scrub area has no box');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();

    const cursor = preview.locator('[data-slot="number-field-scrub-area-cursor"]');
    await expect(cursor).toBeVisible();
    await expect(preview.getByRole('group')).toHaveAttribute('data-scrubbing', '');
    const locked = await area.evaluate((el) => el.ownerDocument.pointerLockElement === el);

    await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2, { steps: 4 });
    await page.mouse.up();

    await expect(cursor).toHaveCount(0);
    await expect(preview.getByRole('group')).not.toHaveAttribute('data-scrubbing', '');
    expect(Number(await input.inputValue())).toBeGreaterThan(120);
    // Headless Chromium may refuse the lock; when granted it must be released on pointer up.
    if (locked) {
        expect(await area.evaluate((el) => el.ownerDocument.pointerLockElement)).toBeNull();
    }
});

test('Slider.Label names the thumbs and focuses the first on click', async({ page }) => {
    await gotoManagerStory(page, 'components-slider--with-label');
    const preview = storyPreviewFrame(page);
    await expect(preview.getByRole('slider', { name: 'Price minimum' })).toBeVisible();
    await expect(preview.getByRole('slider', { name: 'Price maximum' })).toBeVisible();
    await preview.getByText('Price', { exact: true }).click();
    await expect(preview.getByRole('slider', { name: 'Price minimum' })).toBeFocused();
});

test('Select.ItemText keeps the description out of the trigger', async({ page }) => {
    await gotoManagerStory(page, 'components-select--item-text-and-indicator');
    const preview = storyPreviewFrame(page);
    const trigger = preview.getByRole('combobox', { name: 'Plan' });
    await expect(trigger).toHaveText('Pro');
    await trigger.click();
    await preview.getByRole('option', { name: /Team/ }).click();
    await expect(trigger).toHaveText('Team');
});

test('Popover.Backdrop covers the page, fades out and closes the popover when pressed', async({ page }) => {
    await gotoManagerStory(page, 'components-popover--with-backdrop');
    const preview = storyPreviewFrame(page);
    await preview.getByRole('button', { name: 'Filters' }).click();
    const backdrop = preview.locator('[data-slot="popover-backdrop"]');
    await expect(backdrop).toBeVisible();
    await expect(backdrop).toHaveCSS('position', 'fixed');
    await expect(preview.getByRole('heading', { name: 'Filters' })).toBeVisible();
    // The popover paints above its backdrop.
    const onTop = await preview.getByRole('heading', { name: 'Filters' }).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(el.ownerDocument.elementFromPoint(r.x + 2, r.y + 2));
    });
    expect(onTop).toBe(true);
    // Bottom right: away from the popover and from the manager's sidebar handle at the left edge.
    const box = await backdrop.boundingBox();
    if (!box) throw new Error('backdrop has no box');
    await backdrop.click({ position: { x: box.width - 20, y: box.height - 20 } });
    await expect(preview.getByRole('heading', { name: 'Filters' })).toHaveCount(0);
    await expect(backdrop).toHaveCount(0);
});

test('Dialog.Viewport scrolls a tall dialog as a whole', async({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await gotoManagerStory(page, 'components-dialog--long-content-in-viewport');
    const preview = storyPreviewFrame(page);
    await preview.getByRole('button', { name: 'Read the terms' }).click();
    const viewport = preview.locator('[data-slot="dialog-viewport"]');
    const dialog = preview.getByRole('dialog', { name: 'Terms of service' });
    await expect(dialog).toBeVisible();
    const sizes = await viewport.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
    expect(sizes.scroll).toBeGreaterThan(sizes.client);
    // The dialog itself doesn't scroll or clip: its full height is laid out.
    const dialogSizes = await dialog.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
    expect(dialogSizes.scroll).toBeLessThanOrEqual(dialogSizes.client + 1);
    await viewport.evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await preview.getByRole('button', { name: 'I agree' }).click();
    await expect(dialog).toHaveCount(0);
});

test('Popover.Viewport crossfades when the card moves to another trigger', async({ page }) => {
    await gotoManagerStory(page, 'components-popover--viewport-between-triggers');
    const preview = storyPreviewFrame(page);
    await preview.getByRole('button', { name: 'Ada' }).click();
    const viewport = preview.locator('[data-slot="popover-viewport"]');
    await expect(viewport.locator('[data-current]')).toContainText('Likes engines');
    // Record every snapshot the viewport shows, then press the next trigger for real.
    await viewport.evaluate((el) => {
        const seen: Array<{ previous: string | null; direction: string | null }> = [];
        (window as unknown as { seen: typeof seen }).seen = seen;
        new MutationObserver(() => {
            const previous = el.ownerDocument.querySelector('[data-slot="popover-viewport"] > [data-previous]');
            if (previous?.textContent) {
                seen.push({ previous: previous.textContent, direction: previous.parentElement?.getAttribute('data-activation-direction') ?? null });
            }
        }).observe(el.ownerDocument.body, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    await preview.getByRole('button', { name: 'Grace' }).click();
    await expect(viewport.locator('[data-current]')).toContainText('Finds the moth');
    const during = await viewport.evaluate(() => (window as unknown as { seen: Array<{ previous: string | null; direction: string | null }> }).seen[0] ?? null);
    expect(during?.previous).toContain('Likes engines');
    expect(during?.direction).toBe('right');
    await expect(viewport.locator('[data-current]')).toContainText('Finds the moth');
    await expect(viewport.locator('[data-previous]')).toHaveCount(0);
    await expect(viewport).not.toHaveAttribute('data-transitioning', '');
});

test('detached Popover triggers open on hover and hand the card over without closing', async({ page }) => {
    await gotoManagerStory(page, 'components-popover--viewport-between-triggers');
    const preview = storyPreviewFrame(page);
    await preview.getByRole('button', { name: 'Ada' }).hover();
    const viewport = preview.locator('[data-slot="popover-viewport"]');
    await expect(viewport.locator('[data-current]')).toContainText('Likes engines');
    // Watch for the card closing at any point while the pointer moves across.
    await viewport.evaluate((el) => {
        const w = window as unknown as { closed: boolean; swapped: boolean };
        w.closed = false;
        w.swapped = false;
        new MutationObserver(() => {
            if (!el.ownerDocument.querySelector('[data-slot="popover-viewport"]')) w.closed = true;
            if (el.ownerDocument.querySelector('[data-slot="popover-viewport"] > [data-previous]')) w.swapped = true;
        }).observe(el.ownerDocument.body, { subtree: true, childList: true, attributes: true });
    });
    await preview.getByRole('button', { name: 'Grace' }).hover({ steps: 5 } as never);
    await expect(viewport.locator('[data-current]')).toContainText('Finds the moth');
    const flags = await viewport.evaluate(() => {
        const w = window as unknown as { closed: boolean; swapped: boolean };
        return { closed: w.closed, swapped: w.swapped };
    });
    expect(flags).toEqual({ closed: false, swapped: true });
    await expect(preview.getByRole('button', { name: 'Grace' })).toHaveAttribute('aria-expanded', 'true');
    // Leaving for empty space closes it.
    await page.mouse.move(1200, 650);
    await expect(viewport).toHaveCount(0);
});
