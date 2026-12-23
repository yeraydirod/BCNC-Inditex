import { describe, expect, it } from 'vitest';
import { normalizeText } from './normalizeText';

describe('normalizeText', () => {
  it.each([
    ['Tiësto', 'tiesto'],
    ['  The Daily  ', 'the daily'],
    ['CAFÉ Olé', 'cafe ole'],
    ['', ''],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizeText(input)).toBe(expected);
  });
});
