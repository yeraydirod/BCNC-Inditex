import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLocalStorageAdapter, getBrowserStorage } from './localStorageAdapter';

let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  localStorage.clear();
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createLocalStorageAdapter', () => {
  it('reads, writes and removes values', async () => {
    const adapter = createLocalStorageAdapter(localStorage, 'app');

    await adapter?.setItem('app-a', '1');
    expect(await adapter?.getItem('app-a')).toBe('1');
    expect(localStorage.getItem('app-a')).toBe('1');

    await adapter?.removeItem('app-a');
    expect(await adapter?.getItem('app-a')).toBeNull();
  });

  it('lists only the entries under its prefix', async () => {
    localStorage.setItem('app-a', '1');
    localStorage.setItem('app-b', '2');
    localStorage.setItem('other-c', '3');

    const entries = await createLocalStorageAdapter(localStorage, 'app')?.entries?.();

    expect(entries?.toSorted()).toEqual([
      ['app-a', '1'],
      ['app-b', '2'],
    ]);
  });

  it('skips keys that disappear while it lists the entries', async () => {
    const shrinking: Storage = {
      length: 2,
      key: (index) => (index === 0 ? 'app-a' : null),
      getItem: (key) => (key === 'app-a' ? '1' : null),
      setItem: () => undefined,
      removeItem: () => undefined,
      clear: () => undefined,
    };

    expect(await createLocalStorageAdapter(shrinking, 'app')?.entries?.()).toEqual([
      ['app-a', '1'],
    ]);
  });

  it('logs a failed write and does not propagate it', async () => {
    const full = Object.assign(Object.create(localStorage) as Storage, {
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError');
      },
    });

    await expect(
      Promise.resolve(createLocalStorageAdapter(full, 'app')?.setItem('app-a', 'x')),
    ).resolves.toBeUndefined();

    expect(errorSpy).toHaveBeenCalledWith(
      'Could not persist "app-a" in localStorage; it stays in memory only',
      expect.any(DOMException),
    );
  });

  it('returns null when there is no storage', () => {
    expect(createLocalStorageAdapter(null, 'app')).toBeNull();
  });
});

describe('getBrowserStorage', () => {
  it('returns localStorage when it is available', () => {
    expect(getBrowserStorage()).toBe(localStorage);
  });

  it('returns null and logs when reading localStorage throws', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(getBrowserStorage()).toBeNull();
    expect(errorSpy).toHaveBeenCalledWith(
      'localStorage is not available: the cache will only live in memory',
      expect.any(DOMException),
    );
  });
});
