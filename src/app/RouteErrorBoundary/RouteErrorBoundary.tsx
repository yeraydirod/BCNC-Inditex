import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ErrorPage } from '@/shared/ui/ErrorPage';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';

/** What a route shows when its loader or render fails: "Not found" for a 404, else the error page. */
export function RouteErrorBoundary() {
  const error = useRouteError();
  return isRouteErrorResponse(error) && error.status === 404 ? <NotFoundPage /> : <ErrorPage />;
}
