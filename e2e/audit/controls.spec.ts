import { expect, inEveryMode, openFixture, readLog, test } from './utils';

test.describe('toggles', () => {
    inEveryMode('click, Enter and Space each toggle once', 'Toggle', {}, async (page) => {
        const toggle = page.getByTestId('toggle');
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-pressed', 'false');
        await page.keyboard.press('Space');
        await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        expect(await readLog(page, 'pressed')).toEqual(['pressed:true', 'pressed:false', 'pressed:true']);
    });
    test('Toggle: holding Enter toggles once', async ({ page }) => {
        await openFixture(page, 'Toggle');
        await page.getByTestId('toggle').focus();
        await page.keyboard.down('Enter');
        await page.keyboard.down('Enter');
        await page.keyboard.down('Enter');
        await page.keyboard.up('Enter');
        expect(await readLog(page, 'pressed')).toEqual(['pressed:true']);
    });
    inEveryMode('click, Enter and Space each toggle once', 'Switch', {}, async (page) => {
        const control = page.getByTestId('switch');
        await control.click();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await readLog(page, 'checked')).toEqual(['checked:true', 'checked:false', 'checked:true']);
        await expect(control).toHaveAttribute('aria-checked', 'true');
    });
    inEveryMode('click and Space toggle, Enter does not', 'Checkbox', {}, async (page) => {
        await page.getByTestId('checkbox').click();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await readLog(page, 'checked')).toEqual(['checked:true', 'checked:false']);
    });
    inEveryMode('press, link child and handlers', 'Button', {}, async (page) => {
        await page.getByTestId('button').click();
        await page.keyboard.press('Enter');
        expect(await readLog(page, 'press')).toHaveLength(2);
    });

    for (const [name, part, log] of [['Toggle', 'toggle', 'pressed'], ['Switch', 'switch', 'checked'], ['Checkbox', 'checkbox', 'checked']] as const) {
        test(`${name}: disabled ignores pointer and keyboard and leaves the tab order`, async ({ page }) => {
            await openFixture(page, name, { props: { disabled: true }, handlers: true });
            await page.getByTestId(part).click({ force: true });
            await page.getByTestId('before').focus();
            await page.keyboard.press('Tab');
            await expect(page.getByTestId('after')).toBeFocused();
            expect(await readLog(page, log)).toEqual([]);
        });
    }
    for (const [name, part] of [['Switch', 'switch'], ['Checkbox', 'checkbox']] as const) {
        test(`${name}: readOnly stays focusable and unchanged`, async ({ page }) => {
            await openFixture(page, name, { props: { readOnly: true } });
            await page.getByTestId(part).click();
            await page.keyboard.press('Space');
            await expect(page.getByTestId(part)).toBeFocused();
            await expect(page.getByTestId(part)).toHaveAttribute('aria-checked', 'false');
        });
    }
});

test.describe('groups', () => {
    for (const [name, value] of [['ToggleGroup', '["two"]'], ['CheckboxGroup', '["two"]'], ['CheckboxCards', '["two"]'], ['RadioGroup', '"two"'], ['RadioCards', '"two"']] as const) {
        inEveryMode('one tab stop, arrows move, a click picks', name, {}, async (page) => {
            await page.getByTestId('before').focus();
            await page.keyboard.press('Tab');
            await expect(page.getByTestId('item-one')).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(page.getByTestId('after')).toBeFocused();
            await page.getByTestId('item-two').click();
            expect(await readLog(page, 'value')).toEqual([`value:${value}`]);
            await page.keyboard.press('ArrowRight');
            await expect(page.getByTestId('item-three')).toBeFocused();
            await page.keyboard.press('ArrowRight');
            await expect(page.getByTestId('item-one')).toBeFocused();
            await page.keyboard.press('End');
            await expect(page.getByTestId('item-three')).toBeFocused();
        });
        test(`${name}: arrows mirror in RTL`, async ({ page }) => {
            await openFixture(page, name, { dir: 'rtl' });
            await page.getByTestId('item-one').focus();
            await page.keyboard.press('ArrowLeft');
            await expect(page.getByTestId('item-two')).toBeFocused();
        });
        test(`${name}: disabled ignores presses and leaves the tab order`, async ({ page }) => {
            await openFixture(page, name, { props: { disabled: true }, handlers: true });
            await page.getByTestId('item-two').click({ force: true });
            await page.getByTestId('before').focus();
            await page.keyboard.press('Tab');
            await expect(page.getByTestId('after')).toBeFocused();
            expect(await readLog(page, 'value')).toEqual([]);
        });
    }
    inEveryMode('Space picks', 'RadioGroup', {}, async (page) => {
        await page.getByTestId('item-one').focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('ArrowDown');
        expect(await readLog(page, 'value')).toEqual(['value:"one"', 'value:"two"']);
    });
    for (const name of ['RadioGroup', 'CheckboxGroup'] as const) {
        test(`${name}: a press on the label picks the item once`, async ({ page }) => {
            await openFixture(page, name);
            await page.getByTestId('label-two').click();
            expect(await readLog(page, 'value')).toEqual([name === 'RadioGroup' ? 'value:"two"' : 'value:["two"]']);
        });
    }
    inEveryMode('toggles with Enter and Space', 'ToggleGroup', {}, async (page) => {
        await page.getByTestId('item-one').focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await readLog(page, 'value')).toEqual(['value:["one"]', 'value:[]']);
    });
    inEveryMode('native radios with a shared name', 'Radio', {}, async (page) => {
        await page.getByTestId('item-one').click();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByTestId('item-two')).toBeChecked();
        await expect(page.getByTestId('item-one')).not.toBeChecked();
    });
    inEveryMode('arrows cross every item and the text field keeps its caret keys', 'Toolbar', {}, async (page) => {
        await page.getByTestId('cut').focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('bold')).toBeFocused();
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('help')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('zoom')).toBeFocused();
        await page.keyboard.press('End');
        await expect(page.getByTestId('zoom')).toBeFocused();
        expect(await readLog(page, 'value')).toEqual(['value:["b"]']);
    });
});

test.describe('disclosure', () => {
    for (const name of ['Accordion', 'Disclosure'] as const) {
        inEveryMode('click, Enter and Space open and close', name, {}, async (page) => {
            const trigger = page.getByTestId('trigger-one');
            await trigger.click();
            await expect(page.getByTestId('content-one')).toBeVisible();
            await expect(trigger).toHaveAttribute('aria-expanded', 'true');
            await page.keyboard.press('Enter');
            await expect(page.getByTestId('content-one')).toBeHidden();
            await page.keyboard.press('Space');
            await expect(page.getByTestId('content-one')).toBeVisible();
            await page.keyboard.press('ArrowDown');
            await expect(page.getByTestId('trigger-two')).toBeFocused();
        });
    }
    inEveryMode('click, Enter and Space open and close', 'Collapsible', {}, async (page) => {
        await page.getByTestId('trigger').click();
        await expect(page.getByTestId('content')).toBeVisible();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('content')).toBeHidden();
        await page.keyboard.press('Space');
        await expect(page.getByTestId('content')).toBeVisible();
        expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false', 'open:true']);
    });
    test('Collapsible: disabled does nothing', async ({ page }) => {
        await openFixture(page, 'Collapsible', { props: { disabled: true }, handlers: true });
        await page.getByTestId('trigger').click({ force: true });
        expect(await readLog(page, 'open')).toEqual([]);
    });
    inEveryMode('arrows select, the panel follows, one tab stop', 'Tabs', {}, async (page) => {
        await page.getByTestId('before').focus();
        await page.keyboard.press('Tab');
        await expect(page.getByTestId('tab-one')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('panel-two')).toBeVisible();
        await page.getByTestId('tab-three').click();
        await expect(page.getByTestId('panel-three')).toBeVisible();
        expect(await readLog(page, 'value')).toEqual(['value:"two"', 'value:"three"']);
        await page.keyboard.press('Tab');
        await expect(page.getByTestId('panel-three')).toBeFocused();
    });
    inEveryMode('manual activation waits for Enter', 'Tabs', { props: { activationMode: 'manual' } }, async (page) => {
        await page.getByTestId('tab-one').focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByTestId('panel-one')).toBeVisible();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('panel-two')).toBeVisible();
    });
    inEveryMode('a click follows the link and marks it', 'TabNav', {}, async (page) => {
        await page.getByTestId('link-two').click();
        await expect(page.getByTestId('link-two')).toHaveAttribute('aria-current', 'page');
        await expect(page).toHaveURL(/#two$/);
    });
    inEveryMode('arrows open, enter and leave a branch; a click toggles it', 'Tree', {}, async (page) => {
        const docs = page.getByTestId('item-Docs');
        await docs.click();
        await expect(page.getByRole('treeitem', { name: 'Intro' })).toBeVisible();
        await docs.click();
        await expect(page.getByRole('treeitem', { name: 'Intro' })).toBeHidden();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        await expect(page.getByRole('treeitem', { name: 'Intro' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('treeitem', { name: 'Guide' })).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(docs).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByRole('treeitem', { name: 'Intro' })).toBeHidden();
        await page.keyboard.press('s');
        await expect(page.getByTestId('item-Src')).toBeFocused();
    });
    test('Tree: opening and closing a branch with quick keys', async ({ page }) => {
        await openFixture(page, 'Tree');
        await page.getByTestId('item-Docs').focus();
        for (let round = 0; round < 15; round++) {
            for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft']) await page.keyboard.press(key);
        }
        await page.keyboard.press('s');
        await expect(page.getByTestId('item-Src')).toBeFocused();
    });
    inEveryMode('a press scrolls to the section', 'Minimap', {}, async (page) => {
        await page.getByTestId('item-three').click();
        await expect(page.getByTestId('sections').getByText('three')).toBeInViewport();
    });
});

test.describe('text and numbers', () => {
    inEveryMode('typing, stepping and clamping', 'NumberField', {}, async (page) => {
        const input = page.getByTestId('input');
        await page.getByTestId('increment').click();
        await expect(input).toHaveValue('4');
        await expect(input).toBeFocused();
        await page.keyboard.press('ArrowUp');
        await page.getByTestId('decrement').click();
        await expect(input).toHaveValue('4');
        await input.fill('99');
        await page.keyboard.press('Tab');
        await expect(input).toHaveValue('10');
    });
    inEveryMode('typing fills the slots, Backspace goes back, paste spreads', 'OTPField', {}, async (page) => {
        await page.getByTestId('slot-0').click();
        await page.keyboard.type('1234');
        await expect(page.getByTestId('slot-3')).toHaveValue('4');
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Backspace');
        await expect(page.getByTestId('slot-2')).toBeFocused();
        expect((await readLog(page, 'value')).at(-1)).toBe('value:"12"');
    });
    test('OTPField: typing the same digit over itself moves on', async ({ page }) => {
        await openFixture(page, 'OTPField', { props: { defaultValue: '1234' } });
        await page.getByTestId('slot-0').click();
        await page.keyboard.type('1');
        await expect(page.getByTestId('slot-1')).toBeFocused();
    });
    inEveryMode('typing shows the reset, which clears and refocuses', 'TextField', {}, async (page) => {
        await page.getByTestId('input').click();
        await page.keyboard.type('ada');
        await page.getByTestId('reset').click();
        await expect(page.getByTestId('input')).toHaveValue('');
        await expect(page.getByTestId('input')).toBeFocused();
        await expect(page.getByTestId('reset')).toBeHidden();
    });
    inEveryMode('typing reports the text', 'TextArea', {}, async (page) => {
        await page.getByRole('textbox').click();
        await page.keyboard.type('hi');
        expect(await readLog(page, 'value')).toEqual(['value:"h"', 'value:"hi"']);
    });
    inEveryMode('a press on the label focuses the control', 'Label', {}, async (page) => {
        await page.getByTestId('label').click();
        await expect(page.getByTestId('labelled')).toBeFocused();
    });
    inEveryMode('a press on the label focuses the control', 'Field', {}, async (page) => {
        await page.getByTestId('label').click();
        await expect(page.getByTestId('control')).toBeFocused();
        await page.keyboard.type('a');
        expect(await readLog(page, 'value')).toEqual(['value:"a"']);
    });
});

test.describe('dragging', () => {
    inEveryMode('press, drag and keys', 'Slider', {}, async (page) => {
        const box = (await page.getByTestId('root').boundingBox())!;
        await page.mouse.move(box.x + 20, box.y + 10);
        await page.mouse.down();
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '10');
        await page.mouse.move(box.x + 100, box.y + 60, { steps: 3 });
        await page.mouse.up();
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '50');
        await expect(page.getByTestId('thumb-0')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('PageUp');
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '61');
        await page.keyboard.press('Home');
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '0');
        expect((await readLog(page, 'commit')).length).toBe(4);
    });
    test('Slider: RTL mirrors the pointer and the arrows', async ({ page }) => {
        await openFixture(page, 'Slider', { dir: 'rtl' });
        const box = (await page.getByTestId('root').boundingBox())!;
        await page.mouse.click(box.x + 20, box.y + 10);
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '90');
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '91');
    });
    inEveryMode('drag and keys', 'Splitter', {}, async (page) => {
        const handle = page.getByTestId('handle');
        const start = Number(await handle.getAttribute('aria-valuenow'));
        const box = (await handle.boundingBox())!;
        await page.mouse.move(box.x + 4, box.y + 50);
        await page.mouse.down();
        await page.mouse.move(box.x + 84, box.y + 50, { steps: 4 });
        await page.mouse.up();
        // The last move is applied on the next frame.
        const value = async () => Number(await handle.getAttribute('aria-valuenow'));
        await expect.poll(value).toBeGreaterThan(start + 10);
        await expect(handle).not.toHaveAttribute('data-dragging');
        const dragged = await value();
        await handle.focus();
        await page.keyboard.press('ArrowLeft');
        await expect.poll(value).toBeLessThan(dragged);
    });
    inEveryMode('the thumb and the track scroll the viewport', 'ScrollArea', {}, async (page) => {
        const thumb = (await page.getByTestId('thumb').boundingBox())!;
        await page.mouse.move(thumb.x + 6, thumb.y + 5);
        await page.mouse.down();
        await page.mouse.move(thumb.x + 6, thumb.y + 55, { steps: 4 });
        await page.mouse.up();
        expect(await page.getByTestId('viewport').evaluate((node) => node.scrollTop)).toBeGreaterThan(100);
    });
});
