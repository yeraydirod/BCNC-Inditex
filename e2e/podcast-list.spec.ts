import { expect, test, type Page } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { FIRST_PODCAST, mockItunes, TOP_URL } from './fixtures';

const cards = (page: Page) => page.getByRole('listitem');
const filter = (page: Page) => page.getByRole('textbox', { name: 'Filter podcasts' });

/** How many columns the grid is laying out right now. */
async function columnCount(page: Page): Promise<number> {
  return page.getByRole('list').evaluate((grid) => {
    return getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  });
}

test('shows the 100 podcasts and filters them while typing', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto('/');

  await expect(cards(page)).toHaveCount(100);
  await expect(page.getByText('100 results')).toBeVisible();

  await filter(page).pressSequentially('joe budden');
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByText('1 results')).toBeVisible();

  await filter(page).fill('');
  await expect(cards(page)).toHaveCount(100);
  expect(problems).toEqual([]);
});

test('clicking a card opens its detail without reloading the document', async ({ page }) => {
  await mockItunes(page);
  await page.goto('/');
  await page.evaluate(() => {
    Object.assign(window, { navigationMarker: 'alive' });
  });

  await page.getByRole('link', { name: FIRST_PODCAST.title }).click();

  await expect(page).toHaveURL(`/podcast/${FIRST_PODCAST.id}`);
  expect(await page.evaluate((): unknown => Reflect.get(window, 'navigationMarker'))).toBe('alive');
});

test('the grid keeps four columns on a wide screen and loses columns as it narrows', async ({
  page,
}) => {
  await mockItunes(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(cards(page)).toHaveCount(100);
  expect(await columnCount(page)).toBe(4);

  await page.setViewportSize({ width: 800, height: 900 });
  const medium = await columnCount(page);
  expect(medium).toBeGreaterThan(1);
  expect(medium).toBeLessThan(4);

  await page.setViewportSize({ width: 360, height: 800 });
  expect(await columnCount(page)).toBe(1);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflows).toBe(false);
});

test('a failed download shows the error page and logs the error', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await page.route(TOP_URL, (route) => route.fulfill({ status: 500 }));

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Oops' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Podcaster' })).toBeVisible();
  expect(problems.some((problem) => problem.includes('Query ["podcasts","top"] failed'))).toBe(
    true,
  );
});
