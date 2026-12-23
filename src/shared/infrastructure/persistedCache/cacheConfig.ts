export const DAY_MS = 24 * 60 * 60 * 1000;

/** Every persisted query is stored under `<CACHE_PREFIX>-<query hash>`. */
export const CACHE_PREFIX = 'podcaster-query';

/**
 * Bump it whenever the shape of the persisted domain models changes: entries saved with another
 * value are discarded instead of being read with the wrong shape.
 */
export const CACHE_BUSTER = 'v1';
