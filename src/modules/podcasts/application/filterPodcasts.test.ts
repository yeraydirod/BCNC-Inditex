import { describe, expect, it } from 'vitest';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { filterPodcasts } from './filterPodcasts';

const podcasts = [
  buildPodcast({ id: '1', title: 'The Daily', author: 'The New York Times' }),
  buildPodcast({ id: '2', title: 'Club Life', author: 'Tiësto' }),
  buildPodcast({ id: '3', title: 'Serial', author: 'Serial Productions' }),
];

const ids = (list: readonly { id: string }[]) => list.map((podcast) => podcast.id);

describe('filterPodcasts', () => {
  it('matches the title', () => {
    expect(ids(filterPodcasts(podcasts, 'daily'))).toEqual(['1']);
  });

  it('matches the author', () => {
    expect(ids(filterPodcasts(podcasts, 'york'))).toEqual(['1']);
  });

  it('matches title or author in the same search', () => {
    expect(ids(filterPodcasts(podcasts, 'serial'))).toEqual(['3']);
  });

  it('ignores case', () => {
    expect(ids(filterPodcasts(podcasts, 'THE DAILY'))).toEqual(['1']);
  });

  it('ignores accents in both the text and the query', () => {
    expect(ids(filterPodcasts(podcasts, 'tiesto'))).toEqual(['2']);
    expect(ids(filterPodcasts(podcasts, 'Tiësto'))).toEqual(['2']);
  });

  it('returns every podcast for an empty or blank query', () => {
    expect(filterPodcasts(podcasts, '')).toBe(podcasts);
    expect(filterPodcasts(podcasts, '   ')).toBe(podcasts);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterPodcasts(podcasts, 'zzz')).toEqual([]);
  });
});
