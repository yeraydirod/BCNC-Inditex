import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';

interface RenderRoutesOptions {
  /** Initial history entries, as full pathnames (including the basename). */
  readonly initialEntries?: readonly string[];
  readonly basename?: string;
}

interface RenderWithRouterOptions extends RenderRoutesOptions {
  /** Full route tree. When omitted, `ui` is rendered for every path. */
  readonly routes?: RouteObject[];
}

type RenderRoutesResult = RenderResult & {
  readonly router: ReturnType<typeof createMemoryRouter>;
};

/** Renders a route tree inside a real data router kept in memory. */
export function renderRoutes(
  routes: RouteObject[],
  { initialEntries = ['/'], basename }: RenderRoutesOptions = {},
): RenderRoutesResult {
  const router = createMemoryRouter(routes, {
    initialEntries: [...initialEntries],
    ...(basename === undefined ? {} : { basename }),
  });

  return { router, ...render(<RouterProvider router={router} />) };
}

/**
 * Renders `ui` inside a real data router kept in memory, so components that use
 * links, params or `useNavigation` behave exactly as they do in the application.
 */
export function renderWithRouter(
  ui: ReactElement,
  { routes, ...options }: RenderWithRouterOptions = {},
): RenderRoutesResult {
  return renderRoutes(routes ?? [{ path: '*', element: ui }], options);
}
