import { describe, expect, it } from 'vitest';
import { buildPodcast, buildPodcastEpisodes } from '@tests/utils/podcastBuilders';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { buildPodcastDetail } from './buildPodcastDetail';

const listed = buildPodcast({ id: '7', title: 'Listed', imageUrl: 'https://example.test/170.jpg' });

describe('buildPodcastDetail', () => {
  it('combines the listed podcast with the lookup data', () => {
    const data = buildPodcastEpisodes({
      episodeCount: 566,
      largeImageUrl: 'https://example.test/600.jpg',
    });

    const detail = buildPodcastDetail([buildPodcast({ id: '1' }), listed], '7', data);

    expect(detail).toEqual({
      ...listed,
      largeImageUrl: 'https://example.test/600.jpg',
      episodeCount: 566,
      episodes: data.episodes,
    });
  });

  it('falls back to the small cover when the lookup has no large one', () => {
    const detail = buildPodcastDetail([listed], '7', buildPodcastEpisodes({ largeImageUrl: null }));

    expect(detail.largeImageUrl).toBe('https://example.test/170.jpg');
  });

  it('throws PodcastNotFoundError when the podcast is not in the list', () => {
    expect(() => buildPodcastDetail([listed], '999', buildPodcastEpisodes())).toThrow(
      PodcastNotFoundError,
    );
  });
});
