import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { createPodcastDetailLoader } from './createPodcastDetailLoader';

function setup(overrides: Partial<PodcastRepository> = {}) {
  const getTopPodcasts = vi.fn(() => Promise.resolve([buildPodcast({ id: '7' })]));
  const getPodcastEpisodes = vi.fn(() => Promise.resolve(buildPodcastEpisodes()));
  const repository: PodcastRepository = { getTopPodcasts, getPodcastEpisodes, ...overrides };
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false } },
  });
  const loader = createPodcastDetailLoader(queryClient, repository);
  const run = (podcastId: string) => loader({ params: { podcastId } });
  return { getTopPodcasts, getPodcastEpisodes, queryClient, loader, run };
}

describe('createPodcastDetailLoader', () => {
  it('puts the list and the episodes in the cache and returns null', async () => {
    const { queryClient, run } = setup();

    await expect(run('7')).resolves.toBeNull();

    expect(queryClient.getQueryData(['podcasts', 'top'])).toBeDefined();
    expect(queryClient.getQueryData(['podcasts', 'episodes', '7'])).toBeDefined();
  });

  it('asks for the list and the episodes at the same time', async () => {
    const started: string[] = [];
    const never = new Promise<never>(() => undefined);
    const { run } = setup({
      getTopPodcasts: () => {
        started.push('top');
        return never;
      },
      getPodcastEpisodes: () => {
        started.push('episodes');
        return never;
      },
    });

    void run('7');
    await Promise.resolve();

    expect(started).toEqual(['top', 'episodes']);
  });

  it('does not download again what is already cached and fresh', async () => {
    const { getTopPodcasts, getPodcastEpisodes, run } = setup();

    await run('7');
    await run('7');

    expect(getTopPodcasts).toHaveBeenCalledTimes(1);
    expect(getPodcastEpisodes).toHaveBeenCalledTimes(1);
  });

  it('answers 404 when the podcast is not in the list', async () => {
    const { run } = setup();

    await expect(run('999')).rejects.toMatchObject({ status: 404 });
  });

  it('answers 404 when the lookup does not know the podcast', async () => {
    const { run } = setup({
      getPodcastEpisodes: () => Promise.reject(new PodcastNotFoundError('7')),
    });

    await expect(run('7')).rejects.toMatchObject({ status: 404 });
  });

  it('answers 404, not a failure, when both the list and the lookup go wrong', async () => {
    const { run } = setup({
      getTopPodcasts: () => Promise.reject(new Error('top down')),
      getPodcastEpisodes: () => Promise.reject(new PodcastNotFoundError('7')),
    });

    await expect(run('7')).rejects.toMatchObject({ status: 404 });
  });

  it('propagates other failures so the route shows the error page', async () => {
    const top = setup({ getTopPodcasts: () => Promise.reject(new Error('top down')) });
    await expect(top.run('7')).rejects.toThrow('top down');

    const episodes = setup({ getPodcastEpisodes: () => Promise.reject(new Error('lookup down')) });
    await expect(episodes.run('7')).rejects.toThrow('lookup down');
  });

  it('wraps a failure that is not an Error, so the route still gets one', async () => {
    const { run } = setup({
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the point of the test
      getTopPodcasts: () => Promise.reject('plain text'),
    });

    await expect(run('7')).rejects.toThrow('plain text');
  });

  it('treats a route without podcast id as an unknown podcast', async () => {
    const { loader } = setup();

    await expect(loader({ params: {} })).rejects.toMatchObject({ status: 404 });
  });
});
