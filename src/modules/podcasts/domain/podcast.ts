/** A podcast as listed in the top 100. */
export interface Podcast {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  /** Small cover (170 px), meant for the list. */
  readonly imageUrl: string;
  readonly description: string;
}

export interface Episode {
  readonly id: string;
  readonly title: string;
  /** May contain HTML: it must be sanitised before being rendered. */
  readonly description: string;
  /** ISO 8601 date. */
  readonly publishedAt: string;
  /** `null` when the source does not provide it. */
  readonly durationMs: number | null;
  /** `null` when the source does not provide it. */
  readonly audioUrl: string | null;
}

/** What the podcast lookup returns: the episodes and the data that only it knows. */
export interface PodcastEpisodes {
  /** Total number of episodes of the podcast, which can exceed `episodes.length`. */
  readonly episodeCount: number;
  /** Large cover (600 px), `null` when the source does not provide it. */
  readonly largeImageUrl: string | null;
  readonly episodes: readonly Episode[];
}

/** A podcast with everything its detail views need. */
export interface PodcastDetail extends Podcast {
  readonly largeImageUrl: string;
  readonly episodeCount: number;
  readonly episodes: readonly Episode[];
}
