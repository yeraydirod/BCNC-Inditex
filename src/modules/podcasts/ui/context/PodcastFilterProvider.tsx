import { useMemo, useState, type ReactNode } from 'react';
import { PodcastFilterContext } from './podcastFilterContext';

interface PodcastFilterProviderProps {
  readonly children: ReactNode;
}

/** Keeps the list filter text above the routes, so it survives leaving and returning to the list. */
export function PodcastFilterProvider({ children }: PodcastFilterProviderProps) {
  const [query, setQuery] = useState('');
  const value = useMemo(() => ({ query, setQuery }), [query]);

  return <PodcastFilterContext.Provider value={value}>{children}</PodcastFilterContext.Provider>;
}
