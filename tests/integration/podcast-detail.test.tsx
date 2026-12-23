import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import podcastLookup from '../fixtures/itunes/podcast-lookup.json';
import topPodcasts from '../fixtures/itunes/top-podcasts.json';
import { FIXTURE_PODCAST_ID } from '../msw/handlers';
import { server } from '../msw/server';
import { createDeferred } from '../utils/deferred';
import { renderApp } from '../utils/renderApp';

const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';
const LOOKUP_URL = 'https://itunes.apple.com/lookup';
const DETAIL = `/podcast/${FIXTURE_PODCAST_ID}`;

const listed = topPodcasts.feed.entry.find(
  (entry) => entry.id.attributes['im:id'] === FIXTURE_PODCAST_ID,
);
const [podcast, firstEpisode] = podcastLookup.results;
if (!listed || !podcast || !firstEpisode) {
  throw new Error('The fixtures do not contain the expected podcast');
}

/** The lookup fixture with `count` episodes named "Episode 1" … "Episode N" and unique ids. */
function lookupWithEpisodes(count: number) {
  const template = firstEpisode;
  const episodes = Array.from({ length: count }, (_, index) => ({
    ...template,
    trackId: 9_000_000 + index,
    trackName: `Episode ${String(index + 1)}`,
  }));
  return { resultCount: count + 1, results: [podcast, ...episodes] };
}

let requests: string[];
let errorSpy: MockInstance<typeof console.error>;

const findTitle = () => screen.findByRole('heading', { level: 1, name: 'Switched on Pop' });
const episodeLink = (n: number) => screen.queryByRole('link', { name: `Episode ${String(n)}` });
/** Waits for an episode: moving between pages is a navigation, so the table changes a moment later. */
const findEpisode = (n: number) => screen.findByRole('link', { name: `Episode ${String(n)}` });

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
});

describe('podcast detail view', () => {
  it('shows the sidebar, the total of episodes and the table with date and duration formats', async () => {
    renderApp({ initialEntries: [DETAIL] });

    await findTitle();
    expect(screen.getByText(`by ${listed['im:artist'].label}`)).toBeInTheDocument();
    expect(screen.getByText(listed.summary.label)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Episodes: 567' })).toBeInTheDocument();
    const [, firstRow] = within(screen.getByRole('table')).getAllByRole('row');
    if (!firstRow) {
      throw new Error('The table has no episode rows');
    }
    const cells = within(firstRow).getAllByRole('cell');
    expect(cells.map((cell) => cell.textContent)).toEqual([
      firstEpisode.trackName,
      '22/12/2026',
      '50:39',
    ]);
    expect(screen.getByText('Showing the 20 most recent episodes')).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('navigates to the episode when its title is pressed', async () => {
    const user = userEvent.setup();
    const { router } = renderApp({ initialEntries: [DETAIL] });
    await findTitle();

    await user.click(screen.getByRole('link', { name: firstEpisode.trackName }));

    expect(
      await screen.findByRole('heading', { level: 1, name: firstEpisode.trackName }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(
      `${DETAIL}/episode/${String(firstEpisode.trackId)}`,
    );
  });

  describe('pagination', () => {
    beforeEach(() => {
      server.use(http.get(LOOKUP_URL, () => HttpResponse.json(lookupWithEpisodes(45))));
    });

    it('lists the episodes 20 per page and keeps the page in the URL', async () => {
      const user = userEvent.setup();
      const { router } = renderApp({ initialEntries: [DETAIL] });
      await findTitle();
      expect(episodeLink(1)).toBeInTheDocument();
      expect(episodeLink(20)).toBeInTheDocument();
      expect(episodeLink(21)).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );

      await user.click(screen.getByRole('link', { name: 'Next page' }));

      expect(await findEpisode(21)).toBeInTheDocument();
      expect(router.state.location.search).toBe('?page=2');
      expect(episodeLink(40)).toBeInTheDocument();
      expect(episodeLink(20)).not.toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Page 3' }));

      expect(await findEpisode(41)).toBeInTheDocument();
      expect(router.state.location.search).toBe('?page=3');
      expect(episodeLink(45)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('goes back to the previous page with the back button', async () => {
      const user = userEvent.setup();
      const { router } = renderApp({ initialEntries: [DETAIL] });
      await findTitle();
      await user.click(screen.getByRole('link', { name: 'Next page' }));
      expect(await findEpisode(21)).toBeInTheDocument();

      await act(async () => {
        await router.navigate(-1);
      });

      expect(await findEpisode(1)).toBeInTheDocument();
      expect(episodeLink(21)).not.toBeInTheDocument();
    });

    it('opens directly on the page of the URL', async () => {
      renderApp({ initialEntries: [`${DETAIL}?page=2`] });

      await findTitle();

      expect(episodeLink(21)).toBeInTheDocument();
      expect(episodeLink(1)).not.toBeInTheDocument();
      expect(screen.getByText('2')).toHaveAttribute('aria-current', 'page');
    });

    it('corrects a page out of range to the last one and an invalid page to the first', async () => {
      const { unmount } = renderApp({ initialEntries: [`${DETAIL}?page=99`] });
      await findTitle();
      expect(episodeLink(45)).toBeInTheDocument();
      expect(episodeLink(1)).not.toBeInTheDocument();
      unmount();

      renderApp({ initialEntries: [`${DETAIL}?page=abc`] });
      await findTitle();
      expect(episodeLink(1)).toBeInTheDocument();
    });
  });

  it('shows "Not found" for a podcast outside the top list, without console noise', async () => {
    renderApp({ initialEntries: ['/podcast/123'] });

    expect(await screen.findByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('shows the error page and logs once when the lookup fails', async () => {
    server.use(http.get(LOOKUP_URL, () => new HttpResponse(null, { status: 500 })));
    renderApp({ initialEntries: [DETAIL] });

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[0]).toMatch(/Query \["podcasts","episodes","\d+"\] failed/);
  });

  it('only asks for the lookup when the list is already cached, and never twice', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('link', { name: /Switched on Pop/ }));
    await findTitle();
    expect(requests.filter((url) => url === TOP_URL)).toHaveLength(1);
    expect(requests.filter((url) => url.startsWith(LOOKUP_URL))).toHaveLength(1);

    await user.click(screen.getByRole('link', { name: 'Podcaster' }));
    await user.click(await screen.findByRole('link', { name: /Switched on Pop/ }));
    await findTitle();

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
    renderApp({ initialEntries: [DETAIL] });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    await act(async () => {
      release.resolve(null);
      await Promise.resolve();
    });

    await findTitle();
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
  });
});
