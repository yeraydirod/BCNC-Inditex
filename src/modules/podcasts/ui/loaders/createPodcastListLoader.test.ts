import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { createPodcastListLoader } from './createPodcastListLoader';

function setup(getTopPodcasts: PodcastRepository['getTopPodcasts']) {
  const repository: PodcastRepository = { getTopPodcasts, getPodcastEpisodes: vi.fn() };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false } },
  });
  return { queryClient, loader: createPodcastListLoader(queryClient, repository) };
}

describe('createPodcastListLoader', () => {
  it('puts the top podcasts in the cache and returns null', async () => {
    const podcasts = [buildPodcast()];
    const { queryClient, loader } = setup(() => Promise.resolve(podcasts));

    await expect(loader()).resolves.toBeNull();

    expect(queryClient.getQueryData(['podcasts', 'top'])).toEqual(podcasts);
  });

  it('does not download again while the cached list is fresh', async () => {
    const getTopPodcasts = vi.fn(() => Promise.resolve([buildPodcast()]));
    const { loader } = setup(getTopPodcasts);

    await loader();
    await loader();

    expect(getTopPodcasts).toHaveBeenCalledTimes(1);
  });

  it('propagates a failed download so the route shows the error page', async () => {
    const { loader } = setup(() => Promise.reject(new Error('boom')));

    await expect(loader()).rejects.toThrow('boom');
  });
});
