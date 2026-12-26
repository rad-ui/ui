import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './e2e/ssr', testMatch: 'dates.spec.ts', workers: 1, reporter: 'line', outputDir: '/tmp/pw-out', timeout: 60000, expect: { timeout: 8000 },
    use: { launchOptions: { executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' } } });
