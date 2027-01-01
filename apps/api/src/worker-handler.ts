/**
 * The app and the home site on Cloudflare Workers. Cloudflare serves built files before this code
 * runs (wrangler.jsonc): only the paths listed in run_worker_first, and addresses with no matching
 * file, arrive here.
 *
 * One Worker answers both addresses (D-083). The home site's pages are kept under /_site/ and shown
 * at their own paths. While SITE_URL is not set, the app and those pages share APP_URL.
 */
import { createApp, type AppDependencies } from './app.ts';
import { ConfigError, loadConfig, type AppConfig } from './env.ts';
import { createLogger } from './logger.ts';
import { setSecurityHeaders } from './security/headers.ts';
import { realUpstream } from './upstream.ts';

/** Workers have no stdout: the console is where their log lines go. */
// eslint-disable-next-line no-console
const printLine = (line: string) => console.log(line);

export interface WorkerEnv {
  /** The built web app. */
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  [name: string]: unknown;
}

type App = Awaited<ReturnType<typeof createApp>>;
type GitHubConnection = Pick<AppDependencies, 'upstream' | 'mock'>;

const isApi = (path: string) => /^\/(api(\/|$)|healthz$)/.test(path);

/** The variables and secrets set for the Worker (bindings such as ASSETS are not text). */
function textVariables(env: WorkerEnv): Record<string, string> {
  return Object.fromEntries(
    Object.entries(env).filter((e): e is [string, string] => typeof e[1] === 'string'),
  );
}

/** A missing secret: say so instead of failing without a word. */
function notSetUp(): Response {
  const response = Response.json(
    { error: 'internal_error', message: 'The server is not set up yet (docs/DEPLOY.md).' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } },
  );
  setSecurityHeaders(response.headers, { isProduction: true });
  return response;
}

/**
 * The free workers.dev address still answers after the app moved to its own domain: send its pages
 * on (D-077). Never cached by browsers, so the app could move back.
 */
function movedTo(url: URL, env: WorkerEnv): string | null {
  if (!url.hostname.endsWith('.workers.dev')) return null;
  if (typeof env.APP_URL !== 'string' || !URL.canParse(env.APP_URL)) return null;
  const { origin } = new URL(env.APP_URL);
  return origin === url.origin ? null : `${origin}${url.pathname}${url.search}`;
}

/** The pages that belong to the home site (apps/site). */
const SITE_PAGES = new Set([
  '/security',
  '/privacy',
  '/terms',
  '/cookies',
  '/licenses',
  '/contact',
]);

/** The two addresses, once the home site has one of its own. */
function separate(env: WorkerEnv): { app: URL; site: URL } | null {
  const { APP_URL: app, SITE_URL: site } = env;
  if (typeof app !== 'string' || !URL.canParse(app)) return null;
  if (typeof site !== 'string' || !URL.canParse(site)) return null;
  const both = { app: new URL(app), site: new URL(site) };
  return both.app.host === both.site.host ? null : both;
}

function redirect(location: string): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  setSecurityHeaders(headers, { isProduction: true });
  return new Response(null, { status: 301, headers });
}

const isProduction = (env: WorkerEnv) => env.NODE_ENV === 'production';

/** A page's response: checked again on every visit, with the security headers. */
function asPage(found: Response, env: WorkerEnv, status?: number): Response {
  // A copy, so its headers can be changed.
  const response = new Response(
    found.body,
    status === undefined ? found : { status, headers: found.headers },
  );
  response.headers.set('Cache-Control', 'no-cache');
  setSecurityHeaders(response.headers, { isProduction: isProduction(env) });
  return response;
}

async function page(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/(.)\/$/, '$1'); // "/privacy/" is "/privacy"
  const read = request.method === 'GET' || request.method === 'HEAD';
  const both = separate(env);
  const onSite = both !== null && url.host === both.site.host;
  const file = (name: string) => env.ASSETS.fetch(new Request(new URL(name, url), request));

  if (read && SITE_PAGES.has(path)) {
    if (both !== null && !onSite) return redirect(`${both.site.origin}${path}${url.search}`);
    return asPage(await file(`/_site${path}`), env);
  }
  if (onSite) {
    if (read && path === '/') return asPage(await file('/_site/'), env);
    // Asked for without the visitor's headers: a "not modified" answer would not be a 404 page.
    return asPage(await env.ASSETS.fetch(new Request(new URL('/_site/404', url))), env, 404);
  }
  // The app: its own addresses get index.html, missing files a 404.
  const isAppPage = read && !/\.[a-z0-9]+$/i.test(url.pathname);
  const response = asPage(
    isAppPage ? await file('/') : new Response('Not found.', { status: 404 }),
    env,
  );
  // Search engines should list the home site, not the app beside it.
  if (both !== null) response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

export function createWorkerHandler(
  connect: (config: AppConfig) => Promise<GitHubConnection> = () =>
    Promise.resolve({ upstream: realUpstream }),
) {
  // Kept for the life of this copy of the server. The finished app, not the promise of it: a
  // Worker may not wait on work that another request started.
  let app: App | undefined;

  async function buildApp(env: WorkerEnv): Promise<App> {
    const config = loadConfig(textVariables(env));
    const logger = createLogger(config.logLevel, {
      write: (line) => {
        printLine(line.trimEnd());
      },
    });
    return createApp({
      config,
      logger,
      ...(await connect(config)),
      getClientIp: (c) => c.req.header('cf-connecting-ip'),
    });
  }

  return {
    async fetch(request: Request, env: WorkerEnv): Promise<Response> {
      const url = new URL(request.url);
      if (!isApi(url.pathname)) {
        const moved = movedTo(url, env);
        return moved === null ? page(request, env) : redirect(moved);
      }
      try {
        app ??= await buildApp(env);
      } catch (error) {
        if (!(error instanceof ConfigError)) throw error;
        printLine(error.message); // names of missing settings, never their values
        return notSetUp();
      }
      return app.fetch(request);
    },
  };
}
