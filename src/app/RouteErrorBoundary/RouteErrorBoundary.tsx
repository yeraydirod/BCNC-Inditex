import { isRouteErrorResponse, useRouteError } from 'react-router';
import { EpisodeNotFoundError, PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { ErrorPage } from '@/shared/ui/ErrorPage';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';

function isNotFound(error: unknown): boolean {
  return (
    (isRouteErrorResponse(error) && error.status === 404) ||
    error instanceof PodcastNotFoundError ||
    error instanceof EpisodeNotFoundError
  );
}

/** What a route shows when its loader or render fails: "Not found" if nothing exists there, else the error page. */
export function RouteErrorBoundary() {
  return isNotFound(useRouteError()) ? <NotFoundPage /> : <ErrorPage />;
}
