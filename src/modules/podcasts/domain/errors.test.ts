import { describe, expect, it } from 'vitest';
import { PodcastNotFoundError } from './errors';

describe('PodcastNotFoundError', () => {
  it('names the podcast that was not found', () => {
    const error = new PodcastNotFoundError('934552872');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('PodcastNotFoundError');
    expect(error.podcastId).toBe('934552872');
    expect(error.message).toBe('Podcast "934552872" was not found');
  });
});
