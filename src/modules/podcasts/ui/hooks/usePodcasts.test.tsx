import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from '@/modules/podcasts/ui/context/PodcastRepositoryProvider';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { usePodcasts } from './usePodcasts';

describe('usePodcasts', () => {
  it('returns the cached top podcasts without a loading state or a new request', () => {
    const podcasts = [buildPodcast({ id: '1' }), buildPodcast({ id: '2' })];
    const getTopPodcasts = vi.fn();
    const repository: PodcastRepository = {
      getTopPodcasts,
      getPodcastEpisodes: vi.fn(),
    };
    const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    queryClient.setQueryData(['podcasts', 'top'], podcasts);
    function wrapper({ children }: { children: ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>
          <PodcastRepositoryProvider repository={repository}>{children}</PodcastRepositoryProvider>
        </QueryClientProvider>
      );
    }

    const { result } = renderHook(() => usePodcasts(), { wrapper });

    expect(result.current).toEqual(podcasts);
    expect(getTopPodcasts).not.toHaveBeenCalled();
  });
});
