import { expect, test } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { FIRST_PODCAST, mockItunes } from './fixtures';

test('navigating between views never reloads the document', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);
  await page.goto('/');
  // A value kept on `window` survives client-side navigation but not a document reload.
  await page.evaluate(() => {
    Object.assign(window, { navigationMarker: 'alive' });
  });

  await page.getByRole('link', { name: FIRST_PODCAST.title }).click();
  await expect(page).toHaveURL(`/podcast/${FIRST_PODCAST.id}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Podcast detail' })).toBeVisible();

  await page.getByRole('link', { name: /sample episode/i }).click();
  await expect(page).toHaveURL(`/podcast/${FIRST_PODCAST.id}/episode/1`);
  await expect(page.getByRole('heading', { level: 1, name: 'Episode detail' })).toBeVisible();

  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();

  expect(await page.evaluate((): unknown => Reflect.get(window, 'navigationMarker'))).toBe('alive');
  expect(page.url()).not.toContain('#');
  expect(problems).toEqual([]);
});

test('a deep link opens directly on its view', async ({ page }) => {
  const problems = collectConsoleProblems(page);

  await page.goto('/podcast/123/episode/456');

  await expect(page.getByRole('heading', { level: 1, name: 'Episode detail' })).toBeVisible();
  await expect(page.getByText('Podcast ID: 123')).toBeVisible();
  await expect(page.getByText('Episode ID: 456')).toBeVisible();
  expect(problems).toEqual([]);
});

test('an unknown URL shows "Not found" and GO HOME returns to the home view', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto('/nada-por-aqui');

  await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
  await page.getByRole('link', { name: 'GO HOME' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();
  expect(problems).toEqual([]);
});
