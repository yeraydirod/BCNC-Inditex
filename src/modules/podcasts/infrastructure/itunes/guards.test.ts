import { describe, expect, it } from 'vitest';
import {
  expectArray,
  expectId,
  expectRecord,
  expectString,
  optionalNumber,
  optionalString,
} from './guards';
import { UnexpectedResponseError } from './UnexpectedResponseError';

describe('guards', () => {
  it('expectRecord accepts plain objects only', () => {
    expect(expectRecord({ a: 1 }, 'x')).toEqual({ a: 1 });
    for (const bad of [null, [], 'text', 3, undefined]) {
      expect(() => expectRecord(bad, 'feed')).toThrow(
        new UnexpectedResponseError('feed must be an object'),
      );
    }
  });

  it('expectArray accepts arrays only', () => {
    expect(expectArray([1], 'x')).toEqual([1]);
    expect(() => expectArray({}, 'feed.entry')).toThrow(
      new UnexpectedResponseError('feed.entry must be an array'),
    );
  });

  it('expectString reads a string field and names the path of a missing one', () => {
    expect(expectString({ label: 'hi' }, 'label', 'entry')).toBe('hi');
    expect(() => expectString({ label: 3 }, 'label', 'entry')).toThrow(
      new UnexpectedResponseError('entry.label must be a string'),
    );
    expect(() => expectString({}, 'label', 'entry')).toThrow(UnexpectedResponseError);
  });

  it('expectId accepts a number or a string and returns a string', () => {
    expect(expectId({ trackId: 12 }, 'trackId', 'r')).toBe('12');
    expect(expectId({ trackId: '12' }, 'trackId', 'r')).toBe('12');
    expect(() => expectId({ trackId: null }, 'trackId', 'r')).toThrow(
      new UnexpectedResponseError('r.trackId must be a number or a string'),
    );
    expect(() => expectId({ trackId: '' }, 'trackId', 'r')).toThrow(UnexpectedResponseError);
  });

  it('optional readers return null instead of throwing', () => {
    expect(optionalString({ a: 'x' }, 'a')).toBe('x');
    expect(optionalString({ a: 4 }, 'a')).toBeNull();
    expect(optionalString({}, 'a')).toBeNull();
    expect(optionalNumber({ a: 4 }, 'a')).toBe(4);
    expect(optionalNumber({ a: '4' }, 'a')).toBeNull();
    expect(optionalNumber({ a: Number.NaN }, 'a')).toBeNull();
  });
});
