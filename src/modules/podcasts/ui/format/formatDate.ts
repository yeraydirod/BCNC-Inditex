const MISSING = '—';

/** An ISO 8601 date as `d/M/yyyy` in UTC, as the brief shows it (`1/3/2016`). */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return MISSING;
  }
  const parts = [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()];
  return parts.map(String).join('/');
}
