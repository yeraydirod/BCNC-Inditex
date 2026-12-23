import { describe, expect, it } from 'vitest';
import { podcastLookupUrl, TOP_PODCASTS_URL } from './urls';

describe('iTunes URLs', () => {
  it('points at the top 100 feed of the music genre', () => {
    expect(TOP_PODCASTS_URL).toBe(
      'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json',
    );
  });

  it('builds the lookup URL asking for the maximum of 200 episodes', () => {
    expect(podcastLookupUrl('934552872')).toBe(
      'https://itunes.apple.com/lookup?id=934552872&media=podcast&entity=podcastEpisode&limit=200',
    );
  });

  it('encodes the id so it cannot alter the query', () => {
    expect(podcastLookupUrl('1&limit=5')).toContain('id=1%26limit%3D5&media=podcast');
  });
});
