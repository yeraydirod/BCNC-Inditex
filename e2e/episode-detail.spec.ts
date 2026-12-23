import { expect, test } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { FIRST_EPISODE, mockItunes, PODCAST } from './fixtures';

const PODCAST_PATH = `/podcast/${PODCAST.id}`;
const EPISODE_PATH = `${PODCAST_PATH}/episode/${FIRST_EPISODE.id}`;

const ATTACK_DESCRIPTION =
  '<p>Sponsored by <strong>Vinyl Me Please</strong> and <a href="https://vmp.test/x">VMP</a></p>' +
  '<script>window.hacked = "script"</script>' +
  '<img src="x" onerror="window.hacked = \'onerror\'">' +
  '<a href="javascript:window.hacked = \'href\'" onclick="window.hacked = \'onclick\'">trap</a>';

test('shows the sidebar, the title, the description and a native audio player', async ({
  page,
}) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto(EPISODE_PATH);

  await expect(page.getByRole('heading', { level: 1, name: FIRST_EPISODE.title })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText(PODCAST.title);
  const player = page.getByLabel(FIRST_EPISODE.title);
  await expect(player).toHaveJSProperty('tagName', 'AUDIO');
  await expect(player).toHaveAttribute('controls', '');
  expect(problems).toEqual([]);
});

test('interprets the HTML of the description and runs none of its code', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page, { firstEpisode: { description: ATTACK_DESCRIPTION } });

  await page.goto(EPISODE_PATH);
  await expect(page.getByText('Vinyl Me Please')).toHaveJSProperty('tagName', 'STRONG');
  await expect(page.getByText('<strong>')).toHaveCount(0);
  const link = page.getByRole('link', { name: 'VMP' });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

  await page.getByText('trap').click();
  await page.waitForTimeout(300);

  expect(await page.evaluate((): unknown => Reflect.get(window, 'hacked'))).toBeUndefined();
  await expect(page.locator('article img')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('says so when an episode has no audio', async ({ page }) => {
  await mockItunes(page, { firstEpisode: { episodeUrl: null } });

  await page.goto(EPISODE_PATH);

  await expect(page.getByText('No audio available for this episode')).toBeVisible();
  await expect(page.getByLabel(FIRST_EPISODE.title)).toHaveCount(0);
});

test('an unknown episode shows "Not found" with a clean console', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto(`${PODCAST_PATH}/episode/1`);

  await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('walks list → podcast → episode → podcast without reloading the document', async ({
  page,
}) => {
  await mockItunes(page);
  await page.goto('/');
  await page.evaluate(() => {
    Reflect.set(window, 'sameDocument', true);
  });

  await page.getByRole('link', { name: PODCAST.title }).click();
  await page.getByRole('link', { name: FIRST_EPISODE.title }).click();
  await expect(page).toHaveURL(EPISODE_PATH);
  await page.getByRole('complementary').getByRole('link').click();

  await expect(page).toHaveURL(PODCAST_PATH);
  await expect(page.getByRole('heading', { level: 2, name: /Episodes:/ })).toBeVisible();
  expect(await page.evaluate((): unknown => Reflect.get(window, 'sameDocument'))).toBe(true);
});
