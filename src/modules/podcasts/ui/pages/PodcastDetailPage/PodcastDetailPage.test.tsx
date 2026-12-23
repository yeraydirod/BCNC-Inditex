import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Episode } from '@/modules/podcasts/domain/podcast';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';
import { buildEpisode, buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { renderRoutes } from '@tests/utils/renderWithRouter';
import { PodcastDetailPage } from './PodcastDetailPage';

function renderPage(episodes: readonly Episode[], episodeCount = episodes.length, search = '') {
  const repository: PodcastRepository = {
    getTopPodcasts: vi.fn(),
    getPodcastEpisodes: vi.fn(),
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(
    ['podcasts', 'top'],
    [
      buildPodcast({
        id: '42',
        title: 'Song Exploder',
        author: 'Hrishikesh Hirway',
        description: 'Musicians take apart their songs.',
      }),
    ],
  );
  queryClient.setQueryData(
    ['podcasts', 'episodes', '42'],
    buildPodcastEpisodes({
      episodeCount,
      largeImageUrl: 'https://example.test/big.jpg',
      episodes,
    }),
  );

  return renderRoutes(
    [
      {
        path: '/podcast/:podcastId',
        element: (
          <QueryClientProvider client={queryClient}>
            <PodcastRepositoryProvider repository={repository}>
              <PodcastDetailPage />
            </PodcastRepositoryProvider>
          </QueryClientProvider>
        ),
      },
    ],
    { initialEntries: [`/podcast/42${search}`] },
  );
}

const manyEpisodes = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    buildEpisode({ id: `e${String(index + 1)}`, title: `Episode ${String(index + 1)}` }),
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PodcastDetailPage', () => {
  it('names the view with the podcast title and shows the sidebar', () => {
    renderPage(manyEpisodes(3));

    expect(screen.getByRole('heading', { level: 1, name: 'Song Exploder' })).toBeInTheDocument();
    expect(screen.getByText('by Hrishikesh Hirway')).toBeInTheDocument();
    expect(screen.getByText('Musicians take apart their songs.')).toBeInTheDocument();
  });

  it('shows the episode count and a table with the episodes', () => {
    renderPage(manyEpisodes(3));

    expect(screen.getByRole('heading', { level: 2, name: 'Episodes: 3' })).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Episode 1' })).toHaveAttribute(
      'href',
      '/podcast/42/episode/e1',
    );
  });

  it('shows no pagination and no note when everything fits in one page', () => {
    renderPage(manyEpisodes(20));

    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
    expect(screen.queryByText(/most recent episodes/)).not.toBeInTheDocument();
  });

  it('shows the first 20 episodes and a pagination for the rest', () => {
    renderPage(manyEpisodes(45));

    expect(screen.getByRole('link', { name: 'Episode 20' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Episode 21' })).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });

  it('shows the page given in the URL', () => {
    renderPage(manyEpisodes(45), 45, '?page=3');

    expect(screen.getByRole('link', { name: 'Episode 41' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Episode 40' })).not.toBeInTheDocument();
  });

  it('goes to the next page and back to the top of the table when a page is chosen', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderPage(manyEpisodes(45));
    expect(scrollIntoView).not.toHaveBeenCalled();

    await user.click(screen.getByRole('link', { name: 'Next page' }));

    expect(screen.getByRole('link', { name: 'Episode 21' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Episode 20' })).not.toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('explains that only the episodes received are listed when the total is higher', () => {
    renderPage(manyEpisodes(25), 567);

    expect(screen.getByRole('heading', { level: 2, name: 'Episodes: 567' })).toBeInTheDocument();
    expect(screen.getByText('Showing the 25 most recent episodes')).toBeInTheDocument();
  });
});
