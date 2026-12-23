import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { createAppDependencies } from '@/app/createAppDependencies';
import { buildPodcastDetail } from '@/modules/podcasts/application/buildPodcastDetail';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import {
  podcastEpisodesQuery,
  topPodcastsQuery,
} from '@/modules/podcasts/ui/queries/podcastQueries';
import { CACHE_PREFIX, DAY_MS } from '@/shared/infrastructure/persistedCache/cacheConfig';
import { HttpError } from '@/shared/infrastructure/httpClient';
import { FIXTURE_PODCAST_ID } from '../msw/handlers';
import { server } from '../msw/server';

const TOP_KEY = `${CACHE_PREFIX}-["podcasts","top"]`;
const episodesKey = (id: string) => `${CACHE_PREFIX}-["podcasts","episodes","${id}"]`;
const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';

let requests: string[];
let errorSpy: MockInstance<typeof console.error>;

/** Each call is a fresh page load: a new `QueryClient` over the same `localStorage`. */
const reload = () => createAppDependencies(localStorage);
type Deps = ReturnType<typeof reload>;

const loadTop = ({ queryClient, repository }: Deps) =>
  queryClient.query(topPodcastsQuery(repository));
const loadEpisodes = ({ queryClient, repository }: Deps, id = FIXTURE_PODCAST_ID) =>
  queryClient.query(podcastEpisodesQuery(repository, id));
const persisted = (key: string) =>
  waitFor(() => {
    expect(localStorage.getItem(key)).not.toBeNull();
  });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  localStorage.clear();
  requests = [];
  server.events.on('request:start', ({ request }) => {
    requests.push(request.url);
  });
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(async () => {
  // The library does not await the writes to localStorage. Let the pending ones land so that
  // they cannot leak into the next test.
  await new Promise((resolve) => setTimeout(resolve, 25));
  server.events.removeAllListeners();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('data layer: 24-hour cache', () => {
  it('goes to the network once and then serves the same page load from memory', async () => {
    const deps = reload();

    const first = await loadTop(deps);
    const second = await loadTop(deps);

    expect(first).toHaveLength(100);
    expect(second).toBe(first);
    expect(requests).toEqual([TOP_URL]);
  });

  it('does not go to the network again after a reload', async () => {
    await loadTop(reload());
    await persisted(TOP_KEY);

    const afterReload = await loadTop(reload());

    expect(afterReload).toHaveLength(100);
    expect(requests).toHaveLength(1);
  });

  it('asks again once 24 hours have passed since the last download', async () => {
    await loadTop(reload());
    await persisted(TOP_KEY);

    vi.setSystemTime(Date.now() + DAY_MS - 60_000);
    await loadTop(reload());
    expect(requests).toHaveLength(1);

    vi.setSystemTime(Date.now() + 120_000);
    await loadTop(reload());
    expect(requests).toHaveLength(2);
  });

  it('stores the list and every podcast detail under different keys', async () => {
    const deps = reload();

    await loadTop(deps);
    await loadEpisodes(deps);

    await persisted(TOP_KEY);
    await persisted(episodesKey(FIXTURE_PODCAST_ID));
    expect(Object.keys(localStorage).toSorted()).toEqual(
      [TOP_KEY, episodesKey(FIXTURE_PODCAST_ID)].toSorted(),
    );
  });

  it('purges expired entries when the app starts', async () => {
    await loadTop(reload());
    await persisted(TOP_KEY);

    vi.setSystemTime(Date.now() + DAY_MS + 60_000);
    reload();

    await waitFor(() => {
      expect(localStorage.getItem(TOP_KEY)).toBeNull();
    });
  });
});

describe('data layer: podcast detail', () => {
  it('on a direct visit downloads the list and the lookup, and joins them', async () => {
    const deps = reload();

    const podcasts = await loadTop(deps);
    const detail = buildPodcastDetail(podcasts, FIXTURE_PODCAST_ID, await loadEpisodes(deps));

    expect(requests).toHaveLength(2);
    expect(detail).toMatchObject({ id: FIXTURE_PODCAST_ID, episodeCount: 567 });
    expect(detail.episodes).toHaveLength(20);
  });

  it('with the list already cached, only the lookup is requested', async () => {
    await loadTop(reload());
    await persisted(TOP_KEY);
    requests = [];

    const deps = reload();
    const podcasts = await loadTop(deps);
    const detail = buildPodcastDetail(podcasts, FIXTURE_PODCAST_ID, await loadEpisodes(deps));

    expect(requests).toEqual([
      'https://itunes.apple.com/lookup?id=934552872&media=podcast&entity=podcastEpisode&limit=200',
    ]);
    expect(detail.title).toBe('Switched on Pop');
  });

  it('rejects with PodcastNotFoundError for an id iTunes does not know, logs nothing and caches nothing', async () => {
    await expect(loadEpisodes(reload(), '1')).rejects.toThrow(PodcastNotFoundError);

    // An unknown podcast is an expected outcome, not a failure, so it is not logged.
    expect(errorSpy).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
  });
});

describe('data layer: failures', () => {
  it('does not retry a failed request, does not persist it and logs message and stack', async () => {
    server.use(http.get(TOP_URL, () => new HttpResponse(null, { status: 500 })));

    await expect(loadTop(reload())).rejects.toThrow(HttpError);

    expect(requests).toHaveLength(1);
    expect(localStorage.length).toBe(0);
    expect(errorSpy).toHaveBeenCalledOnce();
    const [message, error] = errorSpy.mock.calls[0] as [string, HttpError];
    expect(message).toBe(`Query ["podcasts","top"] failed: ${error.message}`);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.stack).toContain('HttpError');
  });

  it('keeps working from memory when the quota is full, and logs it', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const deps = reload();

    await expect(loadTop(deps)).resolves.toHaveLength(100);
    await loadTop(deps);

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith(
        `Could not persist "${TOP_KEY}" in localStorage; it stays in memory only`,
        expect.any(DOMException),
      );
    });
    expect(requests).toHaveLength(1);
  });

  it('discards a corrupted entry, logs it and downloads the data again', async () => {
    localStorage.setItem(TOP_KEY, '{broken');

    await expect(loadTop(reload())).resolves.toHaveLength(100);

    expect(requests).toHaveLength(1);
    expect(errorSpy).toHaveBeenCalledWith(
      'Discarding a corrupted cache entry from localStorage',
      expect.any(SyntaxError),
    );
  });

  it('works without localStorage', async () => {
    const deps = createAppDependencies(null);

    await expect(loadTop(deps)).resolves.toHaveLength(100);
    await expect(loadTop(deps)).resolves.toHaveLength(100);

    expect(requests).toHaveLength(1);
  });
});
