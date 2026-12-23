type FetchFn = (url: string) => Promise<Response>;

export interface HttpClient {
  getJson(url: string): Promise<unknown>;
}

/** The server answered, but not with a 2xx status. */
export class HttpError extends Error {
  override readonly name = 'HttpError';

  constructor(
    readonly url: string,
    readonly status: number,
    statusText: string,
  ) {
    super(`GET ${url} failed with status ${String(status)} ${statusText}`.trimEnd());
  }
}

/** The server answered with a 2xx status, but the body is not JSON. */
export class InvalidJsonError extends Error {
  override readonly name = 'InvalidJsonError';

  constructor(
    readonly url: string,
    cause: unknown,
  ) {
    super(`Response from ${url} is not valid JSON`, { cause });
  }
}

/** Minimal JSON-over-HTTP client. `fetchFn` is injectable so tests need no network. */
export function createHttpClient(fetchFn: FetchFn = (url) => fetch(url)): HttpClient {
  return {
    async getJson(url) {
      const response = await fetchFn(url);
      if (!response.ok) {
        throw new HttpError(url, response.status, response.statusText);
      }
      try {
        return (await response.json()) as unknown;
      } catch (error) {
        throw new InvalidJsonError(url, error);
      }
    },
  };
}
