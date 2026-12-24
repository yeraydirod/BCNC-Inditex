import { describe, expect, it } from 'vitest';
import { contrastRatio, readTokens } from './contrast';

describe('contrastRatio', () => {
  it('is 21:1 between black and white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('is 1:1 between a color and itself', () => {
    expect(contrastRatio('#337ab7', '#337ab7')).toBeCloseTo(1, 5);
  });

  it('does not depend on the order of the colors', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(
      contrastRatio('#ffffff', '#777777'),
      10,
    );
  });

  it('matches known WCAG values', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });

  it('accepts three-digit hex colors and upper case', () => {
    expect(contrastRatio('#FFF', '#000')).toBeCloseTo(21, 5);
  });

  it('rejects anything that is not a hex color', () => {
    expect(() => contrastRatio('red', '#ffffff')).toThrow(/hex color/);
  });
});

describe('readTokens', () => {
  it('reads the custom properties whose value is a hex color', () => {
    const css = `
      :root {
        --color-primary: #337ab7;
        --color-text: #333;
      }
    `;

    expect(readTokens(css)).toEqual({ 'color-primary': '#337ab7', 'color-text': '#333' });
  });

  it('ignores comments and values that are not hex colors', () => {
    const css = `
      /* --color-old: #000000; */
      :root {
        --space-1: 0.25rem;
        --shadow-card: 0 1px 3px rgb(0 0 0 / 15%);
        --color-border: #e7e7e7;
      }
    `;

    expect(readTokens(css)).toEqual({ 'color-border': '#e7e7e7' });
  });
});
