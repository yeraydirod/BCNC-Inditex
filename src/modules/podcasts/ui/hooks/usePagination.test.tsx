import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { usePagination } from './usePagination';

const items = Array.from({ length: 45 }, (_, index) => index + 1);

function setup(search: string, list: readonly number[] = items) {
  function wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={[`/podcast/1${search}`]}>{children}</MemoryRouter>;
  }
  return renderHook(() => usePagination(list), { wrapper }).result.current;
}

describe('usePagination', () => {
  it('shows the first page of 20 when there is no page in the URL', () => {
    const pagination = setup('');

    expect(pagination.page).toBe(1);
    expect(pagination.pageCount).toBe(3);
    expect(pagination.pageItems).toEqual(items.slice(0, 20));
  });

  it('shows the page given in the URL, with the remainder on the last one', () => {
    expect(setup('?page=2').pageItems).toEqual(items.slice(20, 40));
    expect(setup('?page=3').pageItems).toEqual(items.slice(40));
  });

  it.each(['?page=abc', '?page=0', '?page=-1', '?page=1.5', '?page='])(
    'falls back to the first page for %s',
    (search) => {
      expect(setup(search).page).toBe(1);
    },
  );

  it('falls back to the last page when the page is out of range', () => {
    expect(setup('?page=99').page).toBe(3);
  });

  it('has one page, and no items, for an empty list', () => {
    const pagination = setup('?page=4', []);

    expect(pagination.pageCount).toBe(1);
    expect(pagination.page).toBe(1);
    expect(pagination.pageItems).toEqual([]);
  });

  it('builds the link to any page keeping the rest of the URL query', () => {
    const pagination = setup('?page=2&q=x');

    expect(pagination.hrefFor(3)).toBe('?page=3&q=x');
  });
});
