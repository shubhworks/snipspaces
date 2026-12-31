// Serves the built home site with the security headers the live site uses, for the browser tests.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { securityHeaderList } from '../apps/api/src/security/headers.ts';

const dist = fileURLToPath(new URL('../apps/site/dist', import.meta.url));
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};
const port = Number(process.env.PORT ?? 4180);

createServer((request, response) => {
  // normalize() on an absolute path cannot climb above "/".
  const path = normalize(new URL(request.url ?? '/', 'http://localhost').pathname);
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const found = existsSync(file);
  if (!found) file = join(dist, '404.html');
  for (const [name, value] of securityHeaderList({ isProduction: false })) {
    response.setHeader(name, value);
  }
  response.writeHead(found ? 200 : 404, {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
  });
  response.end(readFileSync(file));
}).listen(port, () => console.log(`site on http://localhost:${port}`));
