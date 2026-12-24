import { expect, test } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { mockItunes, PODCAST } from './fixtures';

test('the whole journey works without reloading the document and with a clean console', async ({
  page,
}) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page, { episodes: 45 });
  await page.goto('/');
  // A value kept on `window` survives client-side navigation but not a document reload.
  await page.evaluate(() => {
    Object.assign(window, { journeyMarker: 'alive' });
  });

  // List: the filter is immediate and the badge counts the matches.
  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();
  await expect(page.getByText('100 results')).toBeVisible();
  await page.getByRole('textbox', { name: 'Filter podcasts' }).fill('switched');
  await expect(page.getByText('1 results')).toBeVisible();

  // Podcast: the episodes come paginated and the page lives in the URL.
  await page.getByRole('link', { name: PODCAST.title }).click();
  await expect(page).toHaveURL(`/podcast/${PODCAST.id}`);
  await expect(page.getByRole('heading', { level: 2, name: 'Episodes: 567' })).toBeVisible();
  await page.getByRole('link', { name: 'Next page' }).click();
  await expect(page).toHaveURL(`/podcast/${PODCAST.id}?page=2`);

  // Episode: the player is there and the sidebar leads back to the podcast.
  await page.getByRole('link', { name: 'Episode 21', exact: true }).click();
  await expect(page).toHaveURL(`/podcast/${PODCAST.id}/episode/9000020`);
  await expect(page.getByRole('heading', { level: 1, name: 'Episode 21' })).toBeVisible();
  await expect(page.locator('audio')).toHaveAttribute('controls', '');
  await page.getByRole('complementary').getByRole('link').first().click();
  await expect(page).toHaveURL(`/podcast/${PODCAST.id}`);

  // The browser history works, and the header leads back to the list.
  await page.goBack();
  await expect(page).toHaveURL(`/podcast/${PODCAST.id}/episode/9000020`);
  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();

  expect(await page.evaluate((): unknown => Reflect.get(window, 'journeyMarker'))).toBe('alive');
  expect(problems).toEqual([]);
});
