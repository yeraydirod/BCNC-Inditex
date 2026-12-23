import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { add404 } from './add404.ts';

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'add404-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe('add404', () => {
  it('creates a 404.html identical to index.html', () => {
    writeFileSync(join(directory, 'index.html'), '<!doctype html><title>App</title>');

    add404(directory);

    expect(readFileSync(join(directory, '404.html'), 'utf8')).toBe(
      '<!doctype html><title>App</title>',
    );
  });

  it('replaces a 404.html that was already there', () => {
    writeFileSync(join(directory, 'index.html'), 'new');
    writeFileSync(join(directory, '404.html'), 'old');

    add404(directory);

    expect(readFileSync(join(directory, '404.html'), 'utf8')).toBe('new');
  });

  it('fails with a clear message when the build has no index.html', () => {
    mkdirSync(join(directory, 'empty'));

    expect(() => {
      add404(join(directory, 'empty'));
    }).toThrow(/index\.html.*npm run build/s);
  });
});
