import { afterEach, describe, expect, it, vi } from 'vitest';
import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import { DAY_MS } from '@/shared/infrastructure/persistedCache/cacheConfig';
import { createAppQueryClient } from './queryClient';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createAppQueryClient', () => {
  it('keeps data fresh and in memory for 24 hours', () => {
    const { queries } = createAppQueryClient().getDefaultOptions();

    expect(queries).toMatchObject({ staleTime: DAY_MS, gcTime: DAY_MS });
  });

  it('never retries or revalidates on its own', () => {
    const { queries } = createAppQueryClient().getDefaultOptions();

    expect(queries).toMatchObject({
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    });
  });

  it('uses the given persister for every query, and none by default', () => {
    const persister = vi.fn();

    expect(createAppQueryClient().getDefaultOptions().queries?.persister).toBeUndefined();
    expect(createAppQueryClient(persister).getDefaultOptions().queries?.persister).toBe(persister);
  });

  it('logs the message and the stack of a failed query, and still rejects', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const failure = new Error('boom');

    await expect(
      createAppQueryClient().query({
        queryKey: ['podcasts', 'top'],
        queryFn: () => Promise.reject(failure),
      }),
    ).rejects.toBe(failure);

    expect(errorSpy).toHaveBeenCalledExactlyOnceWith(
      'Query ["podcasts","top"] failed: boom',
      failure,
    );
  });

  it('does not log a PodcastNotFoundError: it is an expected outcome, not a failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const notFound = new PodcastNotFoundError('999');

    await expect(
      createAppQueryClient().query({
        queryKey: ['podcasts', 'episodes', '999'],
        queryFn: () => Promise.reject(notFound),
      }),
    ).rejects.toBe(notFound);

    expect(errorSpy).not.toHaveBeenCalled();
  });
});
