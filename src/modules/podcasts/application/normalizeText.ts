/** Lowercases, trims and strips diacritics so "Tiësto" and "tiesto" compare equal. */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
