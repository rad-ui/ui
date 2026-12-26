import { axe, expect, inEveryMode, openFixture, readLog, test } from './utils';

test.describe('controlled values the app does not update stay put', () => {
    for (const [name, props, part, attribute, value] of [
        ['Toggle', { pressed: false }, 'toggle', 'aria-pressed', 'false'], ['Switch', { checked: false }, 'switch', 'aria-checked', 'false'], ['Checkbox', { checked: false }, 'checkbox', 'aria-checked', 'false'],
        ['ToggleGroup', { value: ['one'] }, 'item-two', 'aria-pressed', 'false'], ['RadioGroup', { value: 'one' }, 'item-two', 'aria-checked', 'false'], ['CheckboxGroup', { value: [] }, 'item-two', 'aria-checked', 'false'],
        ['Tabs', { value: 'one' }, 'tab-two', 'aria-selected', 'false'], ['Accordion', { value: 'one' }, 'trigger-two', 'aria-expanded', 'false'], ['Collapsible', { open: false }, 'trigger', 'aria-expanded', 'false'],
        ['Dialog', { open: false }, 'trigger', 'aria-expanded', 'false'], ['Popover', { open: false }, 'trigger', 'aria-expanded', 'false'], ['DropdownMenu', { open: false }, 'trigger', 'aria-expanded', 'false'], ['Select', { open: false }, 'trigger', 'aria-expanded', 'false']
    ] as const) {
        test(name, async ({ page }) => {
            await openFixture(page, name, { props });
            await page.getByTestId(part).click();
            await page.waitForTimeout(50);
            await expect(page.getByTestId(part)).toHaveAttribute(attribute, value);
            expect((await readLog(page)).length).toBeGreaterThan(0);
        });
    }
    test('Radio: clicking an unchecked controlled radio reports it once', async ({ page }) => {
        await openFixture(page, 'Radio', { props: { checked: false } });
        await page.getByTestId('item-two').click();
        await expect(page.getByTestId('item-two')).not.toBeChecked();
        expect(await readLog(page, 'value')).toEqual(['value:"two"']);
    });
});

test('Radio: picking one reports only that one and unchecks the last', async ({ page }) => {
    await openFixture(page, 'Radio');
    for (const word of ['one', 'two', 'three', 'one']) {
        await page.getByTestId(`item-${word}`).click();
        await expect(page.getByTestId(`item-${word}`)).toBeChecked();
        await expect(page.locator('input[type=radio]:checked')).toHaveCount(1);
        await expect(page.locator('input[data-state=checked]')).toHaveCount(1);
    }
    expect(await readLog(page, 'value')).toEqual(['value:"one"', 'value:"two"', 'value:"three"', 'value:"one"']);
});

test.describe('input methods', () => {
    // Enter confirms the composed text in Japanese, Chinese and Korean input. It must not pick an option.
    for (const [name, input, log] of [['Combobox', 'search', 'value'], ['Autocomplete', 'input', 'value'], ['Command', 'input', 'select']] as const) {
        test(`${name}: Enter while composing picks nothing`, async ({ page }) => {
            await openFixture(page, name);
            if (name === 'Combobox') await page.getByTestId('trigger').click();
            await page.getByTestId(input).click();
            await page.keyboard.type('a');
            await page.keyboard.press('ArrowDown');
            const before = (await readLog(page, log)).length;
            await page.getByTestId(input).dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
            expect((await readLog(page, log)).length).toBe(before);
        });
    }
});

test('triggers point at a panel with an id of its own', async ({ page }) => {
    await openFixture(page, 'CustomIds');
    await expect(page.getByTestId('tab')).toHaveAttribute('aria-controls', 'own-panel');
    await expect(page.getByTestId('accordion')).toHaveAttribute('aria-controls', 'own-content');
    await expect(page.getByTestId('nav')).toHaveAttribute('aria-controls', 'own-nav');
});

test('Combobox: removing chips and clearing keep focus', async ({ page }) => {
    await openFixture(page, 'Chips');
    await page.getByRole('button', { name: 'Remove Apple' }).click();
    await expect(page.getByRole('button', { name: 'Remove Banana' })).toBeFocused();
    await page.getByTestId('clear').click();
    await expect(page.getByTestId('trigger')).toBeFocused();
});

test('Command.Dialog: opens on the input, closes with Escape, returns focus', async ({ page }) => {
    await openFixture(page, 'CommandDialog');
    await page.getByTestId('open').press('Enter');
    await expect(page.getByTestId('input')).toBeFocused();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('content')).toBeHidden();
    await expect(page.getByTestId('open')).toBeFocused();
});

test('Form: a failed submit shows the error and focuses the field', async ({ page }) => {
    await openFixture(page, 'Form');
    await page.getByTestId('own-submit').click();
    await expect(page.getByTestId('control')).toBeFocused();
    await expect(page.getByTestId('control')).toHaveAttribute('aria-invalid', 'true');
    expect(await axe(page)).toEqual([]);
    expect(await readLog(page, 'submit')).toEqual([]);
    await page.getByTestId('control').fill('a');
    await page.getByTestId('own-submit').press('Enter');
    expect(await readLog(page, 'submit')).toEqual(['submit:1']);
});

test('Table: the column handle resizes with the mouse and the keys', async ({ page }) => {
    await openFixture(page, 'ResizableTable');
    const width = async () => (await page.getByTestId('header').boundingBox())!.width;
    const start = await width();
    const handle = page.getByTestId('handle');
    await handle.evaluate((node) => Object.assign((node as HTMLElement).style, { display: 'inline-block', width: '10px', height: '10px' }));
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(box.x + 65, box.y + 5, { steps: 3 });
    await page.mouse.up();
    const dragged = await width();
    expect(dragged).toBeGreaterThan(start + 20);
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(width).toBeGreaterThan(dragged);
});

test('NumberField: dragging the scrub area steps the value', async ({ page }) => {
    await openFixture(page, 'Scrub');
    const box = (await page.getByTestId('scrub').boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(box.x + 45, box.y + 5, { steps: 5 });
    await page.mouse.up();
    expect(Number(await page.getByTestId('input').inputValue())).toBeGreaterThan(3);
});

test.describe('swipes', () => {
    inEveryMode('a drag down closes it, a short one does not', 'Drawer', { props: { defaultOpen: true } }, async (page) => {
        // Firefox's default fonts make it taller, and half its height is what closes it: fix the size.
        await page.addStyleTag({ content: '.drawer { box-sizing: border-box; height: 160px }' });
        const title = (await page.getByTestId('content').boundingBox())!;
        const drag = async (distance: number) => {
            await page.mouse.move(title.x + 300, title.y + 5);
            await page.mouse.down();
            await page.mouse.move(title.x + 300, title.y + 5 + distance, { steps: 8 });
            await page.waitForTimeout(150);
            await page.mouse.up();
        };
        await drag(12);
        await page.waitForTimeout(100);
        await expect(page.getByTestId('content')).toBeVisible();
        await drag(110);
        await expect(page.getByTestId('content')).toBeHidden();
    });
    inEveryMode('a drag on the edge opens it', 'Drawer', {}, async (page) => {
        const zone = (await page.getByTestId('swipe-zone').boundingBox())!;
        await page.mouse.move(zone.x + 300, zone.y + 10);
        await page.mouse.down();
        await page.mouse.move(zone.x + 300, zone.y - 100, { steps: 6 });
        await page.mouse.up();
        await expect(page.getByTestId('content')).toBeVisible();
    });
    test('Toast: a drag down dismisses it', async ({ page }) => {
        await openFixture(page, 'Toast');
        await page.getByTestId('add').click();
        const box = (await page.getByText('Saved').boundingBox())!;
        await page.mouse.move(box.x + 5, box.y + 5);
        await page.mouse.down();
        await page.mouse.move(box.x + 5, box.y + 105, { steps: 6 });
        await page.mouse.up();
        await expect(page.getByText('Saved')).toBeHidden();
    });
});
