import DOMPurify from 'dompurify';

// A private instance, so this policy never leaks into any other use of DOMPurify.
const purify = DOMPurify(window);

const POLICY = {
  ALLOWED_TAGS: [
    'a',
    'b',
    'strong',
    'i',
    'em',
    'u',
    'p',
    'br',
    'ul',
    'ol',
    'li',
    'blockquote',
    'code',
    'pre',
    'h3',
    'h4',
    'h5',
    'h6',
  ],
  ALLOWED_ATTR: ['href'],
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
  // Only absolute web and mail links: no `javascript:`, `data:` or protocol-relative URLs.
  ALLOWED_URI_REGEXP: /^(?:https?|mailto):/i,
};

// Links in third-party text open in a new tab and cannot reach back to this page.
purify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.hasAttribute('href')) {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

/**
 * Turns untrusted HTML (an episode description) into safe HTML: only a closed list of tags,
 * only `href` and only web or mail links survive; the text of anything removed is kept.
 */
export function sanitizeHtml(dirty: string): string {
  return purify.sanitize(dirty, POLICY);
}
