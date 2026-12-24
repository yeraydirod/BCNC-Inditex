import { expect, test } from '@playwright/test';
import { mockItunes, PODCAST } from './fixtures';

test('the table headers and their cells are aligned the same way', async ({ page }) => {
  await mockItunes(page);
  await page.goto(`/podcast/${PODCAST.id}`);
  const firstRow = page.getByRole('row').nth(1);
  await expect(firstRow).toBeVisible();

  const alignments = await page.evaluate(() => {
    const align = (element: Element | undefined) =>
      element ? getComputedStyle(element).textAlign : 'missing';
    const headers = [...document.querySelectorAll('thead th')];
    const cells = [...(document.querySelector('tbody tr')?.children ?? [])];
    return headers.map((header, index) => [align(header), align(cells[index])]);
  });

  expect(alignments).toHaveLength(3);
  for (const [header, cell] of alignments) {
    expect(cell).toBe(header);
  }
});

test('the header stays in view while the page scrolls, so the loading indicator is always seen', async ({
  page,
}) => {
  await mockItunes(page, { episodes: 45 });
  await page.goto(`/podcast/${PODCAST.id}`);
  await page.getByRole('link', { name: 'Next page' }).click();
  await expect(page.getByRole('link', { name: 'Episode 21', exact: true })).toBeVisible();

  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });

  const top = await page
    .getByRole('banner')
    .evaluate((header) => header.getBoundingClientRect().top);
  expect(top).toBe(0);
});
