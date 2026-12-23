import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RouteObject } from 'react-router';
import { describe, expect, it } from 'vitest';
import podcastLookup from '../fixtures/itunes/podcast-lookup.json';
import { FIXTURE_PODCAST_ID } from '../msw/handlers';
import { createDeferred } from '@tests/utils/deferred';
import { renderApp } from '@tests/utils/renderApp';

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });
const findHeading = (name: string) => screen.findByRole('heading', { level: 1, name });

/** The only podcast of the top-100 fixture that the lookup fixture knows: "Switched on Pop". */
const PODCAST = { title: 'Switched on Pop', href: `/podcast/${FIXTURE_PODCAST_ID}` } as const;
const FIRST_EPISODE = podcastLookup.results[1];
if (!FIRST_EPISODE) {
  throw new Error('The lookup fixture has no episodes');
}
const EPISODE_LINK = { name: FIRST_EPISODE.trackName, id: String(FIRST_EPISODE.trackId) };

/** Copies a route tree making the loader of the route at `path` wait for `gate` first. */
function withGatedLoader(route: RouteObject, path: string, gate: Promise<unknown>): RouteObject {
  if (route.index) {
    return route;
  }
  const children = route.children?.map((child) => withGatedLoader(child, path, gate));
  const original = route.loader;
  const gated =
    route.path === path && typeof original === 'function'
      ? {
          loader: async (...args: Parameters<typeof original>) => {
            await gate;
            return original(...args);
          },
        }
      : {};
  return { ...route, ...gated, ...(children ? { children } : {}) };
}

describe('navigation (real routes)', () => {
  it.each([
    ['/', 'Podcasts'],
    [PODCAST.href, PODCAST.title],
    [`${PODCAST.href}/episode/${EPISODE_LINK.id}`, EPISODE_LINK.name],
  ])('renders %s inside the application layout', async (path, title) => {
    renderApp({ initialEntries: [path] });

    expect(await findHeading(title)).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Podcaster' }),
    ).toBeVisible();
  });

  it('walks the whole flow from the list, then returns home through the title', async () => {
    const user = userEvent.setup();
    const { router } = renderApp();

    await user.click(await screen.findByRole('link', { name: new RegExp(PODCAST.title) }));
    expect(await findHeading(PODCAST.title)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(PODCAST.href);

    await user.click(screen.getByRole('link', { name: EPISODE_LINK.name }));
    expect(await findHeading(EPISODE_LINK.name)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`${PODCAST.href}/episode/${EPISODE_LINK.id}`);

    await user.click(screen.getByRole('link', { name: new RegExp(PODCAST.title, 'i') }));
    expect(await findHeading(PODCAST.title)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Podcaster' }));
    expect(await findHeading('Podcasts')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('shows "Not found" for an unknown URL and GO HOME leads back to the home page', async () => {
    const user = userEvent.setup();
    renderApp({ initialEntries: ['/nada-por-aqui'] });

    expect(await findHeading('404')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();

    await user.click(screen.getByRole('link', { name: 'GO HOME' }));

    expect(await findHeading('Podcasts')).toBeInTheDocument();
  });

  it('works under a basename such as the GitHub Pages one', async () => {
    const user = userEvent.setup();
    const { router } = renderApp({
      basename: '/BCNC-Inditex/',
      initialEntries: [`/BCNC-Inditex${PODCAST.href}`],
    });

    expect(await findHeading(PODCAST.title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute(
      'href',
      '/BCNC-Inditex/',
    );

    await user.click(screen.getByRole('link', { name: EPISODE_LINK.name }));

    expect(await findHeading(EPISODE_LINK.name)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(
      `/BCNC-Inditex${PODCAST.href}/episode/${EPISODE_LINK.id}`,
    );
  });

  it('shows the navigation indicator while the next view is loading and hides it afterwards', async () => {
    const user = userEvent.setup();
    const gate = createDeferred<null>();
    renderApp({
      transformRoutes: (routes) =>
        routes.map((route) => withGatedLoader(route, '/podcast/:podcastId', gate.promise)),
    });
    await screen.findByRole('link', { name: new RegExp(PODCAST.title) });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('link', { name: new RegExp(PODCAST.title) }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });
    expect(heading('Podcasts')).toBeInTheDocument();

    await act(async () => {
      gate.resolve(null);
      await Promise.resolve();
    });

    expect(await findHeading(PODCAST.title)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
  });
});
