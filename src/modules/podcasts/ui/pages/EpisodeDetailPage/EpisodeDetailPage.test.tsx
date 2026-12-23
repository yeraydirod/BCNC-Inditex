import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';
import { buildEpisode, buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { renderRoutes } from '@tests/utils/renderWithRouter';
import { EpisodeDetailPage } from './EpisodeDetailPage';

function renderPage() {
  const repository: PodcastRepository = { getTopPodcasts: vi.fn(), getPodcastEpisodes: vi.fn() };
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(
    ['podcasts', 'top'],
    [buildPodcast({ id: '42', title: 'Song Exploder', author: 'Hrishikesh Hirway' })],
  );
  queryClient.setQueryData(
    ['podcasts', 'episodes', '42'],
    buildPodcastEpisodes({
      largeImageUrl: 'https://example.test/big.jpg',
      episodes: [
        buildEpisode({
          id: '9',
          title: 'Wilco - Magnetized',
          description: '<p>Jeff <strong>Tweedy</strong></p>',
          audioUrl: 'https://cdn.test/9.mp3',
        }),
      ],
    }),
  );
  return renderRoutes(
    [
      {
        path: '/podcast/:podcastId/episode/:episodeId',
        element: (
          <QueryClientProvider client={queryClient}>
            <PodcastRepositoryProvider repository={repository}>
              <EpisodeDetailPage />
            </PodcastRepositoryProvider>
          </QueryClientProvider>
        ),
      },
    ],
    { initialEntries: ['/podcast/42/episode/9'] },
  );
}

describe('EpisodeDetailPage', () => {
  it('shows the episode with its description and player', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wilco - Magnetized' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Tweedy').tagName).toBe('STRONG');
    expect(screen.getByLabelText('Wilco - Magnetized')).toHaveAttribute(
      'src',
      'https://cdn.test/9.mp3',
    );
  });

  it('links the sidebar back to the podcast', () => {
    renderPage();

    expect(screen.getByRole('link', { name: /song exploder/i })).toHaveAttribute(
      'href',
      '/podcast/42',
    );
  });
});
