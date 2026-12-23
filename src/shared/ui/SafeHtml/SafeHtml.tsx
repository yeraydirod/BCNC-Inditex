import { useMemo, type ComponentPropsWithoutRef } from 'react';
import { sanitizeHtml } from './sanitizeHtml';

interface SafeHtmlProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'dangerouslySetInnerHTML'
> {
  /** Untrusted HTML; it is sanitized before it reaches the page. */
  readonly html: string;
}

/**
 * Renders untrusted HTML already sanitized. It is the only place in the app that uses
 * `dangerouslySetInnerHTML`, so every piece of third-party HTML goes through `sanitizeHtml`.
 */
export function SafeHtml({ html, ...rest }: SafeHtmlProps) {
  const safe = useMemo(() => sanitizeHtml(html), [html]);
  return <div {...rest} dangerouslySetInnerHTML={{ __html: safe }} />;
}
