import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { FIXTURE_PODCAST_ID } from '../msw/handlers';
import { server } from '../msw/server';

const TOP_PODCASTS_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const lookupUrl = (id: string) =>
  `https://itunes.apple.com/lookup?id=${id}&media=podcast&entity=podcastEpisode&limit=200`;

// Keeps the MSW wiring covered: every data-layer test relies on these handlers.
describe('MSW test server', () => {
  it('serves the real top 100 fixture by default', async () => {
    const response = await fetch(TOP_PODCASTS_URL);
    const body = (await response.json()) as { feed: { entry: unknown[] } };

    expect(body.feed.entry).toHaveLength(100);
  });

  it('serves the podcast lookup fixture for its id', async () => {
    const response = await fetch(lookupUrl(FIXTURE_PODCAST_ID));
    const body = (await response.json()) as { resultCount: number; results: unknown[] };

    expect(body.resultCount).toBe(21);
    expect(body.results).toHaveLength(21);
  });

  it('answers an unknown podcast id with an empty lookup', async () => {
    const response = await fetch(lookupUrl('1'));

    expect(await response.json()).toEqual({ resultCount: 0, results: [] });
  });

  it('lets a test override a handler for a single case', async () => {
    server.use(http.get(TOP_PODCASTS_URL, () => HttpResponse.json({ feed: { entry: [] } })));

    const response = await fetch(TOP_PODCASTS_URL);

    expect(await response.json()).toEqual({ feed: { entry: [] } });
  });

  it('fails the test when a request has no handler', async () => {
    await expect(fetch('https://unhandled.example.test/x')).rejects.toThrow();
  });
});
