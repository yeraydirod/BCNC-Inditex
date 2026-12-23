import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PodcastFilterProvider } from './PodcastFilterProvider';
import { usePodcastFilterState } from './usePodcastFilterState';

function wrapper({ children }: { children: ReactNode }) {
  return <PodcastFilterProvider>{children}</PodcastFilterProvider>;
}

describe('usePodcastFilterState', () => {
  it('starts with an empty filter', () => {
    const { result } = renderHook(() => usePodcastFilterState(), { wrapper });

    expect(result.current.query).toBe('');
  });

  it('updates the filter text', () => {
    const { result } = renderHook(() => usePodcastFilterState(), { wrapper });

    act(() => {
      result.current.setQuery('tiesto');
    });

    expect(result.current.query).toBe('tiesto');
  });

  it('is shared by every consumer under the same provider', () => {
    const { result } = renderHook(
      () => ({ first: usePodcastFilterState(), second: usePodcastFilterState() }),
      { wrapper },
    );

    act(() => {
      result.current.first.setQuery('npr');
    });

    expect(result.current.second.query).toBe('npr');
  });

  it('fails with a clear message outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => usePodcastFilterState())).toThrow(
      'usePodcastFilterState must be used inside a PodcastFilterProvider',
    );
  });
});
