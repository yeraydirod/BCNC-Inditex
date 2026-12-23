import { PodcastNotFoundError } from '@/modules/podcasts/domain/errors';
import type { Episode, Podcast, PodcastEpisodes } from '@/modules/podcasts/domain/podcast';
import {
  expectArray,
  expectId,
  expectRecord,
  expectString,
  optionalNumber,
  optionalString,
} from './guards';
import { UnexpectedResponseError } from './UnexpectedResponseError';

type UnknownRecord = Record<string, unknown>;

/** The feed wraps every value in `{ label }`. */
function readLabel(entry: UnknownRecord, key: string, path: string): string {
  return expectString(expectRecord(entry[key], `${path}.${key}`), 'label', `${path}.${key}`);
}

/** The feed offers several sizes of the cover; the biggest one is the one the list uses. */
function readLargestImage(entry: UnknownRecord, path: string): string {
  const images = expectArray(entry['im:image'], `${path}.im:image`);
  if (images.length === 0) {
    throw new UnexpectedResponseError(`${path}.im:image must not be empty`);
  }
  let best = { height: -1, url: '' };
  images.forEach((raw, index) => {
    const imagePath = `${path}.im:image[${String(index)}]`;
    const image = expectRecord(raw, imagePath);
    const attributes = expectRecord(image.attributes, `${imagePath}.attributes`);
    const height = Number(expectString(attributes, 'height', `${imagePath}.attributes`));
    if (height > best.height) {
      best = { height, url: expectString(image, 'label', imagePath) };
    }
  });
  return best.url;
}

function mapFeedEntry(raw: unknown, index: number): Podcast {
  const path = `feed.entry[${String(index)}]`;
  const entry = expectRecord(raw, path);
  const attributes = expectRecord(
    expectRecord(entry.id, `${path}.id`).attributes,
    `${path}.id.attributes`,
  );
  const summary = entry.summary;
  return {
    id: expectString(attributes, 'im:id', `${path}.id.attributes`),
    title: readLabel(entry, 'im:name', path),
    author: readLabel(entry, 'im:artist', path),
    imageUrl: readLargestImage(entry, path),
    description: summary === undefined ? '' : readLabel(entry, 'summary', path),
  };
}

/** Converts the top 100 feed into domain podcasts. */
export function mapTopPodcasts(raw: unknown): Podcast[] {
  const response = expectRecord(raw, 'response');
  const feed = expectRecord(response.feed, 'feed');
  return expectArray(feed.entry, 'feed.entry').map(mapFeedEntry);
}

function mapEpisode(raw: unknown, index: number): Episode {
  const path = `results[${String(index)}]`;
  const episode = expectRecord(raw, path);
  return {
    id: expectId(episode, 'trackId', path),
    title: expectString(episode, 'trackName', path),
    description:
      optionalString(episode, 'description') ?? optionalString(episode, 'shortDescription') ?? '',
    publishedAt: expectString(episode, 'releaseDate', path),
    durationMs: optionalNumber(episode, 'trackTimeMillis'),
    audioUrl: optionalString(episode, 'episodeUrl'),
  };
}

/**
 * Converts a podcast lookup into domain data. `results[0]` is the podcast and the rest are episodes.
 * @throws PodcastNotFoundError when iTunes does not know `podcastId` (no results).
 */
export function mapPodcastEpisodes(raw: unknown, podcastId: string): PodcastEpisodes {
  const response = expectRecord(raw, 'response');
  const results = expectArray(response.results, 'results');
  if (results.length === 0) {
    throw new PodcastNotFoundError(podcastId);
  }
  const podcast = expectRecord(results[0], 'results[0]');
  if (podcast.kind !== 'podcast') {
    throw new UnexpectedResponseError('results[0] must be the podcast, but it is not');
  }
  const episodes: Episode[] = [];
  for (const [index, result] of results.entries()) {
    if (
      index > 0 &&
      expectRecord(result, `results[${String(index)}]`).wrapperType === 'podcastEpisode'
    ) {
      episodes.push(mapEpisode(result, index));
    }
  }
  return {
    episodeCount: optionalNumber(podcast, 'trackCount') ?? episodes.length,
    largeImageUrl: optionalString(podcast, 'artworkUrl600'),
    episodes,
  };
}
