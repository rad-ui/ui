import { expect, openFixture, readLog, test } from './utils';

// Firefox has no touch emulation in Playwright.
test.use({ hasTouch: true });
test.skip(({ browserName }) => browserName === 'firefox', 'Playwright cannot emulate touch in Firefox');

for (const [name, part, log] of [
    ['Toggle', 'toggle', 'pressed:true'], ['Switch', 'switch', 'checked:true'], ['Checkbox', 'checkbox', 'checked:true'], ['ToggleGroup', 'item-two', 'value:["two"]'],
    ['CheckboxGroup', 'item-two', 'value:["two"]'], ['CheckboxCards', 'item-two', 'value:["two"]'], ['RadioGroup', 'item-two', 'value:"two"'], ['RadioCards', 'item-two', 'value:"two"'],
    ['Tabs', 'tab-two', 'value:"two"'], ['TabNav', 'link-two', 'value:"two"'], ['Accordion', 'trigger-two', 'value:"two"'], ['Collapsible', 'trigger', 'open:true'],
    ['NumberField', 'increment', 'value:4'], ['Popover', 'trigger', 'open:true'], ['Dialog', 'trigger', 'open:true'], ['Drawer', 'trigger', 'open:true'], ['AlertDialog', 'trigger', 'open:true'],
    ['DropdownMenu', 'trigger', 'open:true'], ['Menubar', 'trigger-File', 'open-File:true'], ['NavigationMenu', 'trigger-one', 'value:"one"'], ['Select', 'trigger', 'open:true'],
    ['Combobox', 'trigger', 'open:true'], ['Command', 'option-Banana', 'select:"Banana"'], ['Toolbar', 'bold', 'value:["b"]'], ['Radio', 'item-two', 'value:"two"']
] as const) {
    test(`${name}: a tap acts once`, async ({ page }) => {
        await openFixture(page, name);
        await page.getByTestId(part).tap();
        await page.waitForTimeout(250);
        expect(await readLog(page, log.split(':')[0] + ':')).toEqual([log]);
    });
}

for (const name of ['Dialog', 'Drawer']) {
    test(`${name}: a tap on the overlay closes it without reaching the page`, async ({ page }) => {
        await openFixture(page, name);
        await page.getByTestId('before').evaluate((node) => node.addEventListener('click', () => (window as any).auditLog.push('under:click')));
        const under = (await page.getByTestId('before').boundingBox())!;
        await page.getByTestId('trigger').tap();
        await expect(page.getByTestId('content')).toBeVisible();
        await page.touchscreen.tap(under.x + 5, under.y + 5);
        await expect(page.getByTestId('content')).toBeHidden();
        expect(await readLog(page, 'under')).toEqual([]);
        expect(await readLog(page, 'open')).toEqual(['open:true', 'open:false']);
    });
}

test('Toast: a tap on close closes it', async ({ page }) => {
    await openFixture(page, 'Toast');
    await page.getByTestId('add').tap();
    await page.getByTestId('toast-close').tap();
    await expect(page.getByText('Saved')).toBeHidden();
});

test('Slider: a tap on the track moves the thumb', async ({ page }) => {
    await openFixture(page, 'Slider');
    const box = (await page.getByTestId('root').boundingBox())!;
    await page.touchscreen.tap(box.x + 40, box.y + 10);
    await expect(page.getByTestId('thumb-0')).toHaveAttribute('aria-valuenow', '20');
});
