import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EpisodeNotFoundError, PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { renderRoutes } from '@tests/utils/renderWithRouter';
import { RouteErrorBoundary } from './RouteErrorBoundary';

/** A loader that rejects the way the router's own helpers do: by throwing a Response. */
function throwResponse(status: number): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- a Response is the router's contract
  throw new Response(null, { status });
}

function renderFailing(loader: () => never) {
  return renderRoutes([
    { path: '/', loader, element: <p>page</p>, errorElement: <RouteErrorBoundary /> },
  ]);
}

describe('RouteErrorBoundary', () => {
  it('shows "Not found" for a 404 response', async () => {
    renderFailing(() => {
      throwResponse(404);
    });

    expect(await screen.findByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
  });

  it('shows the error page for any other failure', async () => {
    renderFailing(() => {
      throw new Error('boom');
    });

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
  });

  it('shows the error page for a response that is not a 404', async () => {
    renderFailing(() => {
      throwResponse(500);
    });

    expect(await screen.findByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
  });

  it.each([
    ['a podcast', new PodcastNotFoundError('1')],
    ['an episode', new EpisodeNotFoundError('1', '2')],
  ])('shows "Not found" when %s does not exist', async (_name, error) => {
    renderFailing(() => {
      throw error;
    });

    expect(await screen.findByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
  });
});
