import '@testing-library/jest-dom/vitest';
// Vitest globals are off, so Testing Library cannot register its automatic cleanup.
// eslint-disable-next-line testing-library/no-manual-cleanup -- see comment above
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from './msw/server';

// jsdom does not implement scrollIntoView, which the pagination uses to go back to the table.
Element.prototype.scrollIntoView = vi.fn();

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
