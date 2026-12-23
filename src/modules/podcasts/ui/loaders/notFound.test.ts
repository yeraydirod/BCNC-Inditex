import { describe, expect, it } from 'vitest';
import { notFound } from './notFound';

describe('notFound', () => {
  it('throws a 404 response, which the router turns into the "Not found" page', () => {
    let thrown: unknown;
    try {
      notFound();
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(Response);
    expect(thrown).toMatchObject({ status: 404, statusText: 'Not Found' });
  });
});
