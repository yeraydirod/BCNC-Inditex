import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Podcast } from '@/modules/podcasts/domain/podcast';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastFilterProvider } from '@/modules/podcasts/ui/context/PodcastFilterProvider';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastListPage } from './PodcastListPage';

function renderPage(podcasts: readonly Podcast[]) {
  const repository: PodcastRepository = {
    getTopPodcasts: vi.fn(),
    getPodcastEpisodes: vi.fn(),
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(['podcasts', 'top'], podcasts);

  return renderWithRouter(
    <QueryClientProvider client={queryClient}>
      <PodcastRepositoryProvider repository={repository}>
        <PodcastFilterProvider>
          <PodcastListPage />
        </PodcastFilterProvider>
      </PodcastRepositoryProvider>
    </QueryClientProvider>,
  );
}

const podcasts = [
  buildPodcast({ id: '1', title: 'All Songs Considered', author: 'NPR' }),
  buildPodcast({ id: '2', title: 'Clublife by Tiësto', author: 'Tiësto' }),
  buildPodcast({ id: '3', title: 'Song Exploder', author: 'Song Exploder' }),
];

describe('PodcastListPage', () => {
  it('identifies the view and shows every podcast with the total in the badge', () => {
    renderPage(podcasts);

    expect(screen.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('filters while typing and updates the badge', async () => {
    const user = userEvent.setup();
    renderPage(podcasts);

    await user.type(screen.getByRole('textbox', { name: 'Filter podcasts' }), 'tiesto');

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Clublife by Tiësto')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('says there is no data when the list arrives empty', () => {
    renderPage([]);

    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('says nothing matches when the filter finds no podcast', async () => {
    const user = userEvent.setup();
    renderPage(podcasts);

    await user.type(screen.getByRole('textbox', { name: 'Filter podcasts' }), 'zzz');

    expect(screen.getByText('No podcasts match your search')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
