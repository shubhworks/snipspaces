import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Uncaught errors, console errors and CSP violations: none are allowed. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  return problems;
}

/** Scrolls down a screen at a time, so everything that waits to be seen has been. */
async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((done) => setTimeout(done, 60));
    }
  });
}

for (const [label, width, height] of [
  ['small phone', 320, 640],
  ['phone', 390, 844],
  ['tablet', 768, 1024],
  ['laptop', 1024, 768],
  ['desktop', 1440, 900],
] as const) {
  test(`fits a ${label} with no errors and no sideways scrolling`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await scrollThrough(page);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra).toBe(0);
    // Nothing is cut off at the side either (the page clips what would scroll).
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll('main h1, main h2, main h3, main p, main .card, footer a')]
        .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .map((el) => el.textContent.trim().slice(0, 40)),
    );
    expect(cut).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test('has no accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ') ?? ''}`)).toEqual(
    [],
  );
});

test('tells search engines what the page is', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/GitHub Gist Manager/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('GitHub Gists');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://snipspaces.dev/',
  );
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect(description?.length).toBeGreaterThan(80);
  expect(description?.length).toBeLessThanOrEqual(160);
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '',
  ) as { '@graph': { '@type': string }[] };
  expect(data['@graph'].map((item) => item['@type'])).toContain('SoftwareApplication');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    '<loc>https://snipspaces.dev/</loc>',
  );
  expect((await request.get('/nothing-here')).status()).toBe(404);
});

test('introduces the developer, with photo and links', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#developer');
  await section.scrollIntoViewIfNeeded();
  for (const [name, href] of [
    [/^Website/, 'https://shubhashish.me'],
    [/^GitHub/, 'https://github.com/Shubhashish-Chakraborty'],
    [/^LinkedIn/, 'https://www.linkedin.com/in/Shubhashish-Chakraborty'],
    [/^X/, 'https://x.com/__Shubhashish__'],
    [/^YouTube/, 'https://youtube.com/@shubhdevs'],
  ] as const) {
    await expect(section.getByRole('link', { name })).toHaveAttribute('href', href);
    await expect(section.getByRole('link', { name }).locator('svg')).toHaveCount(1);
  }
  const photo = section.getByRole('img', { name: /Shubhashish Chakraborty/ });
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test('shows every developer handle in full', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const cut = await page
      .locator('#developer .truncate')
      .evaluateAll((els) =>
        els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.textContent),
      );
    expect(cut, `${width}px`).toEqual([]);
  }
});

test('the workspace picture and its search respond', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('group', { name: /preview of SnipSpaces/ });
  await editor.getByRole('button', { name: 'backup.sh' }).first().click();
  await expect(editor.getByText('pg_dump')).toBeVisible();
  await page.getByRole('textbox', { name: 'Search' }).fill('useEffect');
  await expect(page.locator('[data-results]')).toContainText('useDebounce.ts');
});

test('scrolling files the loose gists into folders', async ({ page }) => {
  await page.goto('/');
  const story = page.locator('#folders');
  const progress = () => story.evaluate((el) => Number(el.style.getPropertyValue('--p')));
  const scrollTo = (share: number) =>
    story.evaluate((el: HTMLElement, at) => {
      const top = el.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: top + (el.offsetHeight - innerHeight) * at, behavior: 'instant' });
    }, share);
  await scrollTo(0);
  await expect.poll(progress).toBeLessThan(0.05);
  await scrollTo(1);
  await expect.poll(progress).toBeGreaterThan(0.95);
  await expect(story).toHaveAttribute('data-step', '3');
});

test('with less motion, everything is there without scrolling effects', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const element of await page.locator('[data-reveal]').all()) {
    await expect(element).toHaveCSS('opacity', '1');
  }
});
