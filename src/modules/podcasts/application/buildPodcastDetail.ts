import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { Podcast, PodcastDetail, PodcastEpisodes } from '@/modules/podcasts/domain/podcast';

/**
 * Joins the listed podcast (which owns the description) with the lookup data (episodes).
 * @throws PodcastNotFoundError when `podcastId` is not in `podcasts`.
 */
export function buildPodcastDetail(
  podcasts: readonly Podcast[],
  podcastId: string,
  data: PodcastEpisodes,
): PodcastDetail {
  const podcast = podcasts.find(({ id }) => id === podcastId);
  if (!podcast) {
    throw new PodcastNotFoundError(podcastId);
  }
  return {
    ...podcast,
    largeImageUrl: data.largeImageUrl ?? podcast.imageUrl,
    episodeCount: data.episodeCount,
    episodes: data.episodes,
  };
}
