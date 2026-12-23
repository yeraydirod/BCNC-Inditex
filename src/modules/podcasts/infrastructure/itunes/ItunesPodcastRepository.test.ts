import { describe, expect, it, vi } from 'vitest';
import podcastLookup from '@tests/fixtures/itunes/podcast-lookup.json';
import podcastLookupEmpty from '@tests/fixtures/itunes/podcast-lookup-empty.json';
import topPodcasts from '@tests/fixtures/itunes/top-podcasts.json';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { HttpClient } from '@/shared/infrastructure/httpClient';
import { createItunesPodcastRepository } from './ItunesPodcastRepository';

function fakeHttp(body: unknown) {
  const getJson = vi.fn<HttpClient['getJson']>(() => Promise.resolve(body));
  return { http: { getJson }, getJson };
}

describe('createItunesPodcastRepository', () => {
  it('requests the top 100 feed and maps it to podcasts', async () => {
    const { http, getJson } = fakeHttp(topPodcasts);

    const podcasts = await createItunesPodcastRepository(http).getTopPodcasts();

    expect(getJson).toHaveBeenCalledExactlyOnceWith(
      'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json',
    );
    expect(podcasts).toHaveLength(100);
  });

  it('requests the lookup of the podcast and maps its episodes', async () => {
    const { http, getJson } = fakeHttp(podcastLookup);

    const data = await createItunesPodcastRepository(http).getPodcastEpisodes('934552872');

    expect(getJson).toHaveBeenCalledExactlyOnceWith(
      'https://itunes.apple.com/lookup?id=934552872&media=podcast&entity=podcastEpisode&limit=200',
    );
    expect(data.episodes).toHaveLength(20);
  });

  it('throws PodcastNotFoundError for a podcast iTunes does not know', async () => {
    const { http } = fakeHttp(podcastLookupEmpty);

    await expect(createItunesPodcastRepository(http).getPodcastEpisodes('1')).rejects.toThrow(
      PodcastNotFoundError,
    );
  });
});
