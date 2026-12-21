import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { EpisodeDetailPage } from './EpisodeDetailPage';

const routes = [{ path: '/podcast/:podcastId/episode/:episodeId', element: <EpisodeDetailPage /> }];

describe('EpisodeDetailPage (placeholder)', () => {
  it('shows the podcast and episode ids taken from the URL', () => {
    renderWithRouter(<EpisodeDetailPage />, {
      routes,
      initialEntries: ['/podcast/123/episode/456'],
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Episode detail' })).toBeInTheDocument();
    expect(screen.getByText('Podcast ID: 123')).toBeInTheDocument();
    expect(screen.getByText('Episode ID: 456')).toBeInTheDocument();
  });

  it('links back to the podcast', () => {
    renderWithRouter(<EpisodeDetailPage />, {
      routes,
      initialEntries: ['/podcast/123/episode/456'],
    });

    expect(screen.getByRole('link', { name: /back to the podcast/i })).toHaveAttribute(
      'href',
      '/podcast/123',
    );
  });
});
