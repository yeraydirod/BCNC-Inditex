import { describe, expect, it, vi } from 'vitest';
import { createHttpClient, HttpError, InvalidJsonError } from './httpClient';

const respond = (body: string, init?: ResponseInit) => () =>
  Promise.resolve(new Response(body, init));

describe('createHttpClient', () => {
  it('requests the URL and returns the parsed JSON', async () => {
    const fetchFn = vi.fn(respond('{"ok":true}'));
    const client = createHttpClient(fetchFn);

    await expect(client.getJson('https://example.test/data')).resolves.toEqual({ ok: true });
    expect(fetchFn).toHaveBeenCalledWith('https://example.test/data');
  });

  it('throws an HttpError with the status and URL when the response is not ok', async () => {
    const client = createHttpClient(respond('nope', { status: 503, statusText: 'Unavailable' }));

    const error = await client.getJson('https://example.test/down').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({
      name: 'HttpError',
      status: 503,
      url: 'https://example.test/down',
      message: 'GET https://example.test/down failed with status 503 Unavailable',
    });
  });

  it('throws an InvalidJsonError when the body is not JSON', async () => {
    const client = createHttpClient(respond('<html>oops</html>'));

    const error = await client.getJson('https://example.test/html').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(InvalidJsonError);
    expect(error).toMatchObject({
      name: 'InvalidJsonError',
      message: 'Response from https://example.test/html is not valid JSON',
    });
  });

  it('lets network failures through untouched', async () => {
    const failure = new TypeError('Failed to fetch');
    const client = createHttpClient(() => Promise.reject(failure));

    await expect(client.getJson('https://example.test/x')).rejects.toBe(failure);
  });

  it('uses the global fetch by default, looked up at call time', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = vi.fn(respond('{"via":"global"}'));
    try {
      await expect(createHttpClient().getJson('https://example.test/g')).resolves.toEqual({
        via: 'global',
      });
    } finally {
      globalThis.fetch = original;
    }
  });
});
