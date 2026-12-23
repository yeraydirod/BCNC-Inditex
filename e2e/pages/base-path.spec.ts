import { expect, test } from '@playwright/test';
import { collectConsoleProblems } from '../console';
import { FIRST_EPISODE, mockItunes, PODCAST } from '../fixtures';

// These run against the build served under `/BCNC-Inditex/`, like GitHub Pages does.
// Paths are relative (no leading slash) so they resolve under that base.
const BASE = '/BCNC-Inditex/';

test('the home view loads under the base path with every asset and link prefixed', async ({
  page,
}) => {
  const problems = collectConsoleProblems(page);
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.url().startsWith('http://localhost') && response.status() >= 400) {
      failed.push(`${String(response.status())} ${response.url()}`);
    }
  });
  await mockItunes(page);

  await page.goto('');

  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', BASE);
  await expect(page.getByRole('link', { name: PODCAST.title })).toHaveAttribute(
    'href',
    `${BASE}podcast/${PODCAST.id}`,
  );
  const assets = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLScriptElement>('script[src]'),
      ...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
    ].map((element) => new URL('src' in element ? element.src : element.href).pathname),
  );
  expect(assets.length).toBeGreaterThan(0);
  expect(assets.every((path) => path.startsWith(`${BASE}assets/`))).toBe(true);
  expect(failed).toEqual([]);
  expect(problems).toEqual([]);
});

test('navigating between views stays on the base path, without reloads or hashes', async ({
  page,
}) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);
  await page.goto('');
  await page.evaluate(() => {
    Object.assign(window, { navigationMarker: 'alive' });
  });

  await page.getByRole('link', { name: PODCAST.title }).click();
  await expect(page).toHaveURL(`${BASE}podcast/${PODCAST.id}`);
  await page.getByRole('link', { name: FIRST_EPISODE.title }).click();
  await expect(page).toHaveURL(`${BASE}podcast/${PODCAST.id}/episode/${FIRST_EPISODE.id}`);
  await page.getByRole('complementary').getByRole('link').click();
  await expect(page).toHaveURL(`${BASE}podcast/${PODCAST.id}`);
  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page).toHaveURL(BASE);

  expect(await page.evaluate((): unknown => Reflect.get(window, 'navigationMarker'))).toBe('alive');
  expect(page.url()).not.toContain('#');
  expect(problems).toEqual([]);
});

test.describe('direct links, as when the page is reloaded or shared', () => {
  test('a podcast opens on its own view', async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await mockItunes(page);

    await page.goto(`podcast/${PODCAST.id}`);

    await expect(page.getByRole('heading', { level: 2, name: /Episodes:/ })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('an episode opens on its own view', async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await mockItunes(page);

    await page.goto(`podcast/${PODCAST.id}/episode/${FIRST_EPISODE.id}`);

    await expect(page.getByRole('heading', { level: 1, name: FIRST_EPISODE.title })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('an unknown URL under the base path shows "Not found"', async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await mockItunes(page);

    await page.goto('nada-por-aqui');

    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    expect(problems).toEqual([]);
  });
});

test('404.html is a copy of index.html, so GitHub Pages boots the app on any URL', async ({
  request,
}) => {
  const index = await request.get('');
  const notFound = await request.get('404.html');

  expect(notFound.ok()).toBe(true);
  expect(await notFound.text()).toBe(await index.text());
});
