import { QueryCache, QueryClient, type QueryPersister } from '@tanstack/react-query';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { DAY_MS } from '@/shared/infrastructure/persistedCache/cacheConfig';

/**
 * The cache policy of the whole app, in one place:
 * - data stays fresh for 24 hours, counted from its last download, so nothing is requested again
 *   before that (`staleTime`); and stays in memory as long (`gcTime`);
 * - no automatic retries and no revalidation on focus or reconnection;
 * - a failed query is written to the console with its message and stack, except an unknown podcast
 *   (`PodcastNotFoundError`), which is an expected outcome that the routes turn into "Not found".
 * @param persister saves each query in storage and restores it after a reload.
 */
export function createAppQueryClient(persister?: QueryPersister): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (error instanceof PodcastNotFoundError) {
          return;
        }
        console.error(`Query ${JSON.stringify(query.queryKey)} failed: ${error.message}`, error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: DAY_MS,
        gcTime: DAY_MS,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        ...(persister ? { persister } : {}),
      },
    },
  });
}
