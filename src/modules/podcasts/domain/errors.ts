/** Raised when a podcast id does not match any known podcast. */
export class PodcastNotFoundError extends Error {
  override readonly name = 'PodcastNotFoundError';

  constructor(readonly podcastId: string) {
    super(`Podcast "${podcastId}" was not found`);
  }
}
