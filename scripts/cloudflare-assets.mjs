// Puts together what Cloudflare serves (wrangler.jsonc): the built app, with the home site beside it,
// and the files Cloudflare's static file server reads. Runs after the web and site builds.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cloudflareHeadersFile } from '../apps/api/src/security/headers.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'dist/cloudflare');

rmSync(out, { recursive: true, force: true });
cpSync(join(root, 'apps/web/dist'), out, { recursive: true });

// Docker images leave the home site out: your own server runs the app only.
if (existsSync(join(root, 'apps/site/package.json'))) {
  const site = join(root, 'apps/site/dist');
  for (const entry of readdirSync(site, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const from = join(entry.parentPath, entry.name);
    const path = relative(site, from);
    // Its pages go under /_site/ (the Worker shows them at their own paths, D-083): the app has an
    // index.html too.
    const to = join(out, path.endsWith('.html') ? join('_site', path) : path);
    if (existsSync(to) && !readFileSync(to).equals(readFileSync(from))) {
      throw new Error(`The app and the home site both have a different "${path}".`);
    }
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  }
}

writeFileSync(join(out, '_headers'), cloudflareHeadersFile());
// Source maps are not published.
writeFileSync(join(out, '.assetsignore'), '*.map\n');
