import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import type { HttpClient } from '@/shared/infrastructure/httpClient';
import { mapPodcastEpisodes, mapTopPodcasts } from './mappers';
import { podcastLookupUrl, TOP_PODCASTS_URL } from './urls';

/** `PodcastRepository` backed by the public iTunes endpoints. */
export function createItunesPodcastRepository(http: HttpClient): PodcastRepository {
  return {
    async getTopPodcasts() {
      return mapTopPodcasts(await http.getJson(TOP_PODCASTS_URL));
    },
    async getPodcastEpisodes(podcastId) {
      return mapPodcastEpisodes(await http.getJson(podcastLookupUrl(podcastId)), podcastId);
    },
  };
}
