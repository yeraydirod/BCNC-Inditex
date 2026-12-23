import type { Episode } from '@/modules/podcasts/domain/podcast';

export function findEpisode(episodes: readonly Episode[], episodeId: string): Episode | undefined {
  return episodes.find(({ id }) => id === episodeId);
}
