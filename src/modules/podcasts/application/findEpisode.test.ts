import { describe, expect, it } from 'vitest';
import { buildEpisode } from '@tests/utils/podcastBuilders';
import { findEpisode } from './findEpisode';

const episodes = [buildEpisode({ id: '10' }), buildEpisode({ id: '20', title: 'Second' })];

describe('findEpisode', () => {
  it('returns the episode with that id', () => {
    expect(findEpisode(episodes, '20')?.title).toBe('Second');
  });

  it('returns undefined when there is no such episode', () => {
    expect(findEpisode(episodes, '999')).toBeUndefined();
  });
});
