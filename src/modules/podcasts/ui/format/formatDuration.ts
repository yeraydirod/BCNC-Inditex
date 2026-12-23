const MISSING = '—';
const pad = (value: number) => String(value).padStart(2, '0');

/** Milliseconds as `m:ss`, or `h:mm:ss` from one hour. A missing duration is shown as a dash. */
export function formatDuration(durationMs: number | null): string {
  if (durationMs === null || !(durationMs > 0)) {
    return MISSING;
  }
  const totalSeconds = Math.floor(durationMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? [String(hours), pad(minutes), pad(seconds)].join(':')
    : [String(minutes), pad(seconds)].join(':');
}
