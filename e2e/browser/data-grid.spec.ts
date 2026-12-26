import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mount } from './utils';

const open = (page: Page, name: string, options?: Parameters<typeof mount>[3]) => mount(page, 'data-grid.fixtures', name, options);
const events = (page: Page, name: string) => page.evaluate((key) => ((window as any).__log ?? []).filter(([entry]: [string]) => entry === key), name);
const cell = (page: Page, name: string | RegExp) => page.getByRole('gridcell', { name, exact: true });
const header = (page: Page, name: string) => page.getByRole('columnheader', { name });

/** Row and column index of the focused cell, whether focus is on it or on a control inside. */
const focused = (page: Page) => page.evaluate(() => {
    const element = document.activeElement?.closest('[aria-colindex]');
    return element ? [Number(element.closest('[aria-rowindex]')!.getAttribute('aria-rowindex')), Number(element.getAttribute('aria-colindex'))] : null;
});
const tabStops = (page: Page) => page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[role="grid"], [role="grid"] *')).filter((element) => element.tabIndex >= 0 && !(element as HTMLButtonElement).disabled).length);
/** Lets a scroll, and the render it causes, finish. */
const settle = (page: Page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const visibleInGrid = (page: Page) => page.evaluate(() => {
    const root = document.querySelector('[role="grid"]')!.getBoundingClientRect();
    const top = document.querySelector('[data-slot="data-grid-header"]')!.getBoundingClientRect().bottom;
    const box = document.activeElement!.closest('[aria-colindex]')!.getBoundingClientRect();
    return box.top >= top - 1 && box.bottom <= root.bottom + 1 && box.left >= root.left - 1 && box.right <= root.right + 1;
});

test.describe('keyboard', () => {
    test('one tab stop: Tab enters at the last cell, and leaves both ways', async({ page }) => {
        await open(page, 'Basic');
        expect(await tabStops(page)).toBe(1);
        await page.getByRole('button', { name: 'before' }).focus();
        await page.keyboard.press('Tab');
        expect(await focused(page)).toEqual([1, 1]);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowRight');
        expect(await focused(page)).toEqual([2, 2]);
        expect(await tabStops(page)).toBe(1);
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'after' })).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        expect(await focused(page)).toEqual([2, 2]);
        await page.keyboard.press('Shift+Tab');
        await expect(page.getByRole('button', { name: 'before' })).toBeFocused();
    });

    test('arrows, Home, End, Page keys and their Ctrl forms', async({ page }) => {
        await open(page, 'Basic');
        await cell(page, 'Oslo').first().click();
        expect(await focused(page)).toEqual([2, 4]);
        await page.keyboard.press('ArrowRight');
        expect(await focused(page)).toEqual([2, 4]);
        await page.keyboard.press('Home');
        expect(await focused(page)).toEqual([2, 1]);
        await page.keyboard.press('End');
        expect(await focused(page)).toEqual([2, 4]);
        await page.keyboard.press('Control+End');
        expect(await focused(page)).toEqual([41, 4]);
        expect(await visibleInGrid(page)).toBe(true);
        await page.keyboard.press('Control+Home');
        expect(await focused(page)).toEqual([2, 1]);
        expect(await visibleInGrid(page)).toBe(true);
        await page.keyboard.press('PageDown');
        const [row] = (await focused(page))!;
        expect(row).toBeGreaterThan(5);
        expect(row).toBeLessThan(12);
        expect(await visibleInGrid(page)).toBe(true);
        await page.keyboard.press('PageUp');
        expect(await focused(page)).toEqual([2, 1]);
        await page.keyboard.press('ArrowUp');
        expect(await focused(page)).toEqual([1, 1]);
    });

    test('right-to-left swaps Left and Right', async({ page }) => {
        await open(page, 'Rtl');
        await cell(page, 'Oslo').first().click();
        await page.keyboard.press('ArrowRight');
        expect(await focused(page)).toEqual([2, 3]);
        await page.keyboard.press('ArrowLeft');
        expect(await focused(page)).toEqual([2, 4]);
    });

    test('a single button takes focus; Enter presses it', async({ page }) => {
        await open(page, 'Controls');
        await page.getByRole('rowheader', { name: 'Person 0' }).click();
        await page.keyboard.press('ArrowRight');
        await expect(page.getByRole('button', { name: 'Open p0' })).toBeFocused();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        expect(await events(page, 'press')).toHaveLength(2);
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('button', { name: 'Open p1' })).toBeFocused();
    });

    test('several controls: Enter goes in, Tab and arrows move among them, Escape comes back', async({ page }) => {
        await open(page, 'Controls');
        await page.getByRole('button', { name: 'Open p0' }).focus();
        await page.keyboard.press('ArrowRight');
        expect(await page.evaluate(() => document.activeElement?.getAttribute('role'))).toBe('gridcell');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('button', { name: 'Edit p0' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Delete p0' })).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByRole('button', { name: 'Edit p0' })).toBeFocused();
        await page.keyboard.press('Escape');
        expect(await focused(page)).toEqual([2, 3]);
        expect(await page.evaluate(() => document.activeElement?.getAttribute('role'))).toBe('gridcell');
        // No trap: Tab past the last control leaves the grid, Shift+Tab before the first returns to the cell.
        await page.keyboard.press('F2');
        await page.keyboard.press('Shift+Tab');
        expect(await page.evaluate(() => document.activeElement?.getAttribute('role'))).toBe('gridcell');
        await page.keyboard.press('F2');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'after' })).toBeFocused();
    });

    test('a text input keeps its arrow keys until Escape', async({ page }) => {
        await open(page, 'Controls');
        await page.getByRole('button', { name: 'Open p0' }).focus();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        const input = page.getByRole('textbox', { name: 'Note p0' });
        await expect(input).not.toBeFocused();
        await page.keyboard.press('Enter');
        await expect(input).toBeFocused();
        await page.keyboard.press('End');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.type('X ');
        await expect(input).toHaveValue('OslX o');
        await page.keyboard.press('Escape');
        await page.keyboard.press('ArrowDown');
        expect(await focused(page)).toEqual([3, 4]);
        expect(await events(page, 'selection')).toEqual([]);
    });

    test('keys and presses in a menu opened from a cell stay in the menu', async({ page }) => {
        await open(page, 'Controls');
        await page.getByRole('button', { name: 'Menu p0' }).click();
        await expect(page.getByRole('menuitem', { name: 'Copy' })).toBeVisible();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'Move' })).toBeFocused();
        await page.getByRole('menuitem', { name: 'Copy' }).click();
        expect(await events(page, 'selection')).toEqual([]);
        await expect(page.getByRole('button', { name: 'Menu p0' })).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        expect(await focused(page)).toEqual([2, 4]);
    });

    test('moving to a covered cell scrolls it clear of the header and pinned columns', async({ page }) => {
        for (const name of ['Pinned', 'PinnedRtl']) {
            await open(page, name);
            const forward = name === 'Pinned' ? 'ArrowRight' : 'ArrowLeft';
            const back = name === 'Pinned' ? 'ArrowLeft' : 'ArrowRight';
            await page.getByRole('rowheader', { name: 'Person 0' }).click();
            const clear = () => page.evaluate(() => {
                const box = document.activeElement!.getBoundingClientRect();
                const row = document.activeElement!.closest('[role="row"]')!;
                const others = Array.from(row.querySelectorAll('[data-pinned]')).filter((element) => element !== document.activeElement);
                return others.every((element) => {
                    const other = element.getBoundingClientRect();
                    return other.right <= box.left + 1 || other.left >= box.right - 1;
                });
            });
            for (let step = 0; step < 9; step += 1) {
                await page.keyboard.press(forward);
                expect(await clear()).toBe(true);
                expect(await visibleInGrid(page)).toBe(true);
            }
            expect(await focused(page)).toEqual([2, 10]);
            for (let step = 0; step < 9; step += 1) {
                await page.keyboard.press(back);
                expect(await clear()).toBe(true);
            }
            await page.keyboard.press('Control+End');
            expect(await visibleInGrid(page)).toBe(true);
        }
    });
});

test.describe('sorting', () => {
    test('press, Shift+press and Shift+Enter', async({ page }) => {
        await open(page, 'Basic');
        await header(page, 'City').click();
        await expect(header(page, 'City')).toHaveAttribute('aria-sort', 'ascending');
        await header(page, 'Age').click({ modifiers: ['Shift'] });
        await expect(header(page, 'Age')).toHaveAttribute('aria-sort', 'ascending');
        await expect(header(page, 'City')).toHaveAttribute('aria-sort', 'ascending');
        await page.keyboard.press('Shift+Enter');
        await expect(header(page, 'Age')).toHaveAttribute('aria-sort', 'descending');
        await expect(header(page, 'City')).toHaveAttribute('aria-sort', 'ascending');
        const ages = await page.evaluate(() => Array.from(document.querySelectorAll('[role="row"]')).slice(1, 4).map((row) => [row.children[2].textContent, row.children[3].textContent]));
        expect(ages.map(([, city]) => city)).toEqual(['Lagos', 'Lagos', 'Lagos']);
        expect(Number(ages[0][0])).toBeGreaterThanOrEqual(Number(ages[1][0]));
        await page.keyboard.press('Enter');
        await expect(header(page, 'City')).toHaveAttribute('aria-sort', 'none');
        await expect(header(page, 'Age')).toHaveAttribute('aria-sort', 'none');
    });
});

test.describe('selection', () => {
    const last = async(page: Page) => (await events(page, 'selection')).at(-1);

    test('press, Shift+press ranges that grow and shrink, and disabled rows', async({ page }) => {
        await open(page, 'Basic');
        await page.getByRole('rowheader', { name: 'Person 1', exact: true }).click();
        await page.getByRole('rowheader', { name: 'Person 5', exact: true }).click({ modifiers: ['Shift'] });
        expect((await last(page))[1]).toEqual(['p1', 'p2', 'p4', 'p5']);
        expect(await page.evaluate(() => getSelection()!.toString())).toBe('');
        await page.getByRole('rowheader', { name: 'Person 2', exact: true }).click({ modifiers: ['Shift'] });
        expect((await last(page))[1]).toEqual(['p1', 'p2']);
        expect(await focused(page)).toEqual([4, 2]);
        await page.getByRole('rowheader', { name: 'Person 3', exact: true }).click({ force: true });
        expect((await last(page))[1]).toEqual(['p1', 'p2']);
    });

    test('Space, Shift+arrows, Ctrl+A and the checkboxes', async({ page }) => {
        await open(page, 'Basic');
        await page.getByRole('checkbox', { name: 'Select Person 0' }).click();
        expect(await last(page)).toEqual(['selection', ['p0'], 'checkbox-press']);
        await page.keyboard.press('Space');
        expect((await last(page))[1]).toEqual([]);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Space');
        expect(await last(page)).toEqual(['selection', ['p0'], 'keyboard']);
        await page.keyboard.press('Shift+ArrowDown');
        await page.keyboard.press('Shift+ArrowDown');
        expect((await last(page))[1]).toEqual(['p0', 'p1', 'p2']);
        await page.keyboard.press('Shift+ArrowUp');
        expect((await last(page))[1]).toEqual(['p0', 'p1']);
        const all = page.getByRole('checkbox', { name: 'Select all rows' });
        await expect(all).toHaveAttribute('aria-checked', 'mixed');
        await page.keyboard.press('Control+a');
        expect((await last(page))[1]).toHaveLength(39);
        await expect(all).toHaveAttribute('aria-checked', 'true');
        await all.click();
        expect((await last(page))[1]).toEqual([]);
    });

    test('dragging over text selects the text, not the row', async({ page }) => {
        await open(page, 'Basic');
        const box = (await page.getByRole('rowheader', { name: 'Person 1', exact: true }).boundingBox())!;
        await page.mouse.move(box.x + 14, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 5 });
        await page.mouse.up();
        expect(await page.evaluate(() => getSelection()!.toString().length)).toBeGreaterThan(0);
        expect(await events(page, 'selection')).toEqual([]);
    });
});

test.describe('resizing', () => {
    const width = async(page: Page, name: string) => (await header(page, name).boundingBox())!.width;
    const drag = async(page: Page, label: string, by: number, { release = true } = {}) => {
        const box = (await page.getByRole('separator', { name: label }).boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + by, box.y + box.height / 2, { steps: 4 });
        if (release) await page.mouse.up();
    };

    test('drag follows the pointer, stays in bounds, commits once and never sorts', async({ page }) => {
        await open(page, 'Basic');
        await drag(page, 'Resize Age', 45);
        await expect.poll(() => width(page, 'Age')).toBe(145);
        expect(await page.evaluate(() => (document.querySelectorAll('[role="row"]')[1].children[2] as HTMLElement).offsetWidth)).toBe(145);
        expect(await events(page, 'commit')).toEqual([['commit', { age: 145 }, 'drag']]);
        await drag(page, 'Resize Age', -400);
        await expect.poll(() => width(page, 'Age')).toBe(60);
        expect(await events(page, 'sort')).toEqual([]);
        // A press without a move changes nothing.
        await drag(page, 'Resize Name', 0);
        expect(await events(page, 'commit')).toHaveLength(2);
    });

    test('Escape cancels a drag', async({ page }) => {
        await open(page, 'Basic');
        await drag(page, 'Resize Age', 45, { release: false });
        await expect.poll(() => width(page, 'Age')).toBe(145);
        await page.keyboard.press('Escape');
        await expect.poll(() => width(page, 'Age')).toBe(100);
        await page.mouse.move(400, 300);
        await page.mouse.up();
        await expect.poll(() => width(page, 'Age')).toBe(100);
        expect(await events(page, 'commit')).toEqual([]);
    });

    test('drag in right-to-left, and from the inner edge of an end-pinned column', async({ page }) => {
        await open(page, 'Rtl');
        await drag(page, 'Resize Age', -45);
        await expect.poll(() => width(page, 'Age')).toBe(145);
        await open(page, 'Pinned');
        await drag(page, 'Resize City', -40);
        await expect.poll(() => width(page, 'City')).toBe(150);
    });

    test('keyboard: F2 reaches the handle, arrows resize; Alt+arrows do it from the header', async({ page }) => {
        await open(page, 'Basic');
        await page.getByRole('button', { name: 'Age' }).focus();
        await page.keyboard.press('F2');
        const handle = page.getByRole('separator', { name: 'Resize Age' });
        await expect(handle).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Shift+ArrowRight');
        await expect(handle).toHaveAttribute('aria-valuenow', '160');
        await page.keyboard.press('End');
        await expect(handle).toHaveAttribute('aria-valuenow', '300');
        await page.keyboard.press('Home');
        await expect(handle).toHaveAttribute('aria-valuenow', '60');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Age' })).toBeFocused();
        const before = page.url();
        await page.keyboard.press('Alt+ArrowRight');
        await page.keyboard.press('Alt+ArrowLeft');
        await page.keyboard.press('Alt+ArrowRight');
        await expect.poll(() => width(page, 'Age')).toBe(70);
        expect(page.url()).toBe(before);
        await expect(page.getByRole('button', { name: 'Age' })).toBeFocused();
    });
});

test.describe('changes to rows and columns', () => {
    test('focus moves to a neighbour when its row or column goes away', async({ page }) => {
        await open(page, 'Dynamic');
        await cell(page, 'Lyon').first().click();
        expect(await focused(page)).toEqual([4, 4]);
        await page.evaluate(() => (window as any).__set.setRows((rows: any[]) => rows.filter((row) => row.id !== 'p2')));
        expect(await focused(page)).toEqual([4, 4]);
        await page.evaluate(() => (window as any).__set.setHidden(['city']));
        expect(await focused(page)).toEqual([4, 3]);
        await page.evaluate(() => (window as any).__set.setRows([]));
        expect(await focused(page)).toEqual([1, 3]);
        await expect(page.getByRole('grid')).toHaveAccessibleDescription('Nothing here');
        expect(await tabStops(page)).toBe(1);
    });

    test('focus outside the grid stays there', async({ page }) => {
        await open(page, 'Dynamic');
        await cell(page, 'Lyon').first().click();
        await page.getByRole('button', { name: 'after' }).focus();
        await page.evaluate(() => (window as any).__set.setRows([]));
        await expect(page.getByRole('button', { name: 'after' })).toBeFocused();
    });
});

test.describe('virtualization', () => {
    test('10,000 rows: few in the DOM, correct indexes, focus kept while scrolled away', async({ page }) => {
        await open(page, 'Large');
        const grid = page.getByRole('grid');
        await expect(grid).toHaveAttribute('aria-rowcount', '10001');
        expect(await page.getByRole('row').count()).toBeLessThan(40);
        await page.getByRole('gridcell').first().click();
        expect(await focused(page)).toEqual([2, 1]);
        await page.mouse.wheel(0, 100_000);
        await expect.poll(() => grid.evaluate((element) => element.scrollTop)).toBeGreaterThan(90_000);
        expect(await focused(page)).toEqual([2, 1]);
        expect(await tabStops(page)).toBe(1);
        const indexes = await page.evaluate(() => Array.from(document.querySelectorAll('[aria-rowindex]')).map((row) => Number(row.getAttribute('aria-rowindex'))));
        expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
        await settle(page);
        // The rows in view are the ones the scroll position says.
        const top = await page.evaluate(() => {
            const root = document.querySelector('[role="grid"]')!;
            const box = document.querySelector('[data-slot="data-grid-header"]')!.getBoundingClientRect();
            const row = document.elementFromPoint(box.left + 200, box.bottom + 4)!.closest('[aria-rowindex]')!;
            return [Number(row.getAttribute('aria-rowindex')) - 2, Math.floor((root.scrollTop + 4) / 32)];
        });
        expect(top[0]).toBe(top[1]);
        await page.keyboard.press('ArrowDown');
        expect(await focused(page)).toEqual([3, 1]);
        expect(await visibleInGrid(page)).toBe(true);
        await page.keyboard.press('Control+End');
        expect(await focused(page)).toEqual([10001, 20]);
        expect(await visibleInGrid(page)).toBe(true);
        expect(await grid.evaluate((element) => Math.abs(element.scrollHeight - element.scrollTop - element.clientHeight))).toBeLessThan(2);
        await page.keyboard.press('PageUp');
        expect((await focused(page))![0]).toBe(10001 - 17);
        expect(await visibleInGrid(page)).toBe(true);
    });

    test('measured rows: no overlap or jumps, and the target stays in view', async({ page }) => {
        await open(page, 'Measured');
        const gaps = () => page.evaluate(() => {
            const rows = Array.from(document.querySelectorAll('[data-slot="data-grid-row"]'));
            return rows.slice(1).map((row, index) => [Number(row.getAttribute('aria-rowindex')) - Number(rows[index].getAttribute('aria-rowindex')), row.getBoundingClientRect().top - rows[index].getBoundingClientRect().bottom]);
        });
        await page.getByRole('rowheader').first().click();
        await page.keyboard.press('Control+End');
        expect(await focused(page)).toEqual([3001, 2]);
        await expect.poll(() => visibleInGrid(page)).toBe(true);
        for (const [distance, gap] of await gaps()) if (distance === 1) expect(Math.abs(gap)).toBeLessThan(1);

        // Scrolling up over unmeasured rows moves the content by exactly the wheel distance.
        const box = (await page.getByRole('grid').boundingBox())!;
        await page.mouse.move(box.x + 200, box.y + 200);
        for (let step = 0; step < 12; step += 1) {
            await settle(page);
            const mark = await page.evaluate(() => {
                const header = document.querySelector('[data-slot="data-grid-header"]')!.getBoundingClientRect();
                const row = document.elementFromPoint(header.left + 200, header.bottom + 10)!.closest('[role="row"]')!;
                return [row.getAttribute('aria-rowindex'), row.getBoundingClientRect().top] as const;
            });
            await page.mouse.wheel(0, -150);
            await expect.poll(() => page.evaluate(([index, top]) => {
                const row = document.querySelector(`[aria-rowindex="${index}"]`);
                return row ? Math.round(row.getBoundingClientRect().top - (top as number)) : null;
            }, mark)).toBe(150);
        }

        await page.evaluate(() => (window as any).__grid.current.focusCell('n1500', 'title'));
        await expect(page.getByRole('rowheader', { name: 'Note 1500' })).toBeFocused();
        await expect.poll(() => visibleInGrid(page)).toBe(true);
        await page.evaluate(() => (window as any).__grid.current.scrollToRow('n2200'));
        await expect(page.getByRole('rowheader', { name: 'Note 2200' })).toBeInViewport();
        await expect(page.getByRole('rowheader', { name: 'Note 1500' })).toBeFocused();
    });
});

for (const theme of ['clarity', 'baremetal']) {
    test(`axe finds nothing (${theme})`, async({ page }) => {
        for (const name of ['Basic', 'Controls', 'Pinned', 'Large', 'Dynamic']) {
            await open(page, name, { theme });
            await page.getByRole('row').nth(1).getByRole(name === 'Large' ? 'gridcell' : 'rowheader').first().click();
            if (name === 'Dynamic') await page.evaluate(() => (window as any).__set.setRows([]));
            // DropdownMenu's own trigger ids are not this component's.
            const { violations } = await new AxeBuilder({ page }).include('[role="grid"]').analyze();
            expect(violations.map(({ id, nodes }) => `${name} ${id}: ${nodes[0].html.slice(0, 160)}`)).toEqual([]);
        }
    });
}

test('server HTML hydrates in StrictMode without warnings, and has rows before scripts run', async({ page }) => {
    const messages: string[] = [];
    page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) messages.push(message.text()); });
    page.on('pageerror', (error) => messages.push(error.message));
    await open(page, 'Ssr', { hydrate: true });
    await expect(page.getByRole('row')).toHaveCount(21);
    const first = await page.getByRole('row').nth(1).textContent();
    await page.evaluate(() => (window as any).__hydrate());
    await expect(page.getByRole('row')).not.toHaveCount(21);
    expect(await page.getByRole('row').nth(1).textContent()).toBe(first);
    expect(await tabStops(page)).toBe(1);
    await page.getByRole('gridcell').first().click();
    await page.keyboard.press('Control+End');
    expect(await focused(page)).toEqual([10001, 20]);
    expect(messages).toEqual([]);
});
