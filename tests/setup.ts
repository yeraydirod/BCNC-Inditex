import '@testing-library/jest-dom/vitest';
// Vitest globals are off, so Testing Library cannot register its automatic cleanup.
// eslint-disable-next-line testing-library/no-manual-cleanup -- see comment above
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './msw/server';

// Any request that no handler declares fails the test instead of hitting the network.
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
