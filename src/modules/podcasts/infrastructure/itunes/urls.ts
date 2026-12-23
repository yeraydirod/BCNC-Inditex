export const TOP_PODCASTS_URL =
  'https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json';

/** `limit=200` is the maximum iTunes allows; the lookup does not support `offset`. */
export function podcastLookupUrl(podcastId: string): string {
  return `https://itunes.apple.com/lookup?id=${encodeURIComponent(podcastId)}&media=podcast&entity=podcastEpisode&limit=200`;
}
