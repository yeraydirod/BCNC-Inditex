/** Raised when a podcast id does not match any known podcast. */
export class PodcastNotFoundError extends Error {
  override readonly name = 'PodcastNotFoundError';

  constructor(readonly podcastId: string) {
    super(`Podcast "${podcastId}" was not found`);
  }
}

/** Raised when a podcast has no episode with the given id among the ones downloaded. */
export class EpisodeNotFoundError extends Error {
  override readonly name = 'EpisodeNotFoundError';

  constructor(
    readonly podcastId: string,
    readonly episodeId: string,
  ) {
    super(`Episode "${episodeId}" of podcast "${podcastId}" was not found`);
  }
}
