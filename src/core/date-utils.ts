// =====================================================================
// Date Utilities
// =====================================================================

/** Get today's date as ISO string (YYYY-MM-DD) */
export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Add days to a date string, return new ISO date string */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Human-readable "time ago" string from timestamp */
export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
