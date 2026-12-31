import { defineConfig } from '@playwright/test';

const origin = 'http://localhost:4180';

/** The home site, built, served with the live site's security headers. `pnpm e2e:site` builds first. */
export default defineConfig({
  testDir: 'e2e-site',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: origin, browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/serve-site.mjs',
    url: origin,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
