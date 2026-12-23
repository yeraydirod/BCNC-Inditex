import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { podcastEpisodesQuery, topPodcastsQuery } from './podcastQueries';

function fakeRepository() {
  const podcasts = [buildPodcast()];
  const episodes = buildPodcastEpisodes();
  const repository = {
    getTopPodcasts: vi.fn(() => Promise.resolve(podcasts)),
    getPodcastEpisodes: vi.fn(() => Promise.resolve(episodes)),
  } satisfies PodcastRepository;
  return { repository, podcasts, episodes };
}

describe('podcastQueries', () => {
  it('keys the top 100 on its own', () => {
    expect(topPodcastsQuery(fakeRepository().repository).queryKey).toEqual(['podcasts', 'top']);
  });

  it('keys the episodes of each podcast separately', () => {
    const { repository } = fakeRepository();

    expect(podcastEpisodesQuery(repository, '7').queryKey).toEqual(['podcasts', 'episodes', '7']);
    expect(podcastEpisodesQuery(repository, '8').queryKey).toEqual(['podcasts', 'episodes', '8']);
  });

  it('asks the repository for the top podcasts', async () => {
    const { repository, podcasts } = fakeRepository();

    const data = await new QueryClient().query(topPodcastsQuery(repository));

    expect(data).toBe(podcasts);
    expect(repository.getTopPodcasts).toHaveBeenCalledOnce();
  });

  it('asks the repository for the episodes of that podcast', async () => {
    const { repository, episodes } = fakeRepository();

    const data = await new QueryClient().query(podcastEpisodesQuery(repository, '7'));

    expect(data).toBe(episodes);
    expect(repository.getPodcastEpisodes).toHaveBeenCalledExactlyOnceWith('7');
  });
});
