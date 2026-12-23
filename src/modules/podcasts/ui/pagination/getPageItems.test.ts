import { describe, expect, it } from 'vitest';
import { getPageItems } from './getPageItems';

describe('getPageItems', () => {
  it('lists every page when there are seven or fewer', () => {
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('collapses the far pages around the current one with ellipses', () => {
    expect(getPageItems(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
  });

  it('shows the neighbours of the first and the last page', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 'ellipsis', 10]);
    expect(getPageItems(10, 10)).toEqual([1, 'ellipsis', 9, 10]);
  });

  it('shows a lone hidden page instead of an ellipsis', () => {
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
    expect(getPageItems(7, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
  });
});
