import { readdirSync } from 'node:fs';
import { axe, expect, hasRef, openFixture, test } from './utils';

// Every directory with a component of the same name. `Menu` is DropdownMenu's other name.
const components = readdirSync('src/components/ui', { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^[A-Z]/.test(entry.name) && entry.name !== 'Menu')
    .map((entry) => entry.name);

test.describe('every component renders in StrictMode without warnings, and axe finds nothing', () => {
    for (const name of components) {
        for (const dir of [undefined, 'rtl'] as const) {
            test(`${name}${dir ? ' rtl' : ''}`, async ({ page }) => {
                await openFixture(page, name, { dir });
                expect(await axe(page)).toEqual([]);
            });
        }
        test(`${name} with handlers, refs and asChild`, async ({ page }) => {
            await openFixture(page, name, { handlers: true, asChild: true });
            const parts = await page.getByTestId('fixture').locator('[data-testid]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')!));
            const refs = await page.evaluate(() => Object.keys((window as any).auditRefs));
            for (const part of parts.filter((id) => refs.includes(id))) expect(await hasRef(page, part), `ref of ${part}`).toBe(true);
        });
    }
});
