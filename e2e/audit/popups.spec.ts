import { axe, expect, focusedId, hasFocusWithin, inEveryMode, openFixture, readLog, test } from './utils';

test.describe('dialogs', () => {
    for (const name of ['Dialog', 'AlertDialog', 'Drawer'] as const) {
        const close = name === 'AlertDialog' ? 'cancel' : 'close';
        inEveryMode('opens, traps focus, closes with Escape and its button, returns focus', name, {}, async (page) => {
            await page.getByTestId('trigger').click();
            await expect(page.getByTestId('content')).toBeVisible();
            await expect.poll(() => hasFocusWithin(page, 'content')).toBe(true);
            for (let press = 0; press < 4; press++) {
                await page.keyboard.press('Tab');
                // The focus guard sends focus round on the next frame.
                await expect.poll(() => hasFocusWithin(page, 'content')).toBe(true);
            }
            expect(await axe(page)).toEqual([]);
            await page.keyboard.press('Escape');
            await expect(page.getByTestId('content')).toBeHidden();
            await expect(page.getByTestId('trigger')).toBeFocused();
            await page.keyboard.press('Enter');
            await page.getByTestId(close).click();
            await expect(page.getByTestId('content')).toBeHidden();
            await expect(page.getByTestId('trigger')).toBeFocused();
            expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false', 'open:true', 'open:false']);
        });
        inEveryMode(name === 'AlertDialog' ? 'a press outside keeps it open' : 'a press outside closes it once', name, { props: { defaultOpen: true } }, async (page) => {
            await expect(page.getByTestId('content')).toBeVisible();
            await page.mouse.click(5, 5);
            if (name === 'AlertDialog') {
                await page.waitForTimeout(100);
                await expect(page.getByTestId('content')).toBeVisible();
            } else {
                await expect(page.getByTestId('content')).toBeHidden();
                expect(await readLog(page, 'open')).toEqual(['open:false']);
            }
        });
        test(`${name}: locks page scroll while open and restores it`, async ({ page }) => {
            await openFixture(page, name);
            await page.evaluate(() => { document.body.style.minHeight = '3000px'; });
            await page.getByTestId('trigger').click();
            await expect(page.getByTestId('content')).toBeVisible();
            await page.mouse.move(700, 600);
            await page.mouse.wheel(0, 400);
            await page.waitForTimeout(150);
            expect(await page.evaluate(() => window.scrollY)).toBe(0);
            await page.keyboard.press('Escape');
            await expect(page.getByTestId('content')).toBeHidden();
            await page.mouse.wheel(0, 400);
            await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
        });
    }
    test('Dialog: a text selection that ends on the overlay does not close it', async ({ page }) => {
        await openFixture(page, 'Dialog', { props: { defaultOpen: true } });
        const words = (await page.getByText('Words to select').boundingBox())!;
        await page.mouse.move(words.x + 40, words.y + 8);
        await page.mouse.down();
        await page.mouse.move(10, words.y + 8, { steps: 5 });
        await page.mouse.up();
        await page.waitForTimeout(100);
        await expect(page.getByTestId('content')).toBeVisible();
    });
    test('Dialog: non-modal, a press on another control closes it and keeps focus there', async ({ page }) => {
        await openFixture(page, 'Dialog', { props: { modal: false } });
        await page.getByTestId('trigger').click();
        await expect(page.getByTestId('content')).toBeVisible();
        await page.getByTestId('before').click();
        await expect(page.getByTestId('content')).toBeHidden();
        await page.waitForTimeout(100);
        expect(await focusedId(page)).toBe('before');
    });
});

test.describe('dialog overlays', () => {
    for (const name of ['Dialog', 'Drawer'] as const) {
        test(`${name}: a press on the overlay does not reach the page under it`, async ({ page }) => {
            await openFixture(page, name);
            await page.getByTestId('before').evaluate((node) => node.addEventListener('click', () => (window as any).auditLog.push('under:click')));
            const under = (await page.getByTestId('before').boundingBox())!;
            await page.getByTestId('trigger').click();
            await expect.poll(() => hasFocusWithin(page, 'content')).toBe(true);
            await page.mouse.click(under.x + 5, under.y + 5);
            await expect(page.getByTestId('content')).toBeHidden();
            expect(await readLog(page, 'under')).toEqual([]);
            await expect(page.getByTestId('trigger')).toBeFocused();
        });
        test(`${name}: with an exit animation, a press on the overlay is reported once`, async ({ page }) => {
            await openFixture(page, name);
            await page.addStyleTag({ content: '.overlay { transition: opacity 200ms } .overlay[data-state=closed] { opacity: 0 }' });
            await page.getByTestId('trigger').click();
            await expect(page.getByTestId('content')).toBeVisible();
            await page.mouse.click(5, 5);
            await expect(page.getByTestId('content')).toBeHidden();
            expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false']);
        });
    }
});

test.describe('popovers and tips', () => {
    inEveryMode('opens, closes with Escape, outside press and its button', 'Popover', {}, async (page) => {
        const content = page.getByTestId('content');
        await page.getByTestId('trigger').click();
        await expect(content).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(content).toBeHidden();
        await expect(page.getByTestId('trigger')).toBeFocused();
        await page.keyboard.press('Enter');
        await page.getByTestId('close').click();
        await expect(content).toBeHidden();
        await expect(page.getByTestId('trigger')).toBeFocused();
        await page.keyboard.press('Space');
        await expect(content).toBeVisible();
        await page.getByTestId('before').click();
        await expect(content).toBeHidden();
        await expect(page.getByTestId('before')).toBeFocused();
        expect(await readLog(page, 'open')).toHaveLength(6);
    });
    inEveryMode('shows on hover and focus, hides on leave, Escape and press', 'Tooltip', {}, async (page) => {
        const content = page.getByTestId('content');
        await page.getByTestId('trigger').hover();
        await expect(content).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.mouse.move(600, 500);
        await expect(content).toBeHidden();
        await page.getByTestId('before').focus();
        await page.keyboard.press('Tab');
        await expect(content).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(content).toBeHidden();
        await expect(page.getByTestId('trigger')).toBeFocused();
    });
    inEveryMode('the pointer can move into the card', 'HoverCard', {}, async (page) => {
        const content = page.getByTestId('content');
        await page.getByTestId('trigger').hover();
        await expect(content).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await content.hover();
        await page.waitForTimeout(300);
        await expect(content).toBeVisible();
        await page.mouse.move(700, 600);
        await expect(content).toBeHidden();
    });
});

test.describe('menus', () => {
    inEveryMode('keyboard: open, move, pick, submenu, Escape', 'DropdownMenu', {}, async (page) => {
        const trigger = page.getByTestId('trigger');
        const content = page.getByTestId('content');
        await trigger.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('item-new')).toBeFocused();
        expect(await axe(page)).toEqual([]);
        await page.keyboard.press('ArrowDown');
        await expect(page.getByTestId('item-check')).toBeFocused();
        await page.keyboard.press('Space');
        await expect(page.getByTestId('item-check')).toHaveAttribute('aria-checked', 'true');
        await expect(content).toBeVisible();
        // Typeahead starts over after a pause; the Space above still counts as typed text.
        await page.waitForTimeout(800);
        await page.keyboard.press('m');
        await expect(page.getByTestId('sub-trigger')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('sub-item')).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByTestId('sub-trigger')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(content).toBeHidden();
        await expect(trigger).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByTestId('item-new')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(content).toBeHidden();
        await expect(trigger).toBeFocused();
        expect(await readLog(page, 'select-new')).toHaveLength(1);
        expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false', 'open:true', 'open:false']);
    });
    inEveryMode('mouse: pick, disabled, radio, submenu', 'DropdownMenu', {}, async (page) => {
        const content = page.getByTestId('content');
        await page.getByTestId('trigger').click();
        await page.getByTestId('item-disabled').click({ force: true });
        await expect(content).toBeVisible();
        await page.getByTestId('item-large').click();
        await expect(page.getByTestId('item-large')).toHaveAttribute('aria-checked', 'true');
        await page.getByTestId('sub-trigger').hover();
        await page.getByTestId('sub-item').click();
        await expect(content).toBeHidden();
        await expect(page.getByTestId('trigger')).toBeFocused();
        expect(await readLog(page, 'select')).toHaveLength(1);
        expect(await readLog(page, 'sub-open')).toEqual(['sub-open:true', 'sub-open:false']);
    });
    test('DropdownMenu: picking an item does not report closed submenus closing', async ({ page }) => {
        await openFixture(page, 'DropdownMenu');
        await page.getByTestId('trigger').click();
        await page.getByTestId('item-new').click();
        await expect(page.getByTestId('content')).toBeHidden();
        expect(await readLog(page, 'sub-open')).toEqual([]);
        expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false']);
    });
    test('DropdownMenu: Tab closes it and moves past the trigger', async ({ page }) => {
        await openFixture(page, 'DropdownMenu');
        await page.getByTestId('trigger').click();
        await page.keyboard.press('Tab');
        await expect(page.getByTestId('content')).toBeHidden();
        await expect(page.getByTestId('after')).toBeFocused();
    });
    inEveryMode('RTL submenu opens with ArrowLeft', 'DropdownMenu', { dir: 'rtl' }, async (page) => {
        await page.getByTestId('trigger').click();
        await page.keyboard.press('m');
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByTestId('sub-item')).toBeFocused();
    });
    inEveryMode('right click opens, a pick closes, the key opens', 'ContextMenu', {}, async (page) => {
        await page.getByTestId('trigger').click({ button: 'right', position: { x: 5, y: 5 } });
        await expect(page.getByTestId('content')).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.getByTestId('item-new').click();
        await expect(page.getByTestId('content')).toBeHidden();
        await page.getByTestId('trigger').focus();
        await page.keyboard.press('Shift+F10');
        await expect(page.getByTestId('item-new')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('trigger')).toBeFocused();
    });
    test('ContextMenu: consumer handlers on the trigger run', async ({ page }) => {
        await openFixture(page, 'ContextMenu', { handlers: true });
        await page.getByTestId('trigger').click({ position: { x: 5, y: 5 } });
        expect(await readLog(page, 'trigger:')).toEqual(expect.arrayContaining(['trigger:pointerdown', 'trigger:focus', 'trigger:click']));
    });
    test('ContextMenu: links, text fields and checkboxes in the area keep working', async ({ page }) => {
        await openFixture(page, 'ContextMenuArea');
        await page.getByTestId('inner-check').click();
        await expect(page.getByTestId('inner-check')).toBeChecked();
        await page.getByTestId('inner-input').click();
        await page.keyboard.type('a b');
        await expect(page.getByTestId('inner-input')).toHaveValue('a b');
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowDown');
        await expect(page.getByTestId('content')).toBeHidden();
        await page.getByTestId('inner-link').click();
        await expect(page).toHaveURL(/#inner$/);
        expect(await readLog(page, 'open')).toEqual([]);
    });
    inEveryMode('open, switch with arrows and hover, pick', 'Menubar', {}, async (page) => {
        await page.getByTestId('trigger-File').click();
        await expect(page.getByTestId('content-File')).toBeVisible();
        // Floating UI marks where the portal belongs with a bare <span aria-owns> in the menubar.
        expect((await axe(page)).filter((problem) => !problem.startsWith('aria-required-children'))).toEqual([]);
        await page.getByTestId('trigger-Edit').hover();
        await expect(page.getByTestId('content-Edit')).toBeVisible();
        await expect(page.getByTestId('content-File')).toBeHidden();
        await page.getByTestId('item-copy').click();
        await expect(page.getByTestId('content-Edit')).toBeHidden();
        await page.getByTestId('trigger-File').focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('trigger-Edit')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('item-copy')).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByTestId('content-File')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('content-File')).toBeHidden();
        expect(await focusedId(page)).toBe('trigger-File');
        expect(await readLog(page, 'select-copy')).toHaveLength(1);
    });
    inEveryMode('keyboard and hover', 'NavigationMenu', {}, async (page) => {
        await page.getByTestId('trigger-one').focus();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('content-one')).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.keyboard.press('ArrowDown');
        await expect(page.getByTestId('link-one')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('content-one')).toBeHidden();
        await expect(page.getByTestId('trigger-one')).toBeFocused();
        await page.getByTestId('trigger-two').hover();
        await expect(page.getByTestId('content-two')).toBeVisible();
        await page.getByTestId('trigger-two').click();
        await expect(page.getByTestId('content-two')).toBeVisible();
        await page.getByTestId('link-two').click();
        await expect(page.getByTestId('content-two')).toBeHidden();
        await expect(page).toHaveURL(/#two$/);
    });
});

test.describe('listboxes', () => {
    for (const name of ['Select', 'Combobox'] as const) {
        inEveryMode('mouse and keyboard pick; Escape keeps the value', name, {}, async (page) => {
            const trigger = page.getByTestId('trigger');
            await trigger.click();
            await expect(page.getByRole('listbox')).toBeVisible();
            expect(await axe(page)).toEqual([]);
            await page.getByTestId('option-Banana').click();
            await expect(page.getByRole('listbox')).toBeHidden();
            await expect(trigger).toHaveText('Banana');
            await expect(trigger).toBeFocused();
            await page.keyboard.press('Enter');
            await expect(page.getByRole('listbox')).toBeVisible();
            // Focus moves into the list a frame or two after it shows; keys sent sooner go to the trigger.
            await expect(trigger).not.toBeFocused();
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('Enter');
            await expect(page.getByRole('listbox')).toBeHidden();
            await page.keyboard.press('Enter');
            await expect(page.getByRole('listbox')).toBeVisible();
            await expect(trigger).not.toBeFocused();
            await page.keyboard.press('Escape');
            await expect(page.getByRole('listbox')).toBeHidden();
            await expect(trigger).toBeFocused();
            expect((await readLog(page, 'value'))[0]).toBe('value:"Banana"');
            expect(await readLog(page, 'value')).toHaveLength(2);
        });
        test(`${name}: a disabled option cannot be picked`, async ({ page }) => {
            await openFixture(page, name, { handlers: true });
            await page.getByTestId('trigger').click();
            await page.getByTestId('option-off').click({ force: true });
            expect(await readLog(page, 'value')).toEqual([]);
        });
        test(`${name}: disabled does not open`, async ({ page }) => {
            await openFixture(page, name, { props: { disabled: true }, handlers: true });
            await page.getByTestId('trigger').click({ force: true });
            expect(await readLog(page, 'open')).toEqual([]);
        });
    }
    inEveryMode('typing filters, a click in the text keeps the list, Enter picks', 'Combobox', {}, async (page) => {
        await page.getByTestId('trigger').click();
        const search = page.getByTestId('search');
        await expect(search).toBeFocused();
        await page.keyboard.type('ch');
        await expect(page.getByTestId('option-Apple')).toBeHidden();
        await search.click();
        await expect(page.getByTestId('option-Cherry')).toBeVisible();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('trigger')).toHaveText('Cherry');
    });
    inEveryMode('typing opens, arrows and Enter pick, a click picks, Clear clears', 'Autocomplete', {}, async (page) => {
        const input = page.getByTestId('input');
        await input.click();
        await page.keyboard.type('a');
        await expect(page.getByRole('listbox')).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(input).toHaveValue('Apple');
        await page.getByTestId('clear').click();
        await expect(input).toHaveValue('');
        await input.click();
        await page.keyboard.type('b');
        await page.getByTestId('option-Banana').click();
        await expect(input).toHaveValue('Banana');
        await expect(page.getByRole('listbox')).toBeHidden();
    });
    inEveryMode('filter, arrows, Enter and click', 'Command', {}, async (page) => {
        await page.getByTestId('input').click();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await page.getByTestId('option-Cherry').click();
        expect(await readLog(page, 'select')).toEqual(['select:"Banana"', 'select:"Cherry"']);
        await page.getByTestId('input').fill('app');
        await expect(page.getByTestId('option-Banana')).toBeHidden();
    });
    inEveryMode('appears, closes with its button', 'Toast', {}, async (page) => {
        await page.getByTestId('add').click();
        await expect(page.getByText('Saved')).toBeVisible();
        expect(await axe(page)).toEqual([]);
        await page.getByTestId('toast-close').click();
        await expect(page.getByText('Saved')).toBeHidden();
    });
});
