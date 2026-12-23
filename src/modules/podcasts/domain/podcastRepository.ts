import type { Podcast, PodcastEpisodes } from './podcast';

/** Port through which the application reads podcasts, whatever the source is. */
export interface PodcastRepository {
  getTopPodcasts(): Promise<readonly Podcast[]>;
  /** @throws PodcastNotFoundError when the podcast does not exist. */
  getPodcastEpisodes(podcastId: string): Promise<PodcastEpisodes>;
}
