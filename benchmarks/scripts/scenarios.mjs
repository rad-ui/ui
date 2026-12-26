/** What the runtime and commit benchmarks do. Steps run in this order in every cycle. */
const popup = (component, role, { focusInside = true, count, arrows = false } = {}) => ({
    component,
    scenario: { kind: 'popup', role, focusInside, count },
    steps: ['mount', 'open', ...(arrows ? ['arrow'] : []), 'update', 'close', 'unmount']
});

export const SCENARIOS = {
    dialog: popup('dialog', 'dialog'),
    menu: popup('menu', 'menu', { arrows: true }),
    select: popup('select', 'listbox', { arrows: true }),
    'select-1000': popup('select', 'listbox', { arrows: true, count: 1000 }),
    tooltip: popup('tooltip', null, { focusInside: false }),
    tabs: {
        component: 'tabs',
        scenario: { kind: 'value', role: null, focusInside: false, initialValue: 'section-0' },
        // Tabs have nothing to open or close; "open" is switching to another tab.
        steps: ['mount', 'open', 'arrow', 'update', 'unmount']
    },
    accordion: {
        component: 'accordion',
        scenario: { kind: 'value', role: null, focusInside: false, initialValue: null },
        steps: ['mount', 'open', 'update', 'close', 'unmount']
    }
};

export const ARROW_PRESSES = 10;

/** Runs one step in a page that has the harness loaded. Returns the time until it was visible, in ms. */
export const runStep = async(page, name, step) => {
    if (step === 'arrow') {
        const key = name === 'tabs' ? 'ArrowRight' : 'ArrowDown';
        for (let press = 0; press < ARROW_PRESSES; press++) {
            await page.keyboard.press(key);
            await page.evaluate(() => window.bench.settle());
        }
        return null;
    }
    if (name === 'tabs' && step === 'open') return page.evaluate(() => window.bench.select('section-1', 'Content of section two', true));
    if (name === 'accordion' && step === 'open') return page.evaluate(() => window.bench.select('section-1', 'Content of section two', true));
    if (name === 'accordion' && step === 'close') return page.evaluate(() => window.bench.select(null, 'Content of section two', false));
    return page.evaluate((method) => window.bench[method](), step);
};

/** Work that must not be timed, before a step. */
export const beforeStep = async(page, name, step) => {
    if (name === 'tabs' && step === 'arrow') await page.focus('[role="tab"][aria-selected="true"]');
};
