import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RouteObject } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from '@/app/routes';
import { createDeferred } from '@tests/utils/deferred';
import { renderRoutes } from '@tests/utils/renderWithRouter';

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });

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
  ])('renders %s inside the application layout', (path, title) => {
    renderRoutes(routes, { initialEntries: [path] });

    expect(heading(title)).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'Podcaster' }),
    ).toBeVisible();
  });

  it('walks the whole flow with the provisional links, then returns home through the title', async () => {
    const user = userEvent.setup();
    const { router } = renderRoutes(routes);

    await user.click(screen.getByRole('link', { name: /sample podcast/i }));
    expect(heading('Podcast detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/podcast/934552872');

    await user.click(screen.getByRole('link', { name: /sample episode/i }));
    expect(heading('Episode detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/podcast/934552872/episode/1');

    await user.click(screen.getByRole('link', { name: /back to the podcast/i }));
    expect(heading('Podcast detail')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Podcaster' }));
    expect(heading('Podcasts')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('shows "Not found" for an unknown URL and GO HOME leads back to the home page', async () => {
    const user = userEvent.setup();
    renderRoutes(routes, { initialEntries: ['/nada-por-aqui'] });

    expect(heading('404')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeVisible();

    await user.click(screen.getByRole('link', { name: 'GO HOME' }));

    expect(heading('Podcasts')).toBeInTheDocument();
  });

  it('works under a basename such as the GitHub Pages one', async () => {
    const user = userEvent.setup();
    const { router } = renderRoutes(routes, {
      basename: '/BCNC-Inditex/',
      initialEntries: ['/BCNC-Inditex/podcast/123'],
    });

    expect(heading('Podcast detail')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute(
      'href',
      '/BCNC-Inditex/',
    );

    await user.click(screen.getByRole('link', { name: /sample episode/i }));

    expect(heading('Episode detail')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/BCNC-Inditex/podcast/123/episode/1');
  });

  it('shows the navigation indicator while the next view is loading and hides it afterwards', async () => {
    const user = userEvent.setup();
    const loader = createDeferred<null>();
    renderRoutes(
      routes.map((route) => withLoader(route, '/podcast/:podcastId', () => loader.promise)),
    );
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('link', { name: /sample podcast/i }));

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
