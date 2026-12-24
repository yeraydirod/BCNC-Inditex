import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio, readTokens } from '../utils/contrast';

const tokens = readTokens(readFileSync('src/shared/ui/styles/tokens.css', 'utf8'));

function color(name: string): string {
  const value = tokens[name];
  if (value === undefined) {
    throw new Error(`tokens.css has no color token --${name}`);
  }
  return value;
}

/** WCAG 2.2 AA: 4.5:1 for text and 3:1 for the boundary of a form control and focus indicators. */
const TEXT = 4.5;
const UI = 3;

// The surfaces text sits on: the page, the cards and the striped table rows.
const SURFACES = ['color-background', 'color-surface', 'color-row-alt'];

describe('text contrast', () => {
  it.each([
    ['color-text', SURFACES],
    ['color-text-muted', SURFACES],
    ['color-primary', SURFACES],
    ['color-primary-dark', SURFACES],
  ] as const)('%s reaches 4.5:1 on every surface', (foreground, backgrounds) => {
    for (const background of backgrounds) {
      expect(
        contrastRatio(color(foreground), color(background)),
        `${foreground} on ${background}`,
      ).toBeGreaterThanOrEqual(TEXT);
    }
  });

  it.each([
    ['badge, current page and GO HOME', 'color-primary'],
    ['GO HOME on hover', 'color-primary-dark'],
  ])('white text on the background of the %s reaches 4.5:1', (_where, background) => {
    expect(contrastRatio(color('color-surface'), color(background))).toBeGreaterThanOrEqual(TEXT);
  });
});

describe('contrast of the interface', () => {
  it('the border of the filter field reaches 3:1 against its background', () => {
    expect(
      contrastRatio(color('color-border-strong'), color('color-surface')),
    ).toBeGreaterThanOrEqual(UI);
  });

  it('the focus ring reaches 3:1 on every surface it can appear on', () => {
    for (const background of SURFACES) {
      expect(
        contrastRatio(color('color-focus'), color(background)),
        `color-focus on ${background}`,
      ).toBeGreaterThanOrEqual(UI);
    }
  });
});

describe('coverage of the checks', () => {
  const COVERED_AS_TEXT = new Set([
    'color-text',
    'color-text-muted',
    'color-primary',
    'color-primary-dark',
    'color-surface',
  ]);

  it('every token a stylesheet uses as text color is one of the checked ones', () => {
    const used = new Set<string>();
    for (const file of globSync('src/**/*.css')) {
      for (const [, name] of readFileSync(file, 'utf8').matchAll(
        /^\s*color:\s*var\(--([a-z0-9-]+)\)/gm,
      )) {
        if (name !== undefined) {
          used.add(name);
        }
      }
    }

    expect(used.size).toBeGreaterThan(0);
    expect([...used].filter((name) => !COVERED_AS_TEXT.has(name))).toEqual([]);
  });
});
