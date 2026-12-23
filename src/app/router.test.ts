import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';
import { createAppRouter } from './router';

const dependencies = {
  queryClient: new QueryClient(),
  repository: {
    getTopPodcasts: vi.fn(() => Promise.resolve([])),
    getPodcastEpisodes: vi.fn(),
  } satisfies PodcastRepository,
};

describe('createAppRouter', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('serves the routes under the given basename', () => {
    window.history.replaceState({}, '', '/BCNC-Inditex/podcast/42');

    const router = createAppRouter('/BCNC-Inditex/', dependencies);

    expect(router.basename).toBe('/BCNC-Inditex/');
    expect(router.state.matches.map((match) => match.route.path)).toContain('/podcast/:podcastId');
    router.dispose();
  });

  it('works at the root', () => {
    const router = createAppRouter('/', dependencies);

    expect(router.state.location.pathname).toBe('/');
    router.dispose();
  });

  it.each(['./', '', 'BCNC-Inditex/'])('rejects the relative basename %j', (basename) => {
    expect(() => createAppRouter(basename, dependencies)).toThrow(/must start with "\/"/);
  });
});
