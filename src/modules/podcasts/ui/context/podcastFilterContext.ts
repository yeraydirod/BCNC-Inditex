import { createContext } from 'react';

export interface PodcastFilterState {
  readonly query: string;
  readonly setQuery: (query: string) => void;
}

export const PodcastFilterContext = createContext<PodcastFilterState | null>(null);
