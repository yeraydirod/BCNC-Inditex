import { afterEach, describe, expect, it } from 'vitest';
import { createAppRouter } from './router';

describe('createAppRouter', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('serves the routes under the given basename', () => {
    window.history.replaceState({}, '', '/BCNC-Inditex/podcast/42');

    const router = createAppRouter('/BCNC-Inditex/');

    expect(router.basename).toBe('/BCNC-Inditex/');
    expect(router.state.matches.map((match) => match.route.path)).toContain('/podcast/:podcastId');
    router.dispose();
  });

  it('works at the root', () => {
    const router = createAppRouter('/');

    expect(router.state.location.pathname).toBe('/');
    router.dispose();
  });

  it.each(['./', '', 'BCNC-Inditex/'])('rejects the relative basename %j', (basename) => {
    expect(() => createAppRouter(basename)).toThrow(/must start with "\/"/);
  });
});
