/**
 * The home site and the switch to two addresses, on the Cloudflare Workers runtime (`wrangler dev`)
 * with the mock GitHub: localhost stands for snipspaces.dev, app.localhost for app.snipspaces.dev.
 * `pnpm e2e:site` builds first.
 */
import { defineConfig } from '@playwright/test';

const PORT = 4180;
export const SITE = `http://localhost:${PORT}`;
export const APP = `http://app.localhost:${PORT}`;

// Test-only values, never used outside the mock. They override the ones in wrangler.jsonc.
const vars = {
  NODE_ENV: 'test',
  APP_URL: APP,
  SITE_URL: SITE,
  MOCK_GITHUB: 'true',
  SESSION_SECRET: 'AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyA=',
  LOG_LEVEL: 'warn',
};
const flags = Object.entries(vars)
  .map(([name, value]) => `--var ${name}:${value}`)
  .join(' ');

export default defineConfig({
  testDir: 'e2e-site',
  // One server with one shared mock: run serially.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: SITE, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: `pnpm exec wrangler dev apps/api/src/worker-mock.ts --port ${PORT} --ip 127.0.0.1 ${flags}`,
    url: `${SITE}/healthz`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      // The developer's .env must not leak into the tests.
      CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
      WRANGLER_SEND_METRICS: 'false',
      WRANGLER_HIDE_BANNER: 'true',
    },
  },
});
