import { expect, focusedId, hasFocusWithin, openFixture, readLog, test } from './utils';

const submitted = async (page: import('@playwright/test').Page) => JSON.parse((await readLog(page, 'submit:')).at(-1)?.slice('submit:'.length) ?? 'null');

test.describe('in a form', () => {
    /** Each control: its fixture, root props, how a user changes it, and what it submits before and after. */
    const controls: Array<[string, Record<string, unknown>, (page: import('@playwright/test').Page) => Promise<void>, unknown[], unknown[]]> = [
        ['Checkbox', {}, (page) => page.getByTestId('checkbox').click(), [], [['f', 'on']]],
        ['Switch', {}, (page) => page.getByTestId('switch').click(), [], [['f', 'on']]],
        ['CheckboxGroup', {}, (page) => page.getByTestId('item-two').click(), [], [['f', 'two']]],
        ['CheckboxCards', {}, (page) => page.getByTestId('item-two').click(), [], [['f', 'two']]],
        ['RadioGroup', { defaultValue: 'one' }, (page) => page.getByTestId('item-two').click(), [['f', 'one']], [['f', 'two']]],
        ['RadioCards', { defaultValue: 'one' }, (page) => page.getByTestId('item-two').click(), [['f', 'one']], [['f', 'two']]],
        ['Slider', { defaultValue: 20 }, async (page) => { await page.getByTestId('thumb-0').focus(); await page.keyboard.press('ArrowUp'); }, [['f', '20']], [['f', '21']]],
        ['NumberField', {}, (page) => page.getByTestId('increment').click(), [['f', '3']], [['f', '4']]],
        ['OTPField', {}, async (page) => { await page.getByTestId('slot-0').click(); await page.keyboard.type('12'); }, [['f', '']], [['f', '12']]],
        ['Radio', { name: 'f' }, (page) => page.getByTestId('item-two').click(), [], [['f', 'two']]],
        ['TextField', { defaultValue: 'a' }, (page) => page.getByTestId('input').fill('b'), [['f', 'a']], [['f', 'b']]],
        ['TextArea', { defaultValue: 'a' }, (page) => page.getByRole('textbox').fill('b'), [['f', 'a']], [['f', 'b']]],
        ['Select', { defaultValue: 'Apple' }, async (page) => { await page.getByTestId('trigger').click(); await page.getByTestId('option-Banana').click(); }, [['f', 'Apple']], [['f', 'Banana']]],
        ['Combobox', { defaultValue: 'Apple' }, async (page) => { await page.getByTestId('trigger').click(); await page.getByTestId('option-Banana').click(); }, [['f', 'Apple']], [['f', 'Banana']]]
    ];
    for (const [name, props, change, before, after] of controls) {
        test(`${name}: submits its value and resets to its default`, async ({ page }) => {
            await openFixture(page, name, { within: 'form', props: { name: 'f', ...props } });
            await page.getByTestId('submit').click();
            expect(await submitted(page)).toEqual(before);
            await change(page);
            await page.getByTestId('submit').click();
            expect(await submitted(page)).toEqual(after);
            await page.getByTestId('form-reset').click();
            await page.waitForTimeout(50);
            await page.getByTestId('submit').click();
            expect(await submitted(page)).toEqual(before);
        });
        test(`${name}: disabled submits nothing`, async ({ page }) => {
            await openFixture(page, name, { within: 'form', props: { name: 'f', ...props, disabled: true } });
            await page.getByTestId('submit').click();
            expect(await submitted(page)).toEqual([]);
        });
        test(`${name}: a disabled fieldset around it keeps it out of the tab order and the form`, async ({ page }) => {
            await openFixture(page, name, { within: 'fieldset', props: { name: 'f', ...props } });
            await page.getByTestId('submit').click();
            expect(await submitted(page)).toEqual([]);
            await page.keyboard.press('Shift+Tab');
            // A fieldset disables native controls only, and a slider's thumb is a div.
            if (name !== 'Slider') expect(await hasFocusWithin(page, 'fixture')).toBe(false);
        });
    }
    for (const [name, change] of [
        ['Checkbox', 'checkbox'], ['Switch', 'switch'], ['CheckboxGroup', 'item-two'], ['CheckboxCards', 'item-two'], ['RadioGroup', 'item-two'], ['RadioCards', 'item-two']
    ] as const) {
        test(`${name}: required blocks the submit until something is picked`, async ({ page }) => {
            await openFixture(page, name, { within: 'form', props: { name: 'f', required: true } });
            await page.getByTestId('submit').click();
            await page.waitForTimeout(50);
            expect(await submitted(page)).toBe(null);
            // By key: Firefox's validation bubble takes the first pointer press in Playwright.
            await page.getByTestId(change).press('Space');
            await page.getByTestId('submit').press('Enter');
            expect(await submitted(page)).not.toBe(null);
        });
    }
    for (const name of ['Select', 'Combobox']) {
        test(`${name}: required blocks the submit until something is picked`, async ({ page }) => {
            await openFixture(page, name, { within: 'form', props: { name: 'f', required: true } });
            await page.getByTestId('submit').click();
            await page.waitForTimeout(50);
            expect(await submitted(page)).toBe(null);
            await page.getByTestId('trigger').press('Enter');
            await page.getByTestId('option-Banana').click();
            await page.getByTestId('submit').press('Enter');
            expect(await submitted(page)).toEqual([['f', 'Banana']]);
        });
    }
    // Buttons without type="button" would submit the form around them.
    for (const [name, part] of [
        ['Toggle', 'toggle'], ['ToggleGroup', 'item-one'], ['Accordion', 'trigger-one'], ['Collapsible', 'trigger'], ['Disclosure', 'trigger-one'], ['Tabs', 'tab-two'],
        ['Dialog', 'trigger'], ['AlertDialog', 'trigger'], ['Drawer', 'trigger'], ['Popover', 'trigger'], ['Tooltip', 'trigger'], ['DropdownMenu', 'trigger'], ['Menubar', 'trigger-File'],
        ['NavigationMenu', 'trigger-one'], ['Toolbar', 'cut'], ['Tree', 'item-Docs'], ['Minimap', 'item-one'], ['Select', 'trigger'], ['Combobox', 'trigger'], ['Button', 'button']
    ] as const) {
        test(`${name}: a press does not submit the form`, async ({ page }) => {
            await openFixture(page, name, { within: 'form' });
            await page.getByTestId(part).click();
            expect(await readLog(page, 'submit')).toEqual([]);
        });
    }
    test('TextField: the reset button hides when the form resets to empty', async ({ page }) => {
        await openFixture(page, 'TextField', { within: 'form' });
        await page.getByTestId('input').fill('a');
        await expect(page.getByTestId('reset')).toBeVisible();
        await page.getByTestId('form-reset').click();
        await expect(page.getByTestId('reset')).toBeHidden();
    });
});

test.describe('in a dialog', () => {
    test('Escape and outside presses close the top popup first, and Tab stays inside', async ({ page }) => {
        await openFixture(page, 'PopupsInDialog');
        await page.getByTestId('host-trigger').click();
        for (const part of ['popover', 'select', 'menu']) {
            await page.getByTestId(part).click();
            await expect(page.getByTestId(`${part}-content`)).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(page.getByTestId(`${part}-content`)).toBeHidden();
            await expect(page.getByTestId('host')).toBeVisible();
            await expect(page.getByTestId(part)).toBeFocused();
        }
        await page.getByTestId('menu').click();
        await page.keyboard.press('Tab');
        await expect(page.getByTestId('menu-content')).toBeHidden();
        // Focus comes round to the first control. That may open its tooltip, which would take the Escape.
        await expect(page.getByTestId('tooltip')).toBeFocused();
        await page.getByTestId('popover').focus();
        await expect(page.getByTestId('tooltip-content')).toBeHidden();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('host')).toBeHidden();
        await expect(page.getByTestId('host-trigger')).toBeFocused();
    });
    test('Escape closes a popover while focus is on the dialog itself', async ({ page }) => {
        await openFixture(page, 'PopupsInDialog');
        await page.getByTestId('host-trigger').click();
        await page.getByTestId('popover').click();
        await expect(page.getByTestId('popover-content')).toBeVisible();
        // Where a click on the trigger leaves it in Safari on a Mac.
        await page.getByTestId('host').focus();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('popover-content')).toBeHidden();
        await expect(page.getByTestId('host')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('host')).toBeHidden();
    });
    test('Escape on an open tooltip leaves the dialog open', async ({ page }) => {
        await openFixture(page, 'PopupsInDialog');
        await page.getByTestId('host-trigger').click();
        await page.getByTestId('select').focus();
        await page.getByTestId('tooltip').hover();
        await expect(page.getByTestId('tooltip-content')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('tooltip-content')).toBeHidden();
        await expect(page.getByTestId('host')).toBeVisible();
    });
    test('picking an item in one menu does not report the others closing', async ({ page }) => {
        await openFixture(page, 'PopupsInDialog');
        await page.getByTestId('host-trigger').click();
        await page.getByTestId('menu').click();
        await page.getByTestId('menu-item').click();
        await expect(page.getByTestId('menu-content')).toBeHidden();
        expect(await readLog(page, 'first')).toEqual([]);
        expect(await readLog(page, 'second')).toEqual(['second:true', 'second:false']);
    });
    for (const [name, open, shown] of [
        ['Dialog', 'trigger', 'content'], ['AlertDialog', 'trigger', 'content'], ['Drawer', 'trigger', 'content'], ['HoverCard', 'trigger', 'content'],
        ['NavigationMenu', 'trigger-one', 'content-one'], ['ContextMenu', 'trigger', 'content'], ['Menubar', 'trigger-File', 'content-File']
    ] as const) {
        test(`${name}: Escape closes it and not the dialog around it`, async ({ page }) => {
            await openFixture(page, name, { within: 'dialog' });
            if (name === 'HoverCard') await page.getByTestId(open).hover();
            else await page.getByTestId(open).click({ button: name === 'ContextMenu' ? 'right' : 'left' });
            await expect(page.getByTestId(shown)).toBeVisible();
            // Safari doesn't focus a button on click.
            if (name === 'NavigationMenu') await page.getByTestId(open).focus();
            // It listens for Escape once focus is inside.
            if (name === 'ContextMenu') await expect.poll(() => hasFocusWithin(page, shown)).toBe(true);
            await page.keyboard.press('Escape');
            await expect(page.getByTestId(shown)).toBeHidden();
            await expect(page.getByTestId('host')).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(page.getByTestId('host')).toBeHidden();
        });
    }
    test('Collapsible: Escape on its trigger closes it and not the dialog', async ({ page }) => {
        await openFixture(page, 'Collapsible', { within: 'dialog' });
        await page.getByTestId('trigger').click();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('content')).toBeHidden();
        await expect(page.getByTestId('host')).toBeVisible();
    });
    test('Accordion: Escape on an item that cannot close reaches the dialog', async ({ page }) => {
        await openFixture(page, 'FixedAccordion', { within: 'dialog' });
        await page.getByTestId('trigger').focus();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('host')).toBeHidden();
    });
    test('Autocomplete: Escape closes the suggestions and not the dialog', async ({ page }) => {
        await openFixture(page, 'Autocomplete', { within: 'dialog' });
        await page.getByTestId('input').click();
        await page.keyboard.type('a');
        await expect(page.getByRole('listbox')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('listbox')).toBeHidden();
        await expect(page.getByTestId('host')).toBeVisible();
    });
    test('content inside the overlay: presses and selections in it keep it open', async ({ page }) => {
        await openFixture(page, 'ContentInOverlay');
        await page.getByTestId('inside').click();
        const text = (await page.getByText('Words to select').boundingBox())!;
        await page.mouse.move(text.x + 40, text.y + 8);
        await page.mouse.down();
        await page.mouse.move(10, text.y + 8, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(50);
        expect(await readLog(page, 'open')).toEqual([]);
        await page.mouse.click(5, 5);
        await expect(page.getByTestId('content')).toBeHidden();
    });
    test('a cancelled close is asked for once per press, and preventDefault on Close keeps it open', async ({ page }) => {
        await openFixture(page, 'StubbornDialog');
        await page.mouse.click(5, 5);
        await page.getByTestId('close').click();
        await page.waitForTimeout(50);
        expect(await readLog(page, 'open')).toEqual(['open:false:outside-press']);
    });
});

test.describe('items that change', () => {
    for (const action of ['remove', 'disable']) {
        test(`the group keeps a tab stop after its tab stop is ${action}d`, async ({ page }) => {
            await openFixture(page, 'ChangingGroup');
            await page.getByTestId('item-one').focus();
            await page.getByTestId(action).click();
            await page.getByTestId('before').focus();
            await page.keyboard.press('Tab');
            expect(await focusedId(page)).toBe('item-two');
        });
    }
    test('arrows follow the new order', async ({ page }) => {
        await openFixture(page, 'ChangingGroup');
        await page.getByTestId('reverse').click();
        await page.getByTestId('item-three').focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('item-two')).toBeFocused();
    });
    test('Command: arrows follow the screen when results arrive above others', async ({ page }) => {
        await openFixture(page, 'GrowingCommand');
        await page.getByTestId('grow').click();
        await page.getByTestId('input').click();
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        expect(await readLog(page, 'select')).toEqual(['select:"Banana"']);
    });
    test('Combobox: an item with its own display is still filtered out', async ({ page }) => {
        await openFixture(page, 'StyledItems');
        await page.getByTestId('trigger').click();
        await expect(page.getByLabel('Search')).toBeFocused();
        await page.keyboard.type('ban');
        await expect(page.getByRole('option', { name: 'Apple' })).toBeHidden();
    });
    test('Toast: the action button gets its click', async ({ page }) => {
        await openFixture(page, 'ToastWithAction');
        await page.getByTestId('add').click();
        await page.getByText('Undo').click();
        expect(await readLog(page, 'undo')).toEqual(['undo']);
    });
    test('Tabs: nested tabs keep their own arrows', async ({ page }) => {
        await openFixture(page, 'TabInTabs');
        await page.getByTestId('inner-a').focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('inner-b')).toBeFocused();
        await expect(page.getByText('Inner b')).toBeVisible();
    });
});

test.describe('browser shortcuts', () => {
    test('groups leave arrows with a modifier, and arrows across their axis, to the browser', async ({ page }) => {
        await openFixture(page, 'Tabs');
        await page.getByTestId('tab-one').focus();
        await page.evaluate(() => window.addEventListener('keydown', (event) => { (window as any).auditLog.push(`prevented:${event.defaultPrevented}`); }));
        await page.getByTestId('tab-one').dispatchEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true, cancelable: true });
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowRight');
        expect(await readLog(page, 'prevented')).toEqual(['prevented:false', 'prevented:false', 'prevented:true']);
        expect(await focusedId(page)).toBe('tab-two');
    });
});
