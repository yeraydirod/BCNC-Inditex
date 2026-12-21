import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';

interface RenderWithRouterOptions {
  /** Initial history entries, as full pathnames (including the basename). */
  readonly initialEntries?: readonly string[];
  readonly basename?: string;
  /** Full route tree. When omitted, `ui` is rendered for every path. */
  readonly routes?: RouteObject[];
}

type RenderWithRouterResult = RenderResult & {
  readonly router: ReturnType<typeof createMemoryRouter>;
};

/**
 * Renders `ui` inside a real data router kept in memory, so components that use
 * links, params or `useNavigation` behave exactly as they do in the application.
 */
export function renderWithRouter(
  ui: ReactElement,
  { initialEntries = ['/'], basename, routes }: RenderWithRouterOptions = {},
): RenderWithRouterResult {
  const router = createMemoryRouter(routes ?? [{ path: '*', element: ui }], {
    initialEntries: [...initialEntries],
    ...(basename === undefined ? {} : { basename }),
  });

  return { router, ...render(<RouterProvider router={router} />) };
}
