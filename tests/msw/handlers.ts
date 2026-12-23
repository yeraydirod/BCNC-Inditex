import { http, HttpResponse } from 'msw';
import podcastLookup from '../fixtures/itunes/podcast-lookup.json';
import podcastLookupEmpty from '../fixtures/itunes/podcast-lookup-empty.json';
import topPodcasts from '../fixtures/itunes/top-podcasts.json';

/** The only podcast id the lookup fixture knows about (it is also the id used by the test brief). */
export const FIXTURE_PODCAST_ID = '934552872';

/**
 * Default handlers shared by every test, backed by real (trimmed) iTunes responses.
 * Feature tests add their own with `server.use`.
 */
export const handlers = [
  http.get('https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json', () =>
    HttpResponse.json(topPodcasts),
  ),
  http.get('https://itunes.apple.com/lookup', ({ request }) => {
    const id = new URL(request.url).searchParams.get('id');
    return HttpResponse.json(id === FIXTURE_PODCAST_ID ? podcastLookup : podcastLookupEmpty);
  }),
];
