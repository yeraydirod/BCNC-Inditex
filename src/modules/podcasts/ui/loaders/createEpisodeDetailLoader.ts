import type { QueryClient } from '@tanstack/react-query';
import type { Params } from 'react-router';
import { findEpisode } from '@/modules/podcasts/application/findEpisode';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { podcastEpisodesQuery } from '@/modules/podcasts/ui/queries/podcastQueries';
import { createPodcastDetailLoader } from './createPodcastDetailLoader';
import { notFound } from './notFound';

/**
 * Route loader for the episode detail. It reuses the podcast loader (same parallel download and
 * same 404 rules) and then checks that the podcast has that episode among the downloaded ones.
 */
export function createEpisodeDetailLoader(queryClient: QueryClient, repository: PodcastRepository) {
  const loadPodcast = createPodcastDetailLoader(queryClient, repository);

  return async ({ params }: { params: Params }): Promise<null> => {
    await loadPodcast({ params });
    // Fresh in the cache after the call above, so this does not hit the network again.
    const { episodes } = await queryClient.query(
      podcastEpisodesQuery(repository, params.podcastId ?? ''),
    );
    if (!findEpisode(episodes, params.episodeId ?? '')) {
      notFound();
    }
    return null;
  };
}
