import { createBrowserRouter } from 'react-router';
import { createRoutes, type RoutesDependencies } from './routes';

/**
 * Creates the browser router. `basename` is the path the app is served from (Vite's
 * `BASE_URL`): "/" locally and, for example, "/BCNC-Inditex/" on GitHub Pages.
 */
export function createAppRouter(
  basename: string,
  dependencies: RoutesDependencies,
): ReturnType<typeof createBrowserRouter> {
  if (!basename.startsWith('/')) {
    throw new Error(
      `The router basename must start with "/" but received ${JSON.stringify(basename)}. ` +
        'A relative Vite `base` (such as "./") cannot be used with the router.',
    );
  }

  return createBrowserRouter(createRoutes(dependencies), { basename });
}
