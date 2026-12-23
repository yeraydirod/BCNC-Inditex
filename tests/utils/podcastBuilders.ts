import type { Episode, Podcast, PodcastEpisodes } from '@/modules/podcasts/domain/podcast';

export function buildPodcast(overrides: Partial<Podcast> = {}): Podcast {
  return {
    id: '1',
    title: 'Sample Podcast',
    author: 'Sample Author',
    imageUrl: 'https://example.test/podcast-170.jpg',
    description: 'A podcast used in tests.',
    ...overrides,
  };
}

export function buildEpisode(overrides: Partial<Episode> = {}): Episode {
  return {
    id: '100',
    title: 'Sample Episode',
    description: '<p>An episode used in tests.</p>',
    publishedAt: '2026-01-15T08:00:00Z',
    durationMs: 1_800_000,
    audioUrl: 'https://example.test/episode.mp3',
    ...overrides,
  };
}

export function buildPodcastEpisodes(overrides: Partial<PodcastEpisodes> = {}): PodcastEpisodes {
  return {
    episodeCount: 1,
    largeImageUrl: 'https://example.test/podcast-600.jpg',
    episodes: [buildEpisode()],
    ...overrides,
  };
}
