import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { Pagination } from './Pagination';

const hrefFor = (page: number) => `?page=${String(page)}`;

function renderPagination(page: number, pageCount: number) {
  return renderWithRouter(<Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} />);
}

describe('Pagination', () => {
  it('renders nothing when there is a single page', () => {
    renderPagination(1, 1);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('is a labelled navigation with a link to each page', () => {
    renderPagination(2, 3);

    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(nav).getByRole('link', { name: 'Page 1' })).toHaveAttribute('href', '/?page=1');
    expect(within(nav).getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '/?page=3');
  });

  it('marks the current page and does not link it', () => {
    renderPagination(2, 3);

    const current = screen.getByText('2');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'Page 2' })).not.toBeInTheDocument();
  });

  it('links to the previous and the next page', () => {
    renderPagination(2, 3);

    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute('href', '/?page=1');
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '/?page=3');
  });

  it('disables previous on the first page and next on the last one', () => {
    const { unmount } = renderPagination(1, 3);
    const previous = screen.getByRole('link', { name: 'Previous page' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).not.toHaveAttribute('href');
    unmount();

    renderPagination(3, 3);
    const next = screen.getByRole('link', { name: 'Next page' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).not.toHaveAttribute('href');
  });

  it('collapses distant pages into ellipses', () => {
    renderPagination(5, 10);

    expect(screen.getAllByText('…')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: 'Page 2' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Page 4' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Page 10' })).toBeInTheDocument();
  });
});
