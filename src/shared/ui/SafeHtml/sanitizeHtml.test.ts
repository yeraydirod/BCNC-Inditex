import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from './sanitizeHtml';

const LINK_ATTRS = 'target="_blank" rel="noopener noreferrer"';

describe('sanitizeHtml · legitimate content', () => {
  it('keeps the allowed formatting', () => {
    const html = '<p>Hi <strong>there</strong>, <em>dear</em> <u>friend</u><br></p>';

    expect(sanitizeHtml(html)).toBe(html);
  });

  it('keeps lists, quotes, code and the h3 to h6 headings', () => {
    const html =
      '<h3>a</h3><h4>b</h4><h5>c</h5><h6>d</h6><ul><li>x</li></ul><ol><li>y</li></ol>' +
      '<blockquote>q</blockquote><pre><code>c</code></pre>';

    expect(sanitizeHtml(html)).toBe(html);
  });

  it('keeps http, https and mailto links and opens them safely in a new tab', () => {
    expect(sanitizeHtml('<a href="https://example.com/a?b=1">x</a>')).toBe(
      `<a href="https://example.com/a?b=1" ${LINK_ATTRS}>x</a>`,
    );
    expect(sanitizeHtml('<a href="http://example.com">x</a>')).toBe(
      `<a href="http://example.com" ${LINK_ATTRS}>x</a>`,
    );
    expect(sanitizeHtml('<a href="mailto:a@b.c">m</a>')).toBe(
      `<a href="mailto:a@b.c" ${LINK_ATTRS}>m</a>`,
    );
  });

  it('keeps plain text and its line breaks untouched', () => {
    expect(sanitizeHtml('line one\nline two')).toBe('line one\nline two');
  });

  it('returns an empty string for an empty input', () => {
    expect(sanitizeHtml('')).toBe('');
  });

  it('reduces h1 and h2 to their text so the page outline stays intact', () => {
    expect(sanitizeHtml('<h1>big</h1><h2>medium</h2><h4>small</h4>')).toBe(
      'bigmedium<h4>small</h4>',
    );
  });
});

describe('sanitizeHtml · attacks', () => {
  const attacks: readonly (readonly [string, string, string])[] = [
    ['script', '<p>a</p><script>alert(1)</script>', '<p>a</p>'],
    ['img onerror', '<img src=x onerror=alert(1)>text', 'text'],
    ['iframe', '<iframe src="https://evil.test"></iframe>after', 'after'],
    [
      'style element and attribute',
      '<style>body{display:none}</style><p style="color:red">s</p>',
      '<p>s</p>',
    ],
    ['form', '<form action="https://evil.test"><input name=x></form>t', 't'],
    ['svg onload', '<svg onload=alert(1)><circle/></svg>ok', 'ok'],
    ['inline handler', '<p onclick="alert(1)">x</p>', '<p>x</p>'],
    ['mutation XSS', '<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>', ''],
  ];

  it.each(attacks)('removes %s and keeps the harmless text around it', (_name, input, expected) => {
    expect(sanitizeHtml(input)).toBe(expected);
  });

  const badLinks: readonly (readonly [string, string])[] = [
    ['javascript:', 'javascript:alert(1)'],
    ['JAVASCRIPT: in capitals', 'JaVaScRiPt:alert(1)'],
    ['data:', 'data:text/html,<script>alert(1)</script>'],
    ['a protocol-relative URL', '//evil.test/x'],
    ['a relative URL', '/podcast/1'],
  ];

  it.each(badLinks)('drops the href of a link to %s and gives it no target', (_name, href) => {
    expect(sanitizeHtml(`<a href="${href}">x</a>`)).toBe('<a>x</a>');
  });

  it('drops a handler from an otherwise valid link but keeps the link', () => {
    expect(sanitizeHtml('<a href="https://e.com" onclick="alert(1)">x</a>')).toBe(
      `<a href="https://e.com" ${LINK_ATTRS}>x</a>`,
    );
  });

  it('does not keep any attribute but href', () => {
    const output = sanitizeHtml('<p class="a" id="b" title="c" data-x="d">x</p>');

    expect(output).toBe('<p>x</p>');
  });
});
