import type { Page } from '@playwright/test';
import podcastLookup from '../tests/fixtures/itunes/podcast-lookup.json' with { type: 'json' };
import podcastLookupEmpty from '../tests/fixtures/itunes/podcast-lookup-empty.json' with { type: 'json' };
import topPodcasts from '../tests/fixtures/itunes/top-podcasts.json' with { type: 'json' };

export const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
export const LOOKUP_URL = 'https://itunes.apple.com/lookup**';

/** The only podcast of the top-100 fixture that the lookup fixture knows. */
export const PODCAST = { title: 'Switched on Pop', id: '934552872' } as const;

const [podcast, firstEpisode] = podcastLookup.results;
if (!podcast || !firstEpisode) {
  throw new Error('The lookup fixture has no podcast and episodes');
}
export const FIRST_EPISODE = { title: firstEpisode.trackName, id: String(firstEpisode.trackId) };

/** The lookup fixture with `count` episodes named "Episode 1" … "Episode N". */
function lookupWithEpisodes(count: number) {
  const episodes = Array.from({ length: count }, (_, index) => ({
    ...firstEpisode,
    trackId: 9_000_000 + index,
    trackName: `Episode ${String(index + 1)}`,
  }));
  return { resultCount: count + 1, results: [podcast, ...episodes] };
}

/** Replaces fields of the first episode (e.g. its description) to try other kinds of content. */
type EpisodeChanges = Readonly<Record<string, unknown>>;

interface MockOptions {
  /** Changes applied to the first episode of the fixture. */
  readonly firstEpisode?: EpisodeChanges;
  /** Serve this many generated episodes instead of the 20 of the fixture (to try pagination). */
  readonly episodes?: number;
}

/**
 * Answers the iTunes requests with the recorded fixtures, so the suite does not depend on the
 * network or on the ever-changing real chart. The real flow is checked by hand.
 */
export async function mockItunes(
  page: Page,
  { episodes, firstEpisode: changes }: MockOptions = {},
): Promise<void> {
  await page.route(TOP_URL, (route) => route.fulfill({ json: topPodcasts }));
  await page.route(LOOKUP_URL, (route) => {
    const id = new URL(route.request().url()).searchParams.get('id');
    if (id !== PODCAST.id) {
      return route.fulfill({ json: podcastLookupEmpty });
    }
    if (episodes !== undefined) {
      return route.fulfill({ json: lookupWithEpisodes(episodes) });
    }
    const [, ...rest] = podcastLookup.results.slice(1);
    return route.fulfill({
      json: { ...podcastLookup, results: [podcast, { ...firstEpisode, ...changes }, ...rest] },
    });
  });
}
