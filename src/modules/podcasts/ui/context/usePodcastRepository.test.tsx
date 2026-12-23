import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryProvider } from './PodcastRepositoryProvider';
import { usePodcastRepository } from './usePodcastRepository';

describe('usePodcastRepository', () => {
  it('returns the repository given to the provider', () => {
    const repository: PodcastRepository = {
      getTopPodcasts: vi.fn(),
      getPodcastEpisodes: vi.fn(),
    };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <PodcastRepositoryProvider repository={repository}>{children}</PodcastRepositoryProvider>
    );

    const { result } = renderHook(() => usePodcastRepository(), { wrapper });

    expect(result.current).toBe(repository);
  });

  it('throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => usePodcastRepository())).toThrow(
      'usePodcastRepository must be used inside a PodcastRepositoryProvider',
    );
    vi.restoreAllMocks();
  });
});
