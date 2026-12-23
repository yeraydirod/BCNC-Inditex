import { renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useScrollIntoViewOnChange } from './useScrollIntoViewOnChange';

const scrollIntoView = vi.fn();

function makeRef() {
  const element = document.createElement('div');
  element.scrollIntoView = scrollIntoView;
  return { current: element };
}

describe('useScrollIntoViewOnChange', () => {
  beforeEach(() => {
    scrollIntoView.mockClear();
  });

  it('does not scroll on the first render', () => {
    renderHook(() => {
      useScrollIntoViewOnChange(makeRef(), 1);
    });

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('does not scroll on the first render under StrictMode either', () => {
    renderHook(
      () => {
        useScrollIntoViewOnChange(makeRef(), 1);
      },
      { wrapper: StrictMode },
    );

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('scrolls the element to the top when the value changes, and only then', () => {
    const ref = makeRef();
    const { rerender } = renderHook(
      ({ value }) => {
        useScrollIntoViewOnChange(ref, value);
      },
      { initialProps: { value: 1 } },
    );

    rerender({ value: 1 });
    expect(scrollIntoView).not.toHaveBeenCalled();

    rerender({ value: 2 });
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
  });
});
