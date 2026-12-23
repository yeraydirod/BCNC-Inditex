import { describe, expect, it } from 'vitest';
import { formatDuration } from './formatDuration';

describe('formatDuration', () => {
  it('writes m:ss below one hour', () => {
    expect(formatDuration(840_000)).toBe('14:00');
    expect(formatDuration(245_000)).toBe('4:05');
    expect(formatDuration(1_227_000)).toBe('20:27');
  });

  it('writes h:mm:ss from one hour', () => {
    expect(formatDuration(3_600_000)).toBe('1:00:00');
    expect(formatDuration(3_661_000)).toBe('1:01:01');
    expect(formatDuration(36_000_000)).toBe('10:00:00');
  });

  it('rounds down to whole seconds', () => {
    expect(formatDuration(59_999)).toBe('0:59');
    expect(formatDuration(1_999)).toBe('0:01');
  });

  it('shows a dash when the duration is missing or not positive', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(0)).toBe('—');
    expect(formatDuration(-5)).toBe('—');
    expect(formatDuration(Number.NaN)).toBe('—');
  });
});
