// The home site (snipspaces.dev): plain static pages. The workspace itself is apps/web.
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://snipspaces.dev',
  devToolbar: { enabled: false },
  // The same strict Content Security Policy as the app: no inline scripts, so never inline assets.
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
