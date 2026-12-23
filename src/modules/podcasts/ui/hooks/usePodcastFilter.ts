import { useMemo } from 'react';
import { filterPodcasts } from '@/modules/podcasts/application/filterPodcasts';
import type { Podcast } from '@/modules/podcasts/domain/podcast';
import { usePodcastFilterState } from '@/modules/podcasts/ui/context/usePodcastFilterState';

interface PodcastFilter {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly filtered: readonly Podcast[];
}

/** The shared filter text applied to `podcasts` (title or author, ignoring case and accents). */
export function usePodcastFilter(podcasts: readonly Podcast[]): PodcastFilter {
  const { query, setQuery } = usePodcastFilterState();
  const filtered = useMemo(() => filterPodcasts(podcasts, query), [podcasts, query]);
  return { query, setQuery, filtered };
}
