import type { QueryClient } from '@tanstack/react-query';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { topPodcastsQuery } from '@/modules/podcasts/ui/queries/podcastQueries';

/**
 * Route loader for the list: makes sure the top podcasts are in the cache before the page renders
 * (downloading them only when the cached copy is older than a day). It returns nothing, the page
 * reads the data from the cache. A failed download rejects, and the router shows the error page.
 */
export function createPodcastListLoader(queryClient: QueryClient, repository: PodcastRepository) {
  return async (): Promise<null> => {
    await queryClient.query(topPodcastsQuery(repository));
    return null;
  };
}
