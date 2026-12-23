import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { EpisodeNotFoundError, PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';
import { buildEpisode, buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { useEpisode } from './useEpisode';

function setup(podcastId: string) {
  const getTopPodcasts = vi.fn();
  const getPodcastEpisodes = vi.fn();
  const repository: PodcastRepository = { getTopPodcasts, getPodcastEpisodes };
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(
    ['podcasts', 'top'],
    [buildPodcast({ id: '7', title: 'Seven', description: 'About seven' })],
  );
  queryClient.setQueryData(
    ['podcasts', 'episodes', podcastId],
    buildPodcastEpisodes({
      episodeCount: 90,
      largeImageUrl: 'https://example.test/big.jpg',
      episodes: [buildEpisode({ id: 'e1' })],
    }),
  );
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <PodcastRepositoryProvider repository={repository}>{children}</PodcastRepositoryProvider>
      </QueryClientProvider>
    );
  }
  return {
    getTopPodcasts,
    getPodcastEpisodes,
    render: (episodeId = 'e1') => renderHook(() => useEpisode(podcastId, episodeId), { wrapper }),
  };
}

describe('useEpisode', () => {
  it('returns the podcast and the episode from the cache, without requests', () => {
    const { render, getTopPodcasts, getPodcastEpisodes } = setup('7');

    const { result } = render();

    expect(result.current.podcast.title).toBe('Seven');
    expect(result.current.episode.id).toBe('e1');
    expect(getTopPodcasts).not.toHaveBeenCalled();
    expect(getPodcastEpisodes).not.toHaveBeenCalled();
  });

  it('fails with EpisodeNotFoundError when the podcast has no such episode', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { render } = setup('7');

    expect(() => render('nope')).toThrow(EpisodeNotFoundError);
  });

  it('fails with PodcastNotFoundError when the podcast is not in the list', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { render } = setup('999');

    expect(() => render()).toThrow(PodcastNotFoundError);
  });
});
