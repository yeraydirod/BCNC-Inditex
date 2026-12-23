import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('writes day/month/year without zero padding', () => {
    expect(formatDate('2016-03-01T08:00:00Z')).toBe('1/3/2016');
    expect(formatDate('2015-12-23T15:04:00Z')).toBe('23/12/2015');
  });

  it('uses UTC, so the result does not depend on the time zone of the browser', () => {
    expect(formatDate('2016-03-01T00:00:00Z')).toBe('1/3/2016');
    expect(formatDate('2015-12-31T23:59:59Z')).toBe('31/12/2015');
  });

  it('shows a dash when the date cannot be read', () => {
    expect(formatDate('not a date')).toBe('—');
    expect(formatDate('')).toBe('—');
  });
});
