import { queryOptions } from '@tanstack/react-query';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';

/**
 * One query per repository operation, so the top 100 is downloaded once for the list and for every
 * detail. Freshness and persistence come from the app's `QueryClient`, not from here.
 * Shared by the view hooks and by the route loaders.
 */
export function topPodcastsQuery(repository: PodcastRepository) {
  return queryOptions({
    queryKey: ['podcasts', 'top'] as const,
    queryFn: () => repository.getTopPodcasts(),
  });
}

export function podcastEpisodesQuery(repository: PodcastRepository, podcastId: string) {
  return queryOptions({
    queryKey: ['podcasts', 'episodes', podcastId] as const,
    queryFn: () => repository.getPodcastEpisodes(podcastId),
  });
}
