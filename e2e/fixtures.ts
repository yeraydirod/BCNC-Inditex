import type { Page } from '@playwright/test';
import topPodcasts from '../tests/fixtures/itunes/top-podcasts.json' with { type: 'json' };

export const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';

/** The first card of the fixture, used to walk into a detail view. */
export const FIRST_PODCAST = { title: 'The Joe Budden Podcast', id: '1535809341' } as const;

/**
 * Answers the iTunes top-100 request with the recorded fixture, so the suite does not depend on
 * the network or on the ever-changing real chart. The real flow is checked by hand.
 */
export async function mockItunes(page: Page): Promise<void> {
  await page.route(TOP_URL, (route) => route.fulfill({ json: topPodcasts }));
}
