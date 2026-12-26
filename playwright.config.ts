import { defineConfig } from '@playwright/test';

/** Browser tests on pages bundled with esbuild. `e2e/storybook` has its own config. */
export default defineConfig({
    testDir: './e2e',
    testIgnore: 'storybook/**',
    use: {
        // Set where Playwright's own browsers can't be downloaded.
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined }
    }
});
