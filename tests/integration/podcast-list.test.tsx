import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import topPodcasts from '../fixtures/itunes/top-podcasts.json';
import { server } from '../msw/server';
import { createDeferred } from '../utils/deferred';
import { renderApp } from '../utils/renderApp';

const TOP_URL = 'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';

let requests: string[];
let errorSpy: MockInstance<typeof console.error>;

const filterBox = () => screen.findByRole('textbox', { name: 'Filter podcasts' });
const cards = () => within(screen.getByRole('list')).getAllByRole('listitem');
const badge = (count: number) => screen.getByText(String(count));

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

describe('podcast list view', () => {
  it('renders the 100 podcasts as cards that link to their detail', async () => {
    renderApp();

    await filterBox();

    expect(cards()).toHaveLength(100);
    expect(badge(100)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /The Joe Budden Podcast/ })).toHaveAttribute(
      'href',
      '/podcast/1535809341',
    );
    expect(requests).toEqual([TOP_URL]);
  });

  it('filters immediately by title and by author, and the badge follows', async () => {
    const user = userEvent.setup();
    renderApp();
    const input = await filterBox();

    await user.type(input, 'joe budden');
    expect(cards()).toHaveLength(1);
    expect(badge(1)).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'iheartpodcasts');
    const byAuthor = cards().length;
    expect(byAuthor).toBeGreaterThan(1);
    expect(byAuthor).toBeLessThan(100);
    expect(badge(byAuthor)).toBeInTheDocument();

    await user.clear(input);
    expect(cards()).toHaveLength(100);
    expect(badge(100)).toBeInTheDocument();
  });

  it('ignores accents: "tiesto" finds Tiësto', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(await filterBox(), 'tiesto');

    expect(screen.getByRole('link', { name: /PRISMATIC/ })).toBeInTheDocument();
  });

  it('says there is no data when iTunes answers with an empty list', async () => {
    server.use(http.get(TOP_URL, () => HttpResponse.json({ feed: { entry: [] } })));
    renderApp();

    expect(await screen.findByText('No data')).toBeInTheDocument();
    expect(badge(0)).toBeInTheDocument();
  });

  it('says nothing matches when the filter finds no podcast', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(await filterBox(), 'zzzzzz');

    expect(screen.getByText('No podcasts match your search')).toBeInTheDocument();
    expect(badge(0)).toBeInTheDocument();
  });

  it('shows the error page inside the layout, logs once, and GO HOME tries again', async () => {
    const user = userEvent.setup();
    server.use(http.get(TOP_URL, () => new HttpResponse(null, { status: 500 }), { once: true }));
    renderApp();

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[0]).toMatch(/Query \["podcasts","top"\] failed/);

    await user.click(screen.getByRole('link', { name: 'GO HOME' }));

    expect(await filterBox()).toBeInTheDocument();
    expect(cards()).toHaveLength(100);
    expect(requests).toHaveLength(2);
  });

  it('keeps the filter with the back button and clears it when returning through the title', async () => {
    const user = userEvent.setup();
    const { router } = renderApp();
    await user.type(await filterBox(), 'switched on');
    await user.click(screen.getByRole('link', { name: /Switched on Pop/ }));
    await screen.findByRole('heading', { level: 1, name: 'Switched on Pop' });

    await act(async () => {
      await router.navigate(-1);
    });
    expect(await filterBox()).toHaveValue('switched on');

    await user.click(screen.getByRole('link', { name: /Switched on Pop/ }));
    await screen.findByRole('heading', { level: 1, name: 'Switched on Pop' });
    await user.click(screen.getByRole('link', { name: 'Podcaster' }));

    expect(await filterBox()).toHaveValue('');
    expect(cards()).toHaveLength(100);
  });

  it('does not download the list again when coming back to it', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('link', { name: /Switched on Pop/ }));
    await screen.findByRole('heading', { level: 1, name: 'Switched on Pop' });

    await user.click(screen.getByRole('link', { name: 'Podcaster' }));

    expect(await filterBox()).toBeInTheDocument();
    expect(requests.filter((url) => url === TOP_URL)).toHaveLength(1);
  });

  it('keeps the header indicator on while the first download is pending', async () => {
    const release = createDeferred<null>();
    server.use(
      http.get(TOP_URL, async () => {
        await release.promise;
        return HttpResponse.json(topPodcasts);
      }),
    );
    renderApp();

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    await act(async () => {
      release.resolve(null);
      await Promise.resolve();
    });

    expect(await filterBox()).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
  });
});
