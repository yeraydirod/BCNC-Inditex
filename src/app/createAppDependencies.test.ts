import { waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CACHE_PREFIX, DAY_MS } from '@/shared/infrastructure/persistedCache/cacheConfig';
import { createAppDependencies } from './createAppDependencies';

const entry = (dataUpdatedAt: number) =>
  JSON.stringify({
    buster: 'v1',
    queryHash: '["x"]',
    queryKey: ['x'],
    state: { data: 1, dataUpdatedAt, status: 'success' },
  });

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createAppDependencies', () => {
  it('wires a repository that reads real iTunes data', async () => {
    const { repository } = createAppDependencies(localStorage);

    await expect(repository.getTopPodcasts()).resolves.toHaveLength(100);
  });

  it('persists queries in the given storage', async () => {
    const { queryClient } = createAppDependencies(localStorage);

    await queryClient.query({ queryKey: ['x'], queryFn: () => Promise.resolve(1) });

    await waitFor(() => {
      expect(localStorage.getItem(`${CACHE_PREFIX}-["x"]`)).not.toBeNull();
    });
  });

  it('purges expired entries at start-up and keeps fresh ones', async () => {
    localStorage.setItem(`${CACHE_PREFIX}-["old"]`, entry(Date.now() - DAY_MS - 60_000));
    localStorage.setItem(`${CACHE_PREFIX}-["new"]`, entry(Date.now()));

    createAppDependencies(localStorage);

    await waitFor(() => {
      expect(localStorage.getItem(`${CACHE_PREFIX}-["old"]`)).toBeNull();
    });
    expect(localStorage.getItem(`${CACHE_PREFIX}-["new"]`)).not.toBeNull();
  });

  it('works without storage, keeping the cache in memory', async () => {
    const { queryClient } = createAppDependencies(null);

    await expect(
      queryClient.query({ queryKey: ['x'], queryFn: () => Promise.resolve(1) }),
    ).resolves.toBe(1);
  });

  it('logs, and does not break, when the start-up purge fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const failure = new Error('storage is broken');
    const storage: Storage = {
      length: 1,
      key: () => {
        throw failure;
      },
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
      clear: () => undefined,
    };

    createAppDependencies(storage);

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith('Could not clean the persisted cache', failure);
    });
  });
});
