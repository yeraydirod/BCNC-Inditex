import { useLayoutEffect } from 'react';
import { NavigationType, useNavigationType } from 'react-router';
import { usePodcastFilterState } from '@/modules/podcasts/ui/context/usePodcastFilterState';

/**
 * Clears the shared filter when the list is reached through a link (a PUSH or REPLACE, such as the
 * header title or GO HOME) and keeps it when the user comes back with the browser's back button.
 */
export function useResetFilterOnArrival(): void {
  const navigationType = useNavigationType();
  const { setQuery } = usePodcastFilterState();

  useLayoutEffect(() => {
    if (navigationType !== NavigationType.Pop) {
      setQuery('');
    }
    // Only on arrival: typing in the filter must not trigger it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
