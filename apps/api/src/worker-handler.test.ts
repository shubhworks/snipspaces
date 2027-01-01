import { describe, expect, it } from 'vitest';
import { createWorkerHandler, type WorkerEnv } from './worker-handler.ts';

const OLD = 'https://snipspaces.someone.workers.dev';
const NEW = 'https://snipspaces.example';

function env(overrides: Record<string, unknown> = {}): WorkerEnv {
  return {
    ASSETS: {
      fetch: () => Promise.resolve(new Response('<!doctype html>', { status: 200 })),
    },
    NODE_ENV: 'production',
    APP_URL: NEW,
    ...overrides,
  };
}
const get = (url: string, e = env(), init?: RequestInit) =>
  createWorkerHandler().fetch(new Request(url, init), e);

describe('the old workers.dev address', () => {
  it.each(['/', '/privacy', '/contact?topic=bug'])('sends %s to the real address', async (path) => {
    const response = await get(OLD + path);
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe(NEW + path);
    // Browsers must not remember it: the app may have to move back.
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });

  it('cannot be turned into a redirect to another site', async () => {
    const response = await get(`${OLD}//evil.example/x`);
    expect(new URL(response.headers.get('Location') ?? '').origin).toBe(NEW);
  });

  it('does not redirect API calls: a page still open there gets a readable answer', async () => {
    const response = await get(`${OLD}/api/auth/session`);
    expect(response.headers.get('Location')).toBeNull();
  });
});

/** An asset store that says which file it was asked for. */
const files = {
  fetch: (request: Request) => Promise.resolve(new Response(new URL(request.url).pathname)),
};
const served = async (url: string, vars: Record<string, unknown>, init?: RequestInit) => {
  const response = await get(url, env({ ASSETS: files, ...vars }), init);
  return {
    status: response.status,
    file: await response.text(),
    location: response.headers.get('Location'),
    robots: response.headers.get('X-Robots-Tag'),
  };
};

describe('the home site and the app at one address (before the switch)', () => {
  it('opens the app at the front page, and does not hide it from search', async () => {
    expect(await served(`${NEW}/`, {})).toMatchObject({ file: '/', robots: null });
  });

  it.each(['/security', '/privacy', '/terms', '/cookies', '/licenses', '/contact'])(
    'shows %s from the home site',
    async (path) => {
      expect(await served(NEW + path, {})).toMatchObject({ status: 200, file: `/_site${path}` });
    },
  );
});

describe('the home site and the app at two addresses', () => {
  const APP = 'https://app.snipspaces.example';
  const both = { APP_URL: APP, SITE_URL: NEW };

  it('shows the home page on the site and the workspace on the app address', async () => {
    expect(await served(`${NEW}/`, both)).toMatchObject({ file: '/_site/', robots: null });
    expect(await served(`${APP}/`, both)).toMatchObject({ file: '/', robots: 'noindex' });
  });

  it('shows the pages on the site, with or without a closing slash', async () => {
    expect((await served(`${NEW}/privacy`, both)).file).toBe('/_site/privacy');
    expect((await served(`${NEW}/privacy/`, both)).file).toBe('/_site/privacy');
  });

  it('sends the app address on to the site for those pages', async () => {
    const answer = await served(`${APP}/contact?from=app`, both);
    expect(answer).toMatchObject({ status: 301, location: `${NEW}/contact?from=app` });
  });

  it('answers an unknown address on the site with its own "not found" page', async () => {
    expect(await served(`${NEW}/nothing`, both)).toMatchObject({
      status: 404,
      file: '/_site/404',
    });
  });

  it('keeps giving the app its own addresses', async () => {
    expect((await served(`${APP}/anything`, both)).file).toBe('/');
    expect((await served(`${APP}/missing.js`, both)).status).toBe(404);
  });

  it('sends the old workers.dev address to the app', async () => {
    expect((await served(`${OLD}/`, both)).location).toBe(`${APP}/`);
  });

  it('ignores a SITE_URL that is the same address', async () => {
    expect((await served(`${NEW}/`, { SITE_URL: NEW })).file).toBe('/');
  });
});

describe('pages that are not redirected', () => {
  it('serves the real address', async () => {
    const response = await get(`${NEW}/`);
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-cache');
  });

  it('serves workers.dev while that is the real address', async () => {
    expect((await get(`${OLD}/`, env({ APP_URL: OLD }))).status).toBe(200);
  });

  it('serves the local test server', async () => {
    const local = env({ NODE_ENV: 'test', APP_URL: 'http://localhost:4183' });
    expect((await get('http://localhost:4183/', local)).status).toBe(200);
  });
});
