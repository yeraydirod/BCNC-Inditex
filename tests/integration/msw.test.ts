import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../msw/server';

// Keeps the MSW wiring covered until the data layer (feature 003) brings real handlers.
describe('MSW test server', () => {
  it('intercepts HTTP calls with the default handlers', async () => {
    const response = await fetch('https://api.example.test/ping');

    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('lets a test override a handler for a single case', async () => {
    server.use(
      http.get('https://api.example.test/ping', () => HttpResponse.json({ status: 'down' })),
    );

    const response = await fetch('https://api.example.test/ping');

    expect(await response.json()).toEqual({ status: 'down' });
  });

  it('fails the test when a request has no handler', async () => {
    await expect(fetch('https://unhandled.example.test/x')).rejects.toThrow();
  });
});
