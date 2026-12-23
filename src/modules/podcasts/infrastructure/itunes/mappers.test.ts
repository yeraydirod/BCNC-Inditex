import { describe, expect, it } from 'vitest';
import podcastLookup from '@tests/fixtures/itunes/podcast-lookup.json';
import podcastLookupEmpty from '@tests/fixtures/itunes/podcast-lookup-empty.json';
import topPodcasts from '@tests/fixtures/itunes/top-podcasts.json';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { mapPodcastEpisodes, mapTopPodcasts } from './mappers';
import { UnexpectedResponseError } from './UnexpectedResponseError';

const image = (height: string, label: string) => ({ label, attributes: { height } });

function feedEntry(overrides: Record<string, unknown> = {}) {
  return {
    id: { label: 'https://example.test', attributes: { 'im:id': '42' } },
    'im:name': { label: 'Name' },
    'im:artist': { label: 'Artist' },
    'im:image': [image('55', 'small.png'), image('170', 'big.png')],
    summary: { label: 'About' },
    ...overrides,
  };
}
const feed = (entries: unknown[]) => ({ feed: { entry: entries } });

describe('mapTopPodcasts', () => {
  it('maps the 100 entries of the real feed', () => {
    const podcasts = mapTopPodcasts(topPodcasts);

    expect(podcasts).toHaveLength(100);
    expect(podcasts[0]).toMatchObject({
      id: '1535809341',
      title: 'The Joe Budden Podcast',
      author: 'The Joe Budden Network',
    });
    expect(podcasts[0]?.imageUrl).toMatch(/170x170bb\.png$/);
    expect(podcasts[0]?.description).toMatch(/^Tune into Joe Budden/);
    for (const podcast of podcasts) {
      expect(podcast.id).not.toBe('');
      expect(podcast.title).not.toBe('');
      expect(podcast.imageUrl).toMatch(/^https:\/\//);
    }
  });

  it('picks the largest image whatever the order', () => {
    const [podcast] = mapTopPodcasts(
      feed([feedEntry({ 'im:image': [image('170', 'big.png'), image('55', 'small.png')] })]),
    );

    expect(podcast?.imageUrl).toBe('big.png');
  });

  it('uses an empty description when the entry has none', () => {
    const [podcast] = mapTopPodcasts(feed([feedEntry({ summary: undefined })]));

    expect(podcast?.description).toBe('');
  });

  it.each([
    ['the response is not an object', 'nope', 'response must be an object'],
    ['there is no feed', {}, 'feed must be an object'],
    ['the entries are not a list', { feed: { entry: {} } }, 'feed.entry must be an array'],
    [
      'an entry has no id',
      feed([feedEntry({ id: { label: 'x' } })]),
      'feed.entry[0].id.attributes must be an object',
    ],
    [
      'an entry has no name',
      feed([feedEntry(), feedEntry({ 'im:name': undefined })]),
      'feed.entry[1].im:name must be an object',
    ],
    [
      'an entry has no images',
      feed([feedEntry({ 'im:image': [] })]),
      'feed.entry[0].im:image must not be empty',
    ],
  ])('throws an UnexpectedResponseError when %s', (_case, raw, message) => {
    expect(() => mapTopPodcasts(raw)).toThrow(new UnexpectedResponseError(message));
  });
});

const lookupPodcast = (overrides: Record<string, unknown> = {}) => ({
  kind: 'podcast',
  wrapperType: 'track',
  trackCount: 3,
  artworkUrl600: 'large.jpg',
  ...overrides,
});
const lookupEpisode = (overrides: Record<string, unknown> = {}) => ({
  wrapperType: 'podcastEpisode',
  trackId: 100,
  trackName: 'Episode',
  releaseDate: '2026-01-01T00:00:00Z',
  description: 'Long description',
  shortDescription: 'Short',
  trackTimeMillis: 60_000,
  episodeUrl: 'https://example.test/e.mp3',
  ...overrides,
});
const lookup = (...results: unknown[]) => ({ resultCount: results.length, results });

describe('mapPodcastEpisodes', () => {
  it('maps the podcast and the 20 episodes of the real lookup', () => {
    const data = mapPodcastEpisodes(podcastLookup, '934552872');

    expect(data.episodeCount).toBe(567);
    expect(data.largeImageUrl).toMatch(/600x600bb\.jpg$/);
    expect(data.episodes).toHaveLength(20);
    expect(data.episodes[0]).toMatchObject({
      id: '1000808820622',
      title: 'The year of skeptical listening',
      publishedAt: '2026-12-22T08:09:00Z',
      durationMs: 3_039_000,
    });
    expect(data.episodes[0]?.audioUrl).toMatch(/^https:\/\/www\.podtrac\.com\//);
    expect(data.episodes[0]?.description).toMatch(/^2026 was a year/);
  });

  it('throws PodcastNotFoundError when the lookup has no results', () => {
    expect(() => mapPodcastEpisodes(podcastLookupEmpty, '1')).toThrow(PodcastNotFoundError);
  });

  it('counts the episodes received when trackCount is missing, and has no large image', () => {
    const data = mapPodcastEpisodes(
      lookup(lookupPodcast({ trackCount: undefined, artworkUrl600: undefined }), lookupEpisode()),
      '1',
    );

    expect(data.episodeCount).toBe(1);
    expect(data.largeImageUrl).toBeNull();
  });

  it('tolerates an episode without duration or audio, and falls back to the short description', () => {
    const [episode] = mapPodcastEpisodes(
      lookup(
        lookupPodcast(),
        lookupEpisode({
          trackTimeMillis: undefined,
          episodeUrl: undefined,
          description: undefined,
        }),
      ),
      '1',
    ).episodes;

    expect(episode).toMatchObject({ durationMs: null, audioUrl: null, description: 'Short' });
  });

  it('uses an empty description when the episode has none at all', () => {
    const [episode] = mapPodcastEpisodes(
      lookup(
        lookupPodcast(),
        lookupEpisode({ description: undefined, shortDescription: undefined }),
      ),
      '1',
    ).episodes;

    expect(episode?.description).toBe('');
  });

  it('ignores results that are not episodes', () => {
    const data = mapPodcastEpisodes(
      lookup(lookupPodcast(), { wrapperType: 'artist' }, lookupEpisode()),
      '1',
    );

    expect(data.episodes).toHaveLength(1);
  });

  it.each([
    ['the response is not an object', 'nope', 'response must be an object'],
    ['results is not a list', { results: {} }, 'results must be an array'],
    [
      'the first result is not a podcast',
      lookup(lookupEpisode()),
      'results[0] must be the podcast, but it is not',
    ],
    [
      'an episode has no title',
      lookup(lookupPodcast(), lookupEpisode({ trackName: undefined })),
      'results[1].trackName must be a string',
    ],
    [
      'an episode has no id',
      lookup(lookupPodcast(), lookupEpisode({ trackId: undefined })),
      'results[1].trackId must be a number or a string',
    ],
  ])('throws an UnexpectedResponseError when %s', (_case, raw, message) => {
    expect(() => mapPodcastEpisodes(raw, '1')).toThrow(new UnexpectedResponseError(message));
  });
});
