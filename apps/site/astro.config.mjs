// The home site (snipspaces.dev): plain static pages. The workspace itself is apps/web.
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// One place says where the app is: the Worker's configuration (docs/DEPLOY.md).
const file = new URL('../../wrangler.jsonc', import.meta.url);
const wrangler = ts.parseConfigFileTextToJson('wrangler.jsonc', readFileSync(file, 'utf8')).config;

export default defineConfig({
  site: 'https://snipspaces.dev',
  devToolbar: { enabled: false },
  // Addresses without ".html" or a closing slash, as the app had them: /privacy.
  trailingSlash: 'never',
  // The same strict Content Security Policy as the app: no inline scripts, so never inline assets.
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: {
    define: { __APP_URL__: JSON.stringify(wrangler.vars.APP_URL) },
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
