import type { ReactNode } from 'react';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryContext } from './podcastRepositoryContext';

interface PodcastRepositoryProviderProps {
  readonly repository: PodcastRepository;
  readonly children: ReactNode;
}

/** Injects the repository implementation, so the UI never imports `infrastructure`. */
export function PodcastRepositoryProvider({
  repository,
  children,
}: PodcastRepositoryProviderProps) {
  return (
    <PodcastRepositoryContext.Provider value={repository}>
      {children}
    </PodcastRepositoryContext.Provider>
  );
}
