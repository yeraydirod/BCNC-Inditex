import type { QueryClient } from '@tanstack/react-query';
import type { Params } from 'react-router';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import {
  podcastEpisodesQuery,
  topPodcastsQuery,
} from '@/modules/podcasts/ui/queries/podcastQueries';

/** React Router's way to say "this URL has no content": it renders the route's `errorElement`. */
function notFound(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- a Response is the router's contract
  throw new Response(null, { status: 404, statusText: 'Not Found' });
}

function rethrow(reason: unknown): never {
  throw reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * Route loader for the podcast detail: makes sure the top list (it owns the description) and the
 * episodes are in the cache, asking for both at once. Returns nothing; the page reads the cache.
 *
 * It rejects with a 404 response when the podcast is unknown (not in the list, or not known by the
 * lookup), so the router shows "Not found", and with the original error in any other failure.
 */
export function createPodcastDetailLoader(queryClient: QueryClient, repository: PodcastRepository) {
  return async ({ params }: { params: Params }): Promise<null> => {
    const podcastId = params.podcastId ?? '';
    const [top, episodes] = await Promise.allSettled([
      queryClient.query(topPodcastsQuery(repository)),
      queryClient.query(podcastEpisodesQuery(repository, podcastId)),
    ]);

    if (episodes.status === 'rejected' && episodes.reason instanceof PodcastNotFoundError) {
      notFound();
    }
    if (top.status === 'rejected') {
      rethrow(top.reason);
    }
    if (!top.value.some(({ id }) => id === podcastId)) {
      notFound();
    }
    if (episodes.status === 'rejected') {
      rethrow(episodes.reason);
    }
    return null;
  };
}
