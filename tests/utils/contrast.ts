/** Contrast ratio between two colors, as WCAG 2 defines it (1:1 to 21:1). */
export function contrastRatio(first: string, second: string): number {
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/** The custom properties of a CSS text whose value is a hex color, by name without the dashes. */
export function readTokens(css: string): Record<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens: Record<string, string> = {};
  for (const [, name, value] of withoutComments.matchAll(
    /--([a-z0-9-]+):\s*(#[0-9a-f]{3,6})\s*;/gi,
  )) {
    if (name !== undefined && value !== undefined) {
      tokens[name] = value;
    }
  }
  return tokens;
}

/** Relative luminance of a hex color (WCAG 2). */
function luminance(hex: string): number {
  const [red, green, blue] = toChannels(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
}

/** The red, green and blue channels of a hex color, from 0 to 1. */
function toChannels(hex: string): number[] {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) {
    throw new Error(`"${hex}" is not a hex color`);
  }
  // "#abc" is shorthand for "#aabbcc".
  const full = match[1].length === 3 ? match[1].replace(/./g, '$&$&') : match[1];
  return [full.slice(0, 2), full.slice(2, 4), full.slice(4, 6)].map(
    (pair) => parseInt(pair, 16) / 255,
  );
}
