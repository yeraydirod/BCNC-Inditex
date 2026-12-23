import type { Podcast } from '@/modules/podcasts/domain/podcast';
import { normalizeText } from './normalizeText';

/** Podcasts whose title or author contain the query, ignoring case and accents. */
export function filterPodcasts(podcasts: readonly Podcast[], query: string): readonly Podcast[] {
  const needle = normalizeText(query);
  if (needle === '') {
    return podcasts;
  }
  return podcasts.filter(
    (podcast) =>
      normalizeText(podcast.title).includes(needle) ||
      normalizeText(podcast.author).includes(needle),
  );
}
