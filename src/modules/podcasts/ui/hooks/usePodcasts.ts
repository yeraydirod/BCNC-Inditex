import { useSuspenseQuery } from '@tanstack/react-query';
import type { Podcast } from '@/modules/podcasts/domain/podcast';
import { usePodcastRepository } from '@/modules/podcasts/ui/context/usePodcastRepository';
import { topPodcastsQuery } from '@/modules/podcasts/ui/queries/podcastQueries';

/** The top podcasts. The route loader has already put them in the cache, so there is no loading state. */
export function usePodcasts(): readonly Podcast[] {
  const repository = usePodcastRepository();
  return useSuspenseQuery(topPodcastsQuery(repository)).data;
}
