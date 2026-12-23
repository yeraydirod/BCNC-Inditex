import { expect, test, type Page } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { FIRST_EPISODE, mockItunes, PODCAST } from './fixtures';

const DETAIL = `/podcast/${PODCAST.id}`;
const episodeLink = (page: Page, n: number) =>
  page.getByRole('link', { name: `Episode ${String(n)}`, exact: true });

test('shows the sidebar, the episode count and the table', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto(DETAIL);

  await expect(page.getByRole('heading', { level: 1, name: PODCAST.title })).toBeAttached();
  await expect(page.getByRole('complementary')).toContainText(`by Vulture`);
  await expect(page.getByRole('heading', { level: 2, name: 'Episodes: 567' })).toBeVisible();
  const firstRow = page.getByRole('row').filter({ hasText: FIRST_EPISODE.title });
  await expect(firstRow).toContainText('22/12/2026');
  await expect(firstRow).toContainText('50:39');
  expect(problems).toEqual([]);
});

test('paginates the episodes through the URL and keeps the page on reload and back', async ({
  page,
}) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page, { episodes: 45 });
  await page.goto(DETAIL);
  await expect(episodeLink(page, 20)).toBeVisible();
  await expect(episodeLink(page, 21)).toHaveCount(0);

  await page.getByRole('link', { name: 'Next page' }).click();

  await expect(page).toHaveURL(`${DETAIL}?page=2`);
  await expect(episodeLink(page, 21)).toBeVisible();
  await expect(episodeLink(page, 20)).toHaveCount(0);

  await page.reload();
  await expect(page).toHaveURL(`${DETAIL}?page=2`);
  await expect(episodeLink(page, 21)).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(DETAIL);
  await expect(episodeLink(page, 1)).toBeVisible();
  expect(problems).toEqual([]);
});

test('a podcast outside the top list shows "Not found" with a clean console', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto('/podcast/123');

  await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Podcaster' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the sidebar sits beside the table on a wide screen and above it on a narrow one', async ({
  page,
}) => {
  await mockItunes(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(DETAIL);
  const sidebar = page.getByRole('complementary');
  const count = page.getByRole('heading', { level: 2, name: /Episodes:/ });
  await expect(count).toBeVisible();

  const wideSidebar = await sidebar.boundingBox();
  const wideCount = await count.boundingBox();
  expect(wideSidebar && wideCount && wideCount.x > wideSidebar.x + wideSidebar.width - 1).toBe(
    true,
  );

  await page.setViewportSize({ width: 380, height: 800 });
  const narrowSidebar = await sidebar.boundingBox();
  const narrowCount = await count.boundingBox();
  expect(
    narrowSidebar && narrowCount && narrowCount.y >= narrowSidebar.y + narrowSidebar.height - 1,
  ).toBe(true);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflows).toBe(false);
});
