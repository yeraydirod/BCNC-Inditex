import { findEpisode } from '@/modules/podcasts/application/findEpisode';
import { EpisodeNotFoundError } from '@/modules/podcasts/domain/errors';
import type { Episode, PodcastDetail } from '@/modules/podcasts/domain/podcast';
import { usePodcastDetail } from './usePodcastDetail';

interface EpisodeView {
  readonly podcast: PodcastDetail;
  readonly episode: Episode;
}

/**
 * A podcast and one of its episodes, read from the cache the route loader has filled.
 * @throws PodcastNotFoundError when the podcast is not in the top list.
 * @throws EpisodeNotFoundError when it has no such episode among the downloaded ones.
 */
export function useEpisode(podcastId: string, episodeId: string): EpisodeView {
  const podcast = usePodcastDetail(podcastId);
  const episode = findEpisode(podcast.episodes, episodeId);
  if (!episode) {
    throw new EpisodeNotFoundError(podcastId, episodeId);
  }
  return { podcast, episode };
}
