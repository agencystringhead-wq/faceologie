import { defineConfig, devices } from '@playwright/test';

/**
 * QA suite against the production build served by Wrangler (Cloudflare Pages emulation: _redirects, 404.html,
 * trailing slashes behave as in production). Run: npm run build && npm run test:e2e
 * External services (JotForm, Google Maps, GTM) are stubbed so the suite never calls them.
 */
const PORT = 8788;
/** Set BASE_URL (e.g. https://faceologie.com) to run the suite against a deployed site instead of the local build. */
const BASE_URL = process.env.BASE_URL;
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'docs/qa/playwright-report' }],
    ['json', { outputFile: 'docs/qa/results.json' }],
  ],
  use: {
    baseURL: BASE_URL ?? `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  ...(BASE_URL
    ? {}
    : {
        webServer: {
          command: `npx wrangler pages dev dist --port ${PORT} --ip 127.0.0.1`,
          url: `http://127.0.0.1:${PORT}/`,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      }),
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
    { name: 'ios-safari', use: { ...devices['iPhone 15'] } },
    { name: 'android-chrome', use: { ...devices['Pixel 7'] } },
  ],
});
