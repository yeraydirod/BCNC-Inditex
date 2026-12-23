import {
  experimental_createQueryPersister,
  type AsyncStorage,
  type PersistedQuery,
} from '@tanstack/query-persist-client-core';
import { CACHE_BUSTER, CACHE_PREFIX, DAY_MS } from './cacheConfig';

/**
 * Persists each query on its own key, so a write only touches the query that changed and a full
 * quota only affects that entry. Without `storage` it does nothing and queries live in memory.
 */
export function createQueryPersister(storage: AsyncStorage | null) {
  return experimental_createQueryPersister({
    storage,
    prefix: CACHE_PREFIX,
    buster: CACHE_BUSTER,
    maxAge: DAY_MS,
    deserialize: (value) => {
      try {
        return JSON.parse(value) as PersistedQuery;
      } catch (error) {
        // The persister discards the entry when this throws, and the query goes to the network.
        console.error('Discarding a corrupted cache entry from localStorage', error);
        throw error;
      }
    },
  });
}
