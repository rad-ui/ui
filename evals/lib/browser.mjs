import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium, expect } from '@playwright/test';

const require = createRequire(import.meta.url);
const { AxeBuilder } = require('@axe-core/playwright');
const ORIGIN = 'http://eval.localhost';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** What the library itself does in 1.3.0, whoever writes the code around it. */
const LIBRARY_ISSUES = [
    // Behind an open modal the page is aria-hidden; focus guards, not `inert`, keep Tab out of it.
    { rule: 'aria-hidden-focus', html: /data-floating-ui-inert/ },
    // Combobox.Content and Select.Content set aria-activedescendant on a wrapper without a role.
    { rule: 'aria-allowed-attr', html: /data-floating-ui-focusable[^>]*aria-activedescendant/ }
];

/** A preinstalled Chromium (CHROMIUM_PATH), or the one Playwright installed. */
export const launch = () => chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/**
 * Opens the page and collects everything that went wrong in it. Nothing leaves
 * the machine: only the page itself and `data:` URLs load. With `url` it opens
 * a page an app serves instead.
 */
export const openPage = async (browser, html, { viewport = { width: 1024, height: 768 }, url: served, ...options } = {}) => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...options });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(`Uncaught ${error.message}`));
    page.on('console', (message) => {
        const text = message.text();
        // Images and links to the outside are blocked on purpose.
        if (message.type() === 'error' && !text.startsWith('Failed to load resource')) errors.push(text.slice(0, 600));
        // The library only warns about misuse.
        if (message.type() === 'warning' && !/Download the React DevTools/.test(text)) errors.push(text.slice(0, 600));
    });
    if (served) {
        await page.goto(served);
        page.setDefaultTimeout(4000);
        return { context, page, errors };
    }
    await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url === `${ORIGIN}/`) return route.fulfill({ contentType: 'text/html', body: html });
        return url.startsWith('data:') ? route.continue() : route.abort();
    });
    await page.goto(`${ORIGIN}/`);
    page.setDefaultTimeout(4000);
    return { context, page, errors };
};

/** WCAG A and AA violations in the page's current state, as readable lines. */
export const audit = async (page) => {
    const { violations: found } = await new AxeBuilder({ page })
        .withTags(WCAG)
        // Focusable on purpose: the library's focus guards send focus on when Tab reaches them.
        .exclude('[data-floating-ui-focus-guard]')
        .analyze();
    const violations = found
        .map((violation) => ({ ...violation, nodes: violation.nodes.filter((node) => !LIBRARY_ISSUES.some(({ rule, html }) => rule === violation.id && html.test(node.html))) }))
        .filter((violation) => violation.nodes.length);
    return violations.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(' ')).slice(0, 3).join(', ')})`);
};

export const expectWithin = expect.configure({ timeout: 4000 });

export const usePreinstalledChromium = () => {
    const root = process.env.PLAYWRIGHT_BROWSERS_PATH;
    if (process.env.CHROMIUM_PATH || !root || !fs.existsSync(root)) return;
    // Playwright only finds the exact build it was released with; a preinstalled one may be newer.
    const builds = fs.readdirSync(root).filter((name) => /^chromium-\d+$/.test(name)).sort();
    for (const build of builds.reverse()) {
        for (const folder of fs.readdirSync(path.join(root, build))) {
            const binary = path.join(root, build, folder, 'chrome');
            if (fs.existsSync(binary)) {
                process.env.CHROMIUM_PATH = binary;
                return;
            }
        }
    }
};
