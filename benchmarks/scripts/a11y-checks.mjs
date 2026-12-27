/**
 * The keyboard and ARIA checklist, from the ARIA Authoring Practices Guide (APG). The same script
 * runs for every library; nothing in it knows which library it is testing. `required: false` marks
 * what the APG calls optional or recommended, and what comes from other guidance (named in `note`).
 *
 * Checks get `t`: a fresh page, focus on nothing, the component closed.
 */
const WAIT = 1500;

export class CheckFailed extends Error {}

/** Everything a check may do. State is polled, so a library that needs a few frames isn't failed. */
export const createTools = (page) => {
    const until = async(what, read, accept) => {
        const deadline = Date.now() + WAIT;
        let value;
        do {
            value = await read();
            if (accept(value)) return value;
            await page.waitForTimeout(20);
        } while (Date.now() < deadline);
        throw new CheckFailed(`${what}, got ${JSON.stringify(value)}`);
    };
    /** Text of the option, item or element that is active: by focus or by aria-activedescendant. */
    const active = () => page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const id = element.getAttribute('aria-activedescendant');
        const target = (id && document.getElementById(id)) || element;
        return (target.getAttribute('aria-label') || target.textContent || '').replace('✓', '').trim();
    });
    const press = async(...keys) => {
        for (const key of keys) {
            await page.keyboard.press(key);
            // Enough for a render and for focus that moves a frame or two later.
            await page.waitForTimeout(60);
        }
    };
    return {
        page,
        press,
        active,
        until,
        trigger: (role, name) => page.getByRole(role, { name }).first(),
        focus: async(locator) => {
            await locator.focus();
            await page.waitForTimeout(60);
        },
        shown: (role) => until(`expected a visible ${role}`, () => page.getByRole(role).first().isVisible(), Boolean),
        hidden: (role) => until(`expected no visible ${role}`, () => page.getByRole(role).first().isVisible(), (visible) => !visible),
        isActive: (text) => until(`expected "${text}" to be active`, active, (value) => value === text),
        attribute: (locator, name, accept, what) => until(what ?? `unexpected ${name}`, () => locator.getAttribute(name), accept),
        focusInside: (role) => until(`expected focus inside the ${role}`, () => page.evaluate((selector) => Boolean(document.activeElement?.closest(selector)), `[role="${role}"]`), Boolean),
        expect: (condition, message) => {
            if (!condition) throw new CheckFailed(message);
        }
    };
};

const check = (id, title, run, { required = true, note } = {}) => ({ id, title, run, required, note });

const dialog = {
    open: async(t) => {
        const trigger = t.trigger('button', 'Open dialog');
        await t.focus(trigger);
        await t.press('Enter');
        await t.shown('dialog');
        await t.focusInside('dialog');
        return trigger;
    },
    checks: [
        check('open-focus', 'Enter on the trigger opens it and moves focus inside', (t) => dialog.open(t)),
        check('name', 'Has a name from its title', async(t) => {
            await dialog.open(t);
            t.expect(await t.page.getByRole('dialog', { name: 'Edit profile' }).count() === 1, 'no dialog named "Edit profile"');
        }),
        check('description', 'Points to its description', async(t) => {
            await dialog.open(t);
            const text = await t.page.evaluate(() => document.getElementById(document.querySelector('[role="dialog"]').getAttribute('aria-describedby'))?.textContent ?? null);
            t.expect(text?.startsWith('Change your name'), `description is ${JSON.stringify(text)}`);
        }, { required: false }),
        check('modal', 'The page behind it is hidden from assistive tech (aria-modal, aria-hidden or inert)', async(t) => {
            await dialog.open(t);
            const hidden = await t.page.evaluate(() => {
                if (document.querySelector('[role="dialog"]').getAttribute('aria-modal') === 'true') return true;
                const outside = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Before');
                return Boolean(outside.closest('[aria-hidden="true"], [inert]'));
            });
            t.expect(hidden, 'nothing marks the page as hidden');
        }),
        ...['Tab', 'Shift+Tab'].map((key) => check(key === 'Tab' ? 'tab-loop' : 'shift-tab-loop', `${key} stays inside and reaches every control`, async(t) => {
            await dialog.open(t);
            const seen = new Set();
            for (let i = 0; i < 6; i++) {
                await t.press(key);
                await t.focusInside('dialog');
                seen.add(await t.active());
            }
            t.expect(seen.has('Name') && seen.has('Done'), `reached only ${[...seen].join(', ')}`);
        })),
        check('escape', 'Escape closes it', async(t) => {
            await dialog.open(t);
            await t.press('Escape');
            await t.hidden('dialog');
        }),
        check('return-focus', 'Focus goes back to the trigger', async(t) => {
            await dialog.open(t);
            await t.press('Escape');
            await t.isActive('Open dialog');
        })
    ]
};

const menu = {
    open: async(t, key = 'Enter') => {
        const trigger = t.trigger('button', 'Open menu');
        await t.focus(trigger);
        await t.press(key);
        await t.shown('menu');
        return trigger;
    },
    checks: [
        check('has-popup', 'The trigger says it opens a menu', (t) => t.attribute(t.trigger('button', 'Open menu'), 'aria-haspopup', (value) => value === 'menu' || value === 'true')),
        check('expanded', 'aria-expanded is true while open', async(t) => {
            await menu.open(t);
            // The trigger may be hidden from assistive tech now, so it can't be found by role.
            await t.attribute(t.page.locator('[aria-haspopup]').first(), 'aria-expanded', (value) => value === 'true');
        }, { required: false }),
        ...[['Enter', 'enter'], ['Space', 'space']].map(([key, id]) => check(`open-${id}`, `${key} opens it on the first item`, async(t) => {
            await menu.open(t, key);
            await t.isActive('Apple');
        })),
        check('open-down', 'Arrow Down opens it on the first item', async(t) => {
            await menu.open(t, 'ArrowDown');
            await t.isActive('Apple');
        }, { required: false }),
        check('open-up', 'Arrow Up opens it on the last item', async(t) => {
            await menu.open(t, 'ArrowUp');
            await t.isActive('Watermelon');
        }, { required: false }),
        check('arrows', 'Arrow Down and Up move between items', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('ArrowDown', 'ArrowDown');
            await t.isActive('Cherry');
            await t.press('ArrowUp');
            await t.isActive('Banana');
        }),
        check('home-end', 'Home and End go to the first and last item', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('End');
            await t.isActive('Watermelon');
            await t.press('Home');
            await t.isActive('Apple');
        }),
        check('wrap', 'Arrow Down wraps from the last item to the first', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('End');
            await t.isActive('Watermelon');
            await t.press('ArrowDown');
            await t.isActive('Apple');
        }, { required: false }),
        check('typeahead', 'Typing a letter goes to the item that starts with it', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('g');
            await t.isActive('Grape');
        }, { required: false }),
        check('disabled', 'The disabled item has aria-disabled', async(t) => {
            await menu.open(t);
            await t.attribute(t.page.getByRole('menuitem', { name: 'Date' }), 'aria-disabled', (value) => value === 'true');
        }),
        check('activate', 'Enter on an item closes it and returns focus', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('ArrowDown', 'Enter');
            await t.hidden('menu');
            await t.isActive('Open menu');
        }),
        check('escape', 'Escape closes it and returns focus', async(t) => {
            await menu.open(t);
            await t.press('Escape');
            await t.hidden('menu');
            await t.isActive('Open menu');
        }),
        check('tab', 'Tab doesn\'t move between items', async(t) => {
            await menu.open(t);
            await t.isActive('Apple');
            await t.press('Tab');
            t.expect(await t.active() !== 'Banana', 'Tab went to the next item');
        })
    ]
};

const FRUIT = /Fruit|Pick a fruit/;
const select = {
    /** By attribute, because the role is one of the things checked. */
    trigger: (t) => t.page.locator('[aria-haspopup="listbox"], [role="combobox"]').first(),
    open: async(t, key = 'Enter') => {
        await t.focus(select.trigger(t));
        await t.press(key);
        await t.shown('listbox');
    },
    first: async(t) => {
        await select.open(t);
        // Some libraries start with no option active when nothing is selected; the APG allows both.
        await t.press('Home');
        await t.isActive('Apple');
    },
    value: (t, text) => t.until(`expected "${text}" as the value`, () => select.trigger(t).textContent(), (value) => value.includes(text)),
    checks: [
        check('role', 'The trigger is a combobox', (t) => t.attribute(select.trigger(t), 'role', (value) => value === 'combobox'), {
            required: false, note: 'The current APG pattern. A button that opens a listbox is the older one, and still valid ARIA.'
        }),
        check('name', 'The trigger is named by its label', async(t) => {
            const count = await t.page.getByRole('combobox', { name: FRUIT }).count() + await t.page.getByRole('button', { name: FRUIT }).count();
            const labelled = await t.page.getByLabel('Fruit').count();
            t.expect(count >= 1 && labelled >= 1, 'the label isn\'t connected');
        }),
        check('expanded', 'aria-expanded follows the state', async(t) => {
            await t.attribute(select.trigger(t), 'aria-expanded', (value) => value === 'false');
            await select.open(t);
            await t.attribute(select.trigger(t), 'aria-expanded', (value) => value === 'true');
        }),
        ...[['Enter', 'enter'], ['Space', 'space'], ['ArrowDown', 'down']].map(([key, id]) => check(`open-${id}`, `${key === 'ArrowDown' ? 'Arrow Down' : key} opens it`, (t) => select.open(t, key), { required: key === 'ArrowDown' })),
        check('arrows', 'Arrow Down and Up move between options', async(t) => {
            await select.first(t);
            await t.press('ArrowDown', 'ArrowDown');
            await t.isActive('Cherry');
            await t.press('ArrowUp');
            await t.isActive('Banana');
        }),
        check('home-end', 'Home and End go to the first and last option', async(t) => {
            await select.first(t);
            await t.press('End');
            await t.isActive('Watermelon');
        }, { required: false }),
        check('typeahead', 'Typing a letter while open goes to the option', async(t) => {
            await select.first(t);
            await t.press('g');
            await t.isActive('Grape');
        }, { required: false }),
        check('typeahead-closed', 'Typing a letter while closed selects or opens on the option', async(t) => {
            await t.focus(select.trigger(t));
            await t.press('g');
            await t.until('expected Grape to be selected or active', async() => `${await select.trigger(t).textContent()} / ${await t.active()}`, (value) => value.includes('Grape'));
        }, { required: false }),
        check('disabled', 'The disabled option has aria-disabled and can\'t be selected', async(t) => {
            await select.open(t);
            const option = t.page.getByRole('option', { name: 'Date' });
            await t.attribute(option, 'aria-disabled', (value) => value === 'true');
            await option.click({ force: true });
            t.expect(!(await select.trigger(t).textContent()).includes('Date'), 'it was selected');
        }),
        check('choose', 'Enter selects the option, closes it and returns focus', async(t) => {
            await select.first(t);
            await t.press('ArrowDown', 'Enter');
            await t.hidden('listbox');
            await select.value(t, 'Banana');
            await t.until('expected focus on the trigger', () => select.trigger(t).evaluate((element) => element === document.activeElement), Boolean);
        }),
        check('selected', 'aria-selected marks the chosen option', async(t) => {
            await select.first(t);
            await t.press('ArrowDown', 'Enter');
            await t.hidden('listbox');
            await select.open(t);
            await t.until('expected only Banana to be selected', () => t.page.locator('[role="option"][aria-selected="true"]').allTextContents(), (values) => values.length === 1 && values[0].startsWith('Banana'));
        }),
        check('escape', 'Escape closes it, keeps the value and returns focus', async(t) => {
            await select.first(t);
            await t.press('ArrowDown', 'Escape');
            await t.hidden('listbox');
            await select.value(t, 'Pick a fruit');
            await t.until('expected focus on the trigger', () => select.trigger(t).evaluate((element) => element === document.activeElement), Boolean);
        })
    ]
};

const tabs = {
    start: async(t) => {
        await t.focus(t.trigger('button', 'Before'));
        await t.press('Tab');
        await t.isActive('Section One');
    },
    checks: [
        check('enter', 'Tab from outside goes to the selected tab', (t) => tabs.start(t)),
        check('arrows', 'Arrow Right and Left move between tabs', async(t) => {
            await tabs.start(t);
            await t.press('ArrowRight', 'ArrowRight');
            await t.isActive('Section Three');
            await t.press('ArrowLeft');
            await t.isActive('Section Two');
        }),
        check('wrap', 'Arrows wrap at both ends', async(t) => {
            await tabs.start(t);
            await t.press('ArrowLeft');
            await t.isActive('Section Five');
            await t.press('ArrowRight');
            await t.isActive('Section One');
        }),
        check('home-end', 'Home and End go to the first and last tab', async(t) => {
            await tabs.start(t);
            await t.press('End');
            await t.isActive('Section Five');
            await t.press('Home');
            await t.isActive('Section One');
        }, { required: false }),
        check('follow-focus', 'The focused tab is selected and its panel shown', async(t) => {
            await tabs.start(t);
            await t.press('ArrowRight');
            await t.attribute(t.page.getByRole('tab', { name: 'Section Two' }), 'aria-selected', (value) => value === 'true');
            await t.until('expected the second panel', () => t.page.getByText('Content of section two').isVisible(), Boolean);
        }, { required: false }),
        check('panel', 'The tab points to its panel, and the panel is named by the tab', async(t) => {
            await t.until('expected one panel named "Section One"', () => t.page.getByRole('tabpanel', { name: 'Section One' }).count(), (count) => count === 1);
            const linked = await t.page.evaluate(() => document.getElementById(document.querySelector('[role="tab"][aria-selected="true"]').getAttribute('aria-controls'))?.getAttribute('role') ?? null);
            t.expect(linked === 'tabpanel', 'aria-controls doesn\'t point to the panel');
        }),
        check('tab-to-panel', 'Tab goes from the tab to its panel', async(t) => {
            await tabs.start(t);
            await t.press('Tab');
            await t.focusInside('tabpanel');
        }, { note: 'The panel holds no control, so the APG says it should be focusable itself.' })
    ]
};

const tooltip = {
    visible: (t, shown) => t.until(`expected the tooltip to be ${shown ? 'shown' : 'hidden'}`, () => t.page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            if (!walker.currentNode.nodeValue.includes('Saves the file')) continue;
            const element = walker.currentNode.parentElement;
            const rect = element.getBoundingClientRect();
            // Wider than a visually hidden copy.
            if (rect.width > 2 && getComputedStyle(element).visibility !== 'hidden') return true;
        }
        return false;
    }), (value) => value === shown),
    // Keyboard focus, because libraries ignore focus that wasn't moved by the keyboard.
    show: async(t) => {
        await t.focus(t.trigger('button', 'Before'));
        await t.press('Tab');
        await tooltip.visible(t, true);
    },
    checks: [
        check('focus', 'Keyboard focus shows it', (t) => tooltip.show(t)),
        check('hover', 'Hover shows it', async(t) => {
            // Two moves: the first pointer event after a page load can count as "not a real hover".
            await t.page.mouse.move(600, 600);
            await t.trigger('button', 'Save').hover();
            await tooltip.visible(t, true);
        }),
        check('role', 'It has the role tooltip', async(t) => {
            await tooltip.show(t);
            await t.until('expected role="tooltip"', () => t.page.locator('[role="tooltip"]').count(), (count) => count > 0);
        }),
        check('described', 'The trigger is described by it', async(t) => {
            await tooltip.show(t);
            await t.until('expected aria-describedby to point to it', () => t.page.evaluate(() => {
                const ids = document.activeElement.getAttribute('aria-describedby')?.split(' ') ?? [];
                return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
            }), (text) => text.includes('Saves the file'));
        }),
        check('blur', 'It goes away when focus leaves', async(t) => {
            await tooltip.show(t);
            await t.press('Tab');
            await tooltip.visible(t, false);
        }),
        check('escape', 'Escape hides it and leaves focus alone', async(t) => {
            await tooltip.show(t);
            await t.press('Escape');
            await tooltip.visible(t, false);
            await t.isActive('Save');
        }),
        check('hoverable', 'The pointer can move onto it', async(t) => {
            await t.page.mouse.move(600, 600);
            const trigger = t.trigger('button', 'Save');
            await trigger.hover();
            await tooltip.visible(t, true);
            const box = await t.page.evaluate(() => {
                const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
                while (walker.nextNode()) {
                    const rect = walker.currentNode.nodeValue.includes('Saves the file') && walker.currentNode.parentElement.getBoundingClientRect();
                    if (rect && rect.width > 2) return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
                }
                return null;
            });
            await t.page.mouse.move(box.x, box.y, { steps: 15 });
            await t.page.waitForTimeout(500);
            await tooltip.visible(t, true);
        }, { required: false, note: 'WCAG 2.2, 1.4.13 Content on Hover or Focus.' })
    ]
};

const accordion = {
    header: (t, name) => t.page.getByRole('button', { name: `Section ${name}` }),
    expanded: (t, name, value) => t.attribute(accordion.header(t, name), 'aria-expanded', (state) => state === String(value), `expected Section ${name} to be ${value ? 'open' : 'closed'}`),
    checks: [
        check('heading', 'Each button sits in a heading', async(t) => {
            t.expect(await t.page.getByRole('heading', { name: 'Section One' }).getByRole('button').count() === 1, 'no button inside a heading');
        }),
        ...[['Enter', 'enter'], ['Space', 'space']].map(([key, id]) => check(id, `${key} opens and closes a section`, async(t) => {
            await t.focus(accordion.header(t, 'Two'));
            await t.press(key);
            await accordion.expanded(t, 'Two', true);
            await t.until('expected the content', () => t.page.getByText('Content of section two').isVisible(), Boolean);
            await t.press(key);
            await accordion.expanded(t, 'Two', false);
            await t.until('expected no content', () => t.page.getByText('Content of section two').isVisible(), (visible) => !visible);
        })),
        check('controls', 'The button points to its panel', async(t) => {
            await t.focus(accordion.header(t, 'Two'));
            await t.press('Enter');
            await t.until('expected aria-controls to point to the content', () => t.page.evaluate(() => document.getElementById(document.activeElement.getAttribute('aria-controls'))?.textContent ?? null), (text) => Boolean(text?.includes('Content of section two')));
        }),
        check('single', 'Opening one section closes the other', async(t) => {
            await t.focus(accordion.header(t, 'Two'));
            await t.press('Enter');
            await accordion.expanded(t, 'Two', true);
            await t.focus(accordion.header(t, 'Three'));
            await t.press('Enter');
            await accordion.expanded(t, 'Three', true);
            await accordion.expanded(t, 'Two', false);
        }, { required: false }),
        check('tab', 'Tab goes through every button', async(t) => {
            await t.focus(t.trigger('button', 'Before'));
            await t.press('Tab');
            await t.isActive('Section One');
            await t.press('Tab');
            await t.isActive('Section Two');
        }),
        check('arrows', 'Arrow Down and Up move between buttons', async(t) => {
            await t.focus(accordion.header(t, 'One'));
            await t.press('ArrowDown');
            await t.isActive('Section Two');
            await t.press('ArrowUp');
            await t.isActive('Section One');
        }, { required: false, note: 'An extra: the APG doesn\'t list these keys for accordions.' }),
        check('home-end', 'Home and End go to the first and last button', async(t) => {
            await t.focus(accordion.header(t, 'Two'));
            await t.press('End');
            await t.isActive('Section Five');
            await t.press('Home');
            await t.isActive('Section One');
        }, { required: false, note: 'An extra: the APG doesn\'t list these keys for accordions.' })
    ]
};

/** `show` brings the component into the state axe looks at. */
export const COMPONENT_CHECKS = {
    dialog: { show: dialog.open, checks: dialog.checks },
    menu: { show: menu.open, checks: menu.checks },
    select: { show: select.open, checks: select.checks },
    tabs: { show: tabs.start, checks: tabs.checks },
    tooltip: { show: tooltip.show, checks: tooltip.checks },
    accordion: {
        show: async(t) => {
            await t.focus(accordion.header(t, 'Two'));
            await t.press('Enter');
            await accordion.expanded(t, 'Two', true);
        },
        checks: accordion.checks
    }
};
