import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RouteObject } from 'react-router';
import { describe, expect, it } from 'vitest';
import { createDeferred } from '@tests/utils/deferred';
import { renderApp } from '@tests/utils/renderApp';

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });
const findHeading = (name: string) => screen.findByRole('heading', { level: 1, name });

/** The first card of the iTunes fixture. */
const FIRST_CARD = { name: /The Joe Budden Podcast/, href: '/podcast/1535809341' } as const;

/** Copies a route tree adding `loader` to the route whose path is `path`. */
function withLoader(route: RouteObject, path: string, loader: () => Promise<null>): RouteObject {
  if (route.index) {
    return route;
  }
  const children = route.children?.map((child) => withLoader(child, path, loader));
  return {
    ...route,
    ...(route.path === path ? { loader } : {}),
    ...(children ? { children } : {}),
  };
}

describe('navigation (real routes)', () => {
  it.each([
    ['/', 'Podcasts'],
    ['/podcast/123', 'Podcast detail'],
    ['/podcast/123/episode/456', 'Episode detail'],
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

    await user.click(await screen.findByRole('link', { name: FIRST_CARD.name }));
    expect(await findHeading('Podcast detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(FIRST_CARD.href);

    await user.click(screen.getByRole('link', { name: /sample episode/i }));
    expect(await findHeading('Episode detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`${FIRST_CARD.href}/episode/1`);

    await user.click(screen.getByRole('link', { name: /back to the podcast/i }));
    expect(await findHeading('Podcast detail')).toBeInTheDocument();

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
      initialEntries: ['/BCNC-Inditex/podcast/123'],
    });

    expect(await findHeading('Podcast detail')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute(
      'href',
      '/BCNC-Inditex/',
    );

    await user.click(screen.getByRole('link', { name: /sample episode/i }));

    expect(await findHeading('Episode detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/BCNC-Inditex/podcast/123/episode/1');
  });

  it('shows the navigation indicator while the next view is loading and hides it afterwards', async () => {
    const user = userEvent.setup();
    const loader = createDeferred<null>();
    renderApp({
      transformRoutes: (routes) =>
        routes.map((route) => withLoader(route, '/podcast/:podcastId', () => loader.promise)),
    });
    await screen.findByRole('link', { name: FIRST_CARD.name });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('link', { name: FIRST_CARD.name }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });
    expect(heading('Podcasts')).toBeInTheDocument();

    await act(async () => {
      loader.resolve(null);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
    expect(heading('Podcast detail')).toBeInTheDocument();
  });
});
