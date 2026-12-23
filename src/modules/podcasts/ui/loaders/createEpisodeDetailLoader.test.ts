import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { buildEpisode, buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { createEpisodeDetailLoader } from './createEpisodeDetailLoader';

function setup(overrides: Partial<PodcastRepository> = {}) {
  const getTopPodcasts = vi.fn(() => Promise.resolve([buildPodcast({ id: '7' })]));
  const getPodcastEpisodes = vi.fn(() =>
    Promise.resolve(buildPodcastEpisodes({ episodes: [buildEpisode({ id: 'e1' })] })),
  );
  const repository: PodcastRepository = { getTopPodcasts, getPodcastEpisodes, ...overrides };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false } },
  });
  const loader = createEpisodeDetailLoader(queryClient, repository);
  const run = (podcastId: string, episodeId: string) =>
    loader({ params: { podcastId, episodeId } });
  return { getTopPodcasts, getPodcastEpisodes, queryClient, run };
}

describe('createEpisodeDetailLoader', () => {
  it('fills the cache once and returns null when the episode exists', async () => {
    const { getTopPodcasts, getPodcastEpisodes, queryClient, run } = setup();

    await expect(run('7', 'e1')).resolves.toBeNull();

    expect(queryClient.getQueryData(['podcasts', 'episodes', '7'])).toBeDefined();
    expect(getTopPodcasts).toHaveBeenCalledTimes(1);
    expect(getPodcastEpisodes).toHaveBeenCalledTimes(1);
  });

  it('answers 404 when the episode is not among the downloaded ones', async () => {
    const { run } = setup();

    await expect(run('7', 'nope')).rejects.toMatchObject({ status: 404 });
  });

  it('answers 404 when the podcast is unknown', async () => {
    const { run } = setup({
      getPodcastEpisodes: () => Promise.reject(new PodcastNotFoundError('999')),
    });

    await expect(run('999', 'e1')).rejects.toMatchObject({ status: 404 });
  });

  it('propagates other failures so the route shows the error page', async () => {
    const { run } = setup({ getPodcastEpisodes: () => Promise.reject(new Error('lookup down')) });

    await expect(run('7', 'e1')).rejects.toThrow('lookup down');
  });

  it('treats a route without episode id as an unknown episode', async () => {
    const { queryClient } = setup();
    const loader = createEpisodeDetailLoader(queryClient, {
      getTopPodcasts: () => Promise.resolve([buildPodcast({ id: '7' })]),
      getPodcastEpisodes: () => Promise.resolve(buildPodcastEpisodes()),
    });

    await expect(loader({ params: { podcastId: '7' } })).rejects.toMatchObject({ status: 404 });
  });
});
