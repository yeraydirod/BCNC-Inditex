import { useEffect, useRef, type RefObject } from 'react';

/** Scrolls `ref` to the top of the viewport whenever `value` changes (never on the first render). */
export function useScrollIntoViewOnChange(
  ref: RefObject<HTMLElement | null>,
  value: unknown,
): void {
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current !== value) {
      previous.current = value;
      ref.current?.scrollIntoView({ block: 'start' });
    }
  }, [ref, value]);
}
