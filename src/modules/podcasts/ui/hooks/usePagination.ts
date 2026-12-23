import { useSearchParams } from 'react-router';
import { clampPage } from '@/modules/podcasts/ui/pagination/clampPage';

export const PAGE_SIZE = 20;

interface Pagination<T> {
  readonly page: number;
  readonly pageCount: number;
  readonly pageItems: readonly T[];
  /** The link to `page`, keeping any other query parameter of the current URL. */
  readonly hrefFor: (page: number) => string;
}

/**
 * Splits `items` in pages of `PAGE_SIZE`. The current page comes from `?page=` and is corrected,
 * without rewriting the URL, when it is missing, invalid or out of range.
 */
export function usePagination<T>(items: readonly T[]): Pagination<T> {
  const [searchParams] = useSearchParams();
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = clampPage(searchParams.get('page'), pageCount);

  const hrefFor = (target: number): string => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(target));
    return `?${next.toString()}`;
  };

  return {
    page,
    pageCount,
    pageItems: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    hrefFor,
  };
}
