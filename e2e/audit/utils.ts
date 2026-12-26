import { expect, test as base, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export type OpenOptions = {
    /** Props for the fixture's root, such as `{ disabled: true }`. */
    props?: Record<string, unknown>;
    dir?: 'rtl';
    /** Where to put the component: an open Dialog, a form, or a disabled fieldset in a form. */
    within?: 'dialog' | 'form' | 'fieldset';
    /** Give every part consumer handlers for click, keydown, pointerdown and focus. */
    handlers?: boolean;
    /** Render the parts that support it with `asChild`. */
    asChild?: boolean;
};

/** Every test fails when the page logs an error or a warning, or throws. */
export const test = base.extend<{ problems: string[] }>({
    problems: [async ({ page }, use) => {
        const problems: string[] = [];
        page.on('console', (message) => {
            // Firefox's own advice about web APIs (Floating UI reads `mozInputSource`), not the page's.
            if (message.text().startsWith('[JavaScript Warning')) return;
            if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
        });
        page.on('pageerror', (error) => problems.push(String(error)));
        await use(problems);
        expect(problems, 'console errors and warnings').toEqual([]);
    }, { auto: true }]
});

export { expect };

export const openFixture = async (page: Page, name: string, { props, dir, within, handlers, asChild }: OpenOptions = {}) => {
    const query = new URLSearchParams({ c: name });
    if (props) query.set('props', JSON.stringify(props));
    if (dir) query.set('dir', dir);
    if (within) query.set('within', within);
    if (handlers) query.set('handlers', '1');
    if (asChild) query.set('asChild', '1');
    await page.goto(`/?${query}`);
    await expect(page.getByTestId('fixture')).toBeAttached();
};

export const readLog = (page: Page, prefix = ''): Promise<string[]> => page.evaluate(
    (start) => (window as any).auditLog.filter((entry: string) => entry.startsWith(start)),
    prefix
);

/** What a part's ref holds: true when it is a node in the page. */
export const hasRef = (page: Page, part: string): Promise<boolean> => page.evaluate(
    (name) => Boolean((window as any).auditRefs[name]?.isConnected),
    part
);

export const focusedId = (page: Page) => page.evaluate(() => {
    const element = document.activeElement;
    return element?.getAttribute('data-testid') ?? element?.tagName ?? null;
});

/** WCAG problems axe finds. `color-contrast` is a theme's job; the page has no theme. */
export const axe = async (page: Page) => {
    const { violations } = await new AxeBuilder({ page })
        // Floating UI's own guards and its `aria-hidden` on the page behind an open popup: focus
        // can't rest in either, which axe has no way to know.
        .exclude('[data-floating-ui-focus-guard]').exclude('[data-floating-ui-inert]')
        .disableRules(['color-contrast', 'page-has-heading-one', 'region', 'landmark-one-main']).analyze();
    return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html.slice(0, 160)).join(' | ')}`);
};

const modes: Array<[string, OpenOptions]> = [
    ['plain', {}],
    ['with consumer handlers', { handlers: true }],
    ['with asChild and handlers', { handlers: true, asChild: true }]
];

/**
 * Runs one scenario on a fixture three times: as is, with consumer handlers on every part, and
 * with those parts slotted onto the page's own elements. Behaviour must not change.
 */
export const inEveryMode = (title: string, name: string, options: OpenOptions, run: (page: Page) => Promise<void>) => {
    for (const [label, mode] of modes) {
        test(`${name}: ${title} (${label})`, async ({ page }) => {
            await openFixture(page, name, { ...options, ...mode });
            await run(page);
        });
    }
};

/** Whether an element, or something inside it, has focus. */
export const hasFocusWithin = (page: Page, id: string) => page.getByTestId(id).evaluate((node) => node.contains(document.activeElement));
