import { defineConfig, devices } from '@playwright/test';

/**
 * Drives every component in Chromium, Firefox and WebKit. See e2e/audit/README.md.
 *
 * - `npm run test:audit` (all browsers) or `npm run test:audit -- --project=chromium`
 * - `AUDIT_CHROMIUM=/path/to/chrome` uses a Chromium that Playwright didn't install.
 */
const port = Number(process.env.AUDIT_PORT ?? 8201);
const executablePath = process.env.AUDIT_CHROMIUM;

export default defineConfig({
    testDir: './e2e/audit',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['list'], ['github']] : 'list',
    timeout: 20_000,
    expect: { timeout: 3_000 },
    use: { baseURL: `http://127.0.0.1:${port}`, actionTimeout: 5_000, trace: 'on-first-retry' },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: executablePath ? { executablePath } : {} } },
        { name: 'firefox', use: devices['Desktop Firefox'] },
        { name: 'webkit', use: devices['Desktop Safari'] }
    ],
    webServer: {
        command: 'node e2e/audit/serve.mjs',
        env: { AUDIT_PORT: String(port) },
        url: `http://127.0.0.1:${port}/`,
        reuseExistingServer: !process.env.CI
    }
});
