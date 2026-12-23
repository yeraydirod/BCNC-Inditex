import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import podcastLookup from '../fixtures/itunes/podcast-lookup.json';
import { FIXTURE_PODCAST_ID } from '../msw/handlers';
import { server } from '../msw/server';
import { createDeferred } from '../utils/deferred';
import { renderApp } from '../utils/renderApp';

const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const LOOKUP_URL = 'https://itunes.apple.com/lookup';
const PODCAST_PATH = `/podcast/${FIXTURE_PODCAST_ID}`;

const [podcast, firstEpisode] = podcastLookup.results;
if (!podcast || !firstEpisode) {
  throw new Error('The lookup fixture has no episodes');
}
const DESCRIPTION_START = firstEpisode.description?.slice(0, 40);
if (!DESCRIPTION_START) {
  throw new Error('The first episode of the fixture has no description');
}
const EPISODE_PATH = `${PODCAST_PATH}/episode/${String(firstEpisode.trackId)}`;

/** The lookup fixture whose first episode is replaced by `changes` (id and title are kept). */
function lookupWith(changes: Record<string, unknown>) {
  const [, ...others] = podcastLookup.results.slice(1);
  return {
    resultCount: podcastLookup.resultCount,
    results: [podcast, { ...firstEpisode, ...changes }, ...others],
  };
}

const serveEpisode = (changes: Record<string, unknown>) => {
  server.use(http.get(LOOKUP_URL, () => HttpResponse.json(lookupWith(changes))));
};

let requests: string[];
let errorSpy: MockInstance<typeof console.error>;

const findTitle = () => screen.findByRole('heading', { level: 1, name: firstEpisode.trackName });

beforeEach(() => {
  requests = [];
  server.events.on('request:start', ({ request }) => {
    requests.push(request.url);
  });
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  server.events.removeAllListeners();
  vi.restoreAllMocks();
  Reflect.deleteProperty(window, 'hacked');
});

describe('episode detail view', () => {
  it('shows the sidebar, the title, the description and the audio player', async () => {
    renderApp({ initialEntries: [EPISODE_PATH] });

    await findTitle();
    expect(screen.getByRole('complementary')).toHaveTextContent('Switched on Pop');
    expect(screen.getByText(DESCRIPTION_START, { exact: false })).toBeVisible();
    const player = screen.getByLabelText(firstEpisode.trackName);
    expect(player.tagName).toBe('AUDIO');
    expect(player).toHaveAttribute('src', firstEpisode.episodeUrl);
    expect(player).toHaveAttribute('controls');
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('links the cover, the title and the author back to the podcast', async () => {
    const user = userEvent.setup();
    const { router } = renderApp({ initialEntries: [EPISODE_PATH] });
    await findTitle();

    const link = within(screen.getByRole('complementary')).getByRole('link');
    expect(link).toHaveAttribute('href', PODCAST_PATH);
    await user.click(link);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Switched on Pop' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(PODCAST_PATH);
  });

  describe('the description', () => {
    it('is interpreted as HTML, not shown as escaped text', async () => {
      serveEpisode({
        description:
          '<p>Sponsored by <strong>Vinyl Me Please</strong> and <a href="https://vmp.test/x">VMP</a></p>',
      });
      renderApp({ initialEntries: [EPISODE_PATH] });
      await findTitle();

      expect(screen.getByText('Vinyl Me Please').tagName).toBe('STRONG');
      expect(screen.queryByText(/<strong>/)).not.toBeInTheDocument();
    });

    it('opens its links in a new tab that cannot reach back to the page', async () => {
      serveEpisode({ description: '<p><a href="https://vmp.test/x">VMP</a></p>' });
      renderApp({ initialEntries: [EPISODE_PATH] });
      await findTitle();

      const link = screen.getByRole('link', { name: 'VMP' });
      expect(link).toHaveAttribute('href', 'https://vmp.test/x');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('cannot run code: scripts, handlers and javascript: links never reach the page', async () => {
      serveEpisode({
        description:
          '<p>safe text</p><script>window.hacked = true</script>' +
          '<img src="x" onerror="window.hacked = true">' +
          '<a href="javascript:window.hacked = true" onclick="window.hacked = true">trap</a>' +
          '<iframe src="https://evil.test"></iframe>',
      });
      const user = userEvent.setup();
      renderApp({ initialEntries: [EPISODE_PATH] });
      await findTitle();

      await user.click(screen.getByText('trap'));

      expect(screen.getByText('safe text')).toBeInTheDocument();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
      expect(screen.queryByTitle(/./)).not.toBeInTheDocument();
      expect(screen.getByText('trap')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'trap' })).not.toBeInTheDocument();
      expect(Reflect.get(window, 'hacked')).toBeUndefined();
    });
  });

  it('says there is no audio instead of showing a player', async () => {
    serveEpisode({ episodeUrl: undefined });
    renderApp({ initialEntries: [EPISODE_PATH] });
    await findTitle();

    expect(screen.getByText('No audio available for this episode')).toBeInTheDocument();
    expect(screen.queryByLabelText(firstEpisode.trackName)).not.toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it.each([
    ['an episode that is not among the downloaded ones', `${PODCAST_PATH}/episode/1`],
    ['a podcast outside the top list', '/podcast/123/episode/456'],
  ])('shows "Not found" for %s, without console noise', async (_name, path) => {
    renderApp({ initialEntries: [path] });

    expect(await screen.findByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('shows the error page and logs once when the lookup fails', async () => {
    server.use(http.get(LOOKUP_URL, () => new HttpResponse(null, { status: 500 })));
    renderApp({ initialEntries: [EPISODE_PATH] });

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it('walks list → podcast → episode → podcast without repeating any request', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('link', { name: /Switched on Pop/ }));
    await user.click(await screen.findByRole('link', { name: firstEpisode.trackName }));
    await findTitle();

    await user.click(within(screen.getByRole('complementary')).getByRole('link'));
    await screen.findByRole('heading', { level: 1, name: 'Switched on Pop' });

    expect(requests.filter((url) => url === TOP_URL)).toHaveLength(1);
    expect(requests.filter((url) => url.startsWith(LOOKUP_URL))).toHaveLength(1);
    expect(requests).toHaveLength(2);
  });

  it('keeps the header indicator on while the first download is pending', async () => {
    const release = createDeferred<null>();
    server.use(
      http.get(LOOKUP_URL, async () => {
        await release.promise;
        return HttpResponse.json(podcastLookup);
      }),
    );
    renderApp({ initialEntries: [EPISODE_PATH] });

    expect(await screen.findByRole('status')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1, name: firstEpisode.trackName })).toBeNull();

    release.resolve(null);
    await findTitle();
  });
});
