/** The pages that are mostly words, the Contact page, and what the two addresses answer. */
import { expect, test, type Page } from '@playwright/test';
import { APP, SITE } from '../playwright.site.config';
import { expectNoA11yViolations, watch } from './watch';

const PAGES = [
  ['/security', 'Security'],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
  ['/cookies', 'Cookies'],
  ['/licenses', 'Licenses'],
  ['/contact', 'Talk to the developer'],
] as const;

const sidewaysScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [path, title] of PAGES) {
  test(`${path} is readable, fits small and wide screens, and passes axe`, async ({
    page,
    request,
  }) => {
    const problems = watch(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      expect(await sidewaysScroll(page), `${width}px`).toBe(0);
      await expectNoA11yViolations(page);
    }
    // Linux fonts are wider than a Mac's, so a page can fit here and not there. Verdana is as wide.
    await page.setViewportSize({ width: 320, height: 900 });
    await page.evaluate(() => {
      for (const element of document.querySelectorAll<HTMLElement>('main, main :not(code, pre)')) {
        element.style.fontFamily = 'Verdana, sans-serif';
      }
    });
    expect(await sidewaysScroll(page), '320px, wide font').toBe(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://snipspaces.dev${path}`,
    );
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length).toBeLessThanOrEqual(160);
    expect(await (await request.get('/sitemap.xml')).text()).toContain(
      `<loc>https://snipspaces.dev${path}</loc>`,
    );
    expect(problems).toEqual([]);
  });
}

const words = async (page: Page, path: string) => {
  await page.goto(path);
  return (await page.locator('main').innerText()).replace(/\s+/g, ' ');
};

test('the Security page says what the permission allows, and claims no more', async ({ page }) => {
  const text = await words(page, '/security');
  expect(text).toContain('including secret ones');
  expect(text).toContain('does handle your token and your gists');
  expect(text).toContain('does not store or log them');
  expect(text).not.toMatch(/never (see|sees) (your )?(token|gists)/i);
  const href = (name: RegExp) => page.getByRole('link', { name }).getAttribute('href');
  expect(await href(/authorized apps/)).toBe('https://github.com/settings/applications');
  expect(await href(/report it privately/i)).toBe(
    'https://github.com/shubhworks/snipspaces/security/advisories/new',
  );
});

test('the Privacy page does not claim that revoking withdraws the permission', async ({ page }) => {
  const text = await words(page, '/privacy');
  expect(text).not.toContain('withdraws');
  expect(text).toContain('cancels this browser’s sign-in token');
  await expect(page.getByRole('link', { name: 'Security page' })).toHaveAttribute(
    'href',
    '/security',
  );
});

test('the Licenses page carries the licence texts of what is shipped', async ({ page }) => {
  await page.goto('/licenses');
  const react = page.locator('details', { hasText: /^\s*react \d/ });
  await react.locator('summary').click();
  await expect(react.locator('pre')).toContainText('Permission is hereby granted');
  expect(await page.locator('details').count()).toBeGreaterThan(100);
  await expect(page.getByRole('link', { name: 'Bootstrap Icons' })).toBeVisible();
});

test('security.txt says where to report a problem', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const body = await response.text();
  expect(body).toMatch(/^Contact: /m);
  expect(body).toMatch(/^Expires: \d{4}-\d{2}-\d{2}T/m);
});

/** Tells the fake mail service what to do, and reads what it was given. Only the app address may. */
async function mail(page: Page, data?: { emailFails: boolean }) {
  const app = await page.context().newPage();
  await app.goto(APP);
  const answer = await app.evaluate(async (body) => {
    const response = await fetch('/api/mock-github/__control', {
      method: body ? 'POST' : 'GET',
      headers: { 'x-snipspaces-csrf': '1' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return (await response.json()) as { emails?: { reply_to: string; subject: string }[] };
  }, data);
  await app.close();
  return answer;
}

test('a visitor writes from the site’s contact page; a failure loses nothing', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Copy address' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute(
    'href',
    'mailto:business.imshubh@gmail.com?subject=Hello%20from%20SnipSpaces',
  );
  await expect(page.getByRole('textbox')).toHaveCount(0); // the form waits for a topic

  await page.getByRole('button', { name: /Report a bug/ }).click();
  await expect(page.getByRole('textbox', { name: 'Your name' })).toBeFocused();
  // Real key presses, Tab between the boxes: the hidden trap is never reached.
  await page.keyboard.type('Asha');
  await page.keyboard.press('Tab');
  await page.keyboard.type('asha@example.test');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Saving');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Saving a large file did nothing.');
  await page.getByRole('button', { name: /Privacy or abuse/ }).click(); // the draft stays
  await page.getByRole('button', { name: /Report a bug/ }).click();
  await expect(page.getByRole('textbox', { name: 'Subject' })).toHaveValue('Saving');
  await expectNoA11yViolations(page);

  await mail(page, { emailFails: true });
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert')).toContainText('could not be sent');
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue(
    'Saving a large file did nothing.',
  );
  await expect(page.getByRole('link', { name: 'Open in my email app' })).toHaveAttribute(
    'href',
    'mailto:business.imshubh@gmail.com?subject=SnipSpaces%3A%20Bug%20report%3A%20Saving&body=Saving%20a%20large%20file%20did%20nothing.',
  );
  await expectNoA11yViolations(page);

  await mail(page, { emailFails: false });
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Message sent. Thank you!')).toBeVisible();
  await expectNoA11yViolations(page);
  expect((await mail(page)).emails).toMatchObject([
    { reply_to: 'asha@example.test', subject: '[SnipSpaces: Bug report] Saving' },
  ]);
});

test('the app has its own address: sign-in works there, and search engines leave it', async ({
  page,
}) => {
  const problems = watch(page);
  const front = await page.goto(APP);
  expect(front?.headers()['x-robots-tag']).toBe('noindex');
  await page.getByRole('link', { name: 'Continue with GitHub' }).click();
  await expect(page.getByRole('heading', { name: 'Mock GitHub' })).toBeVisible();
  await page.getByRole('link', { name: 'Authorize' }).click();
  await expect(page.getByRole('tab', { name: 'Explorer' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the app address sends its old pages on to the site', async ({ page }) => {
  const response = await page.goto(`${APP}/contact`);
  expect(page.url()).toBe(`${SITE}/contact`);
  expect((await response?.request().redirectedFrom()?.response())?.status()).toBe(301);
});
