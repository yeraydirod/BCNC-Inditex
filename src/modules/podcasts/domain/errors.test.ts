import { describe, expect, it } from 'vitest';
import { EpisodeNotFoundError, PodcastNotFoundError } from './errors';

describe('PodcastNotFoundError', () => {
  it('names the podcast that was not found', () => {
    const error = new PodcastNotFoundError('934552872');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('PodcastNotFoundError');
    expect(error.podcastId).toBe('934552872');
    expect(error.message).toBe('Podcast "934552872" was not found');
  });
});

describe('EpisodeNotFoundError', () => {
  it('names the podcast and the episode that were not found', () => {
    const error = new EpisodeNotFoundError('934552872', '42');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('EpisodeNotFoundError');
    expect(error.podcastId).toBe('934552872');
    expect(error.episodeId).toBe('42');
    expect(error.message).toBe('Episode "42" of podcast "934552872" was not found');
  });
});
