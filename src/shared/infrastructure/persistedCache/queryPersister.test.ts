import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CACHE_BUSTER, CACHE_PREFIX, DAY_MS } from './cacheConfig';
import { createLocalStorageAdapter } from './localStorageAdapter';
import { createQueryPersister } from './queryPersister';

function setup() {
  const persister = createQueryPersister(createLocalStorageAdapter(localStorage, CACHE_PREFIX));
  const client = new QueryClient({
    defaultOptions: {
      queries: { staleTime: DAY_MS, gcTime: DAY_MS, persister: persister.persisterFn },
    },
  });
  return { persister, client };
}
const settle = () => vi.advanceTimersByTimeAsync(50);

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('createQueryPersister', () => {
  it('stores each query under its own prefixed key', async () => {
    const { client } = setup();

    await client.query({ queryKey: ['a'], queryFn: () => Promise.resolve(1) });
    await client.query({ queryKey: ['b', 2], queryFn: () => Promise.resolve(2) });
    await settle();

    expect(Object.keys(localStorage).toSorted()).toEqual([
      `${CACHE_PREFIX}-["a"]`,
      `${CACHE_PREFIX}-["b",2]`,
    ]);
  });

  it('logs a corrupted entry, discards it and asks the network', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.setItem(`${CACHE_PREFIX}-["c"]`, '{broken');
    const queryFn = vi.fn(() => Promise.resolve('fresh'));
    const { client } = setup();

    await expect(client.query({ queryKey: ['c'], queryFn })).resolves.toBe('fresh');

    expect(queryFn).toHaveBeenCalledOnce();
    expect(errorSpy).toHaveBeenCalledWith(
      'Discarding a corrupted cache entry from localStorage',
      expect.any(SyntaxError),
    );
  });

  it('removes expired and outdated entries, and keeps fresh ones and foreign keys', async () => {
    const first = setup();
    await first.client.query({ queryKey: ['old'], queryFn: () => Promise.resolve(1) });
    await settle();
    vi.setSystemTime(Date.now() + DAY_MS + 60_000);
    const second = setup();
    await second.client.query({ queryKey: ['fresh'], queryFn: () => Promise.resolve(2) });
    await second.client.query({ queryKey: ['outdated'], queryFn: () => Promise.resolve(3) });
    await settle();
    const outdatedKey = `${CACHE_PREFIX}-["outdated"]`;
    const entry = JSON.parse(localStorage.getItem(outdatedKey) ?? '{}') as { buster: string };
    localStorage.setItem(outdatedKey, JSON.stringify({ ...entry, buster: `${CACHE_BUSTER}-old` }));
    localStorage.setItem('foreign', 'keep me');

    await second.persister.persisterGc();

    expect(Object.keys(localStorage).toSorted()).toEqual(['foreign', `${CACHE_PREFIX}-["fresh"]`]);
  });
});
