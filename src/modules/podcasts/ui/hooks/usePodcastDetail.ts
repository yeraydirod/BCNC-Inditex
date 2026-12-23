import { useSuspenseQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { buildPodcastDetail } from '@/modules/podcasts/application/buildPodcastDetail';
import type { PodcastDetail } from '@/modules/podcasts/domain/podcast';
import { usePodcastRepository } from '@/modules/podcasts/ui/context/usePodcastRepository';
import {
  podcastEpisodesQuery,
  topPodcastsQuery,
} from '@/modules/podcasts/ui/queries/podcastQueries';

/**
 * A podcast with its episodes, read from the cache the route loader has filled.
 * @throws PodcastNotFoundError when the podcast is not in the top list.
 */
export function usePodcastDetail(podcastId: string): PodcastDetail {
  const repository = usePodcastRepository();
  const [{ data: podcasts }, { data: episodes }] = useSuspenseQueries({
    queries: [topPodcastsQuery(repository), podcastEpisodesQuery(repository, podcastId)],
  });
  return useMemo(
    () => buildPodcastDetail(podcasts, podcastId, episodes),
    [podcasts, podcastId, episodes],
  );
}
