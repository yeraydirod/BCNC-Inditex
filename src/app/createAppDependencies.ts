import { createItunesPodcastRepository } from '@/modules/podcasts/infrastructure/itunes/ItunesPodcastRepository';
import { createHttpClient } from '@/shared/infrastructure/httpClient';
import { CACHE_PREFIX } from '@/shared/infrastructure/persistedCache/cacheConfig';
import {
  createLocalStorageAdapter,
  getBrowserStorage,
} from '@/shared/infrastructure/persistedCache/localStorageAdapter';
import { createQueryPersister } from '@/shared/infrastructure/persistedCache/queryPersister';
import { createAppQueryClient } from './queryClient';

/**
 * Composition root of the data layer: the repository, the query client and the persisted cache.
 * Expired entries of the cache are purged in the background, without delaying the start-up.
 * @param storage where queries are persisted; `null` keeps the cache in memory only.
 */
export function createAppDependencies(storage: Storage | null = getBrowserStorage()) {
  const persister = createQueryPersister(createLocalStorageAdapter(storage, CACHE_PREFIX));
  persister.persisterGc().catch((error: unknown) => {
    console.error('Could not clean the persisted cache', error);
  });
  return {
    queryClient: createAppQueryClient(persister.persisterFn),
    repository: createItunesPodcastRepository(createHttpClient()),
  };
}
