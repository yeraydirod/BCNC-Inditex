import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { PodcastFilterProvider } from '@/modules/podcasts/ui/context/PodcastFilterProvider';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { usePodcastFilter } from './usePodcastFilter';

const podcasts = [
  buildPodcast({ id: '1', title: 'All Songs Considered', author: 'NPR' }),
  buildPodcast({ id: '2', title: 'Clublife by Tiësto', author: 'Tiësto' }),
  buildPodcast({ id: '3', title: 'Song Exploder', author: 'Song Exploder' }),
];

function wrapper({ children }: { children: ReactNode }) {
  return <PodcastFilterProvider>{children}</PodcastFilterProvider>;
}

const ids = (list: readonly { id: string }[]) => list.map((podcast) => podcast.id);

describe('usePodcastFilter', () => {
  it('returns every podcast while the filter is empty', () => {
    const { result } = renderHook(() => usePodcastFilter(podcasts), { wrapper });

    expect(result.current.query).toBe('');
    expect(result.current.filtered).toEqual(podcasts);
  });

  it('filters by title, ignoring case', () => {
    const { result } = renderHook(() => usePodcastFilter(podcasts), { wrapper });

    act(() => {
      result.current.setQuery('SONGS');
    });

    expect(ids(result.current.filtered)).toEqual(['1']);
  });

  it('filters by author', () => {
    const { result } = renderHook(() => usePodcastFilter(podcasts), { wrapper });

    act(() => {
      result.current.setQuery('npr');
    });

    expect(ids(result.current.filtered)).toEqual(['1']);
  });

  it('ignores accents', () => {
    const { result } = renderHook(() => usePodcastFilter(podcasts), { wrapper });

    act(() => {
      result.current.setQuery('tiesto');
    });

    expect(ids(result.current.filtered)).toEqual(['2']);
  });

  it('keeps the filter text when the consumer is unmounted and mounted again', async () => {
    const user = userEvent.setup();
    function Consumer() {
      const { query, setQuery } = usePodcastFilter(podcasts);
      return (
        <input
          aria-label="filter"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
          }}
        />
      );
    }
    function Host() {
      const [visible, setVisible] = useState(true);
      return (
        <>
          <button
            type="button"
            onClick={() => {
              setVisible((value) => !value);
            }}
          >
            toggle
          </button>
          {visible ? <Consumer /> : null}
        </>
      );
    }
    render(
      <PodcastFilterProvider>
        <Host />
      </PodcastFilterProvider>,
    );

    await user.type(screen.getByLabelText('filter'), 'npr');
    await user.click(screen.getByRole('button', { name: 'toggle' }));
    await user.click(screen.getByRole('button', { name: 'toggle' }));

    expect(screen.getByLabelText('filter')).toHaveValue('npr');
  });
});
