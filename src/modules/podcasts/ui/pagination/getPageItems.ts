export type PageItem = number | 'ellipsis';

const SHOW_ALL_UP_TO = 7;

/**
 * What the pagination control draws: the first and the last page, the current one and its
 * neighbours, with an ellipsis for each gap (a gap of a single page shows that page instead).
 */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= SHOW_ALL_UP_TO) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  const visible = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((candidate) => candidate >= 1 && candidate <= pageCount)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  let previous = 0;
  for (const current of visible) {
    if (current - previous === 2) {
      items.push(previous + 1);
    } else if (current - previous > 2) {
      items.push('ellipsis');
    }
    items.push(current);
    previous = current;
  }
  return items;
}
