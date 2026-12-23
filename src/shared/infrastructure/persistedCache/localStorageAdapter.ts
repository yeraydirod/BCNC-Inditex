import type { AsyncStorage } from '@tanstack/query-persist-client-core';

/** `window.localStorage`, or `null` when the browser blocks it (reading it can throw). */
export function getBrowserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch (error) {
    console.error('localStorage is not available: the cache will only live in memory', error);
    return null;
  }
}

/**
 * Adapts a `Storage` to what the query persister expects. A failed write (usually a full quota)
 * is logged and swallowed: the query keeps working from memory.
 * @param keyPrefix limits `entries()` to the keys this cache owns.
 */
export function createLocalStorageAdapter(
  storage: Storage | null,
  keyPrefix: string,
): AsyncStorage | null {
  if (!storage) {
    return null;
  }
  return {
    getItem: (key) => storage.getItem(key),
    setItem: (key, value) => {
      try {
        storage.setItem(key, value);
      } catch (error) {
        console.error(`Could not persist "${key}" in localStorage; it stays in memory only`, error);
      }
    },
    removeItem: (key) => {
      storage.removeItem(key);
    },
    entries: () => {
      const entries: [string, string][] = [];
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        const value = key === null ? null : storage.getItem(key);
        if (key?.startsWith(keyPrefix) && value !== null) {
          entries.push([key, value]);
        }
      }
      return entries;
    },
  };
}
