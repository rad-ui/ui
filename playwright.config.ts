import { defineConfig } from '@playwright/test';

/** Browser tests on pages bundled with esbuild. `e2e/storybook` and `e2e/audit` have their own configs. */
export default defineConfig({
    testDir: './e2e',
    testIgnore: ['storybook/**', 'audit/**'],
    use: {
        // Set where Playwright's own browsers can't be downloaded.
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined }
    }
});
