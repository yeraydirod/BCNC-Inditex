import { expect, test } from '@playwright/test';

test('the production build loads with a clean console', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    problems.push(`pageerror: ${error.message}`);
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Podcaster' })).toBeVisible();
  await page.getByRole('button', { name: 'Show details' }).click();
  await expect(page.getByText('Project setup is ready.')).toBeVisible();
  expect(problems).toEqual([]);
});
