import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastDetailPage } from './PodcastDetailPage';

const routes = [{ path: '/podcast/:podcastId', element: <PodcastDetailPage /> }];

describe('PodcastDetailPage (placeholder)', () => {
  it('shows the podcast id taken from the URL', () => {
    renderWithRouter(<PodcastDetailPage />, { routes, initialEntries: ['/podcast/123'] });

    expect(screen.getByRole('heading', { level: 1, name: 'Podcast detail' })).toBeInTheDocument();
    expect(screen.getByText('Podcast ID: 123')).toBeInTheDocument();
  });

  it('links to a sample episode of the same podcast', () => {
    renderWithRouter(<PodcastDetailPage />, { routes, initialEntries: ['/podcast/123'] });

    expect(screen.getByRole('link', { name: /sample episode/i })).toHaveAttribute(
      'href',
      '/podcast/123/episode/1',
    );
  });
});
