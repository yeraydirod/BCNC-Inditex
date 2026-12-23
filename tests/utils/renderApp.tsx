import { render, type RenderResult } from '@testing-library/react';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '@/app/AppProviders';
import { createAppDependencies } from '@/app/createAppDependencies';
import { createRoutes, type RoutesDependencies } from '@/app/routes';

interface RenderAppOptions {
  /** Defaults to the real wiring with the cache kept in memory, talking to MSW. */
  readonly dependencies?: RoutesDependencies;
  readonly initialEntries?: readonly string[];
  readonly basename?: string;
  /** Lets a test adapt the real route table, for example to slow a loader down. */
  readonly transformRoutes?: (routes: RouteObject[]) => RouteObject[];
}

type RenderAppResult = RenderResult & {
  readonly router: ReturnType<typeof createMemoryRouter>;
  readonly dependencies: RoutesDependencies;
};

/** Mounts the application's real routes inside its real providers, with an in-memory router. */
export function renderApp({
  dependencies = createAppDependencies(null),
  initialEntries = ['/'],
  basename,
  transformRoutes = (routes) => routes,
}: RenderAppOptions = {}): RenderAppResult {
  const router = createMemoryRouter(transformRoutes(createRoutes(dependencies)), {
    initialEntries: [...initialEntries],
    ...(basename === undefined ? {} : { basename }),
  });

  return {
    router,
    dependencies,
    ...render(
      <AppProviders {...dependencies}>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  };
}
