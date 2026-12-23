import { defineConfig, devices } from '@playwright/test';

const PORT = '4173';
// Second build, served under the path GitHub Pages uses, to test the base path for real.
const PAGES_PORT = '4174';
const PAGES_BASE = '/BCNC-Inditex/';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chrome',
      testIgnore: '**/pages/**',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chrome-pages',
      testMatch: '**/pages/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PAGES_PORT}${PAGES_BASE}` },
    },
  ],
  // E2E runs against the production build: it is what gets deployed, and it catches
  // problems that only appear after minification.
  webServer: [
    {
      command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // Same two steps as `npm run build:pages`, into its own folder so it does not clash with
      // the build above, which the other server is serving at the same time.
      command:
        'npx vite build --outDir dist-pages && node scripts/add404.ts dist-pages && ' +
        `npx vite preview --bypass-lock --outDir dist-pages --port ${PAGES_PORT} --strictPort`,
      env: { VITE_BASE_PATH: PAGES_BASE },
      url: `http://localhost:${PAGES_PORT}${PAGES_BASE}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
