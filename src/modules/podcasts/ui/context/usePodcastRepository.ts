import { useContext } from 'react';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { PodcastRepositoryContext } from './podcastRepositoryContext';

export function usePodcastRepository(): PodcastRepository {
  const repository = useContext(PodcastRepositoryContext);
  if (!repository) {
    throw new Error('usePodcastRepository must be used inside a PodcastRepositoryProvider');
  }
  return repository;
}
