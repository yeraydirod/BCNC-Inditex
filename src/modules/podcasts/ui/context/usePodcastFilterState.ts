import { useContext } from 'react';
import { PodcastFilterContext, type PodcastFilterState } from './podcastFilterContext';

export function usePodcastFilterState(): PodcastFilterState {
  const state = useContext(PodcastFilterContext);
  if (!state) {
    throw new Error('usePodcastFilterState must be used inside a PodcastFilterProvider');
  }
  return state;
}
