import { expect, test } from '@playwright/test';
import { collectConsoleProblems } from './console';
import { mockItunes } from './fixtures';

test('the production build loads the home view with a clean console', async ({ page }) => {
  const problems = collectConsoleProblems(page);
  await mockItunes(page);

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
  expect(problems).toEqual([]);
});
