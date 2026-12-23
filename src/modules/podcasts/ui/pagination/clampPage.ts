/** The page shown for the raw `?page=` value: always a whole number between 1 and `pageCount`. */
export function clampPage(raw: string | null, pageCount: number): number {
  const last = Math.max(1, pageCount);
  if (raw === null || !/^\d+$/.test(raw)) {
    return 1;
  }
  return Math.min(Math.max(Number(raw), 1), last);
}
