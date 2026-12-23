import { describe, expect, it } from 'vitest';
import { clampPage } from './clampPage';

describe('clampPage', () => {
  it('keeps a valid page', () => {
    expect(clampPage('1', 5)).toBe(1);
    expect(clampPage('3', 5)).toBe(3);
    expect(clampPage('5', 5)).toBe(5);
  });

  it('falls back to the first page when the value is missing or not a whole positive number', () => {
    expect(clampPage(null, 5)).toBe(1);
    expect(clampPage('', 5)).toBe(1);
    expect(clampPage('abc', 5)).toBe(1);
    expect(clampPage('0', 5)).toBe(1);
    expect(clampPage('-2', 5)).toBe(1);
    expect(clampPage('2.5', 5)).toBe(1);
  });

  it('falls back to the last page when the value is out of range', () => {
    expect(clampPage('6', 5)).toBe(5);
    expect(clampPage('99', 5)).toBe(5);
  });

  it('always returns at least page 1, even without pages', () => {
    expect(clampPage('3', 0)).toBe(1);
  });
});
