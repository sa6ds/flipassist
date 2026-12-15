// Product dates are stored as "MM-DD-YYYY" strings. Older data may also contain
// "MM/DD/YYYY", "MM/DD/YY" or "YYYY-MM-DD", so parsing accepts all of those.

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Parses a stored product date into a local Date (midnight), or null.
 * Doesn't rely on `new Date("MM-DD-YYYY")`, which Safari can't parse.
 */
export function parseDate(value?: string | null): Date | null {
  if (!value) return null;

  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);

  const us = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2}|\d{4})$/);
  if (us) {
    const year = us[3].length === 2 ? 2000 + +us[3] : +us[3];
    return new Date(year, +us[1] - 1, +us[2]);
  }

  const fallback = new Date(value);
  return isNaN(fallback.getTime()) ? null : fallback;
}

/** Date -> "MM-DD-YYYY" (the storage format). */
export function formatDate(date: Date): string {
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${date.getFullYear()}`;
}

/** Any accepted date string -> "MM-DD-YYYY", or "" if it can't be parsed. */
export function normalizeDate(value?: string | null): string {
  const date = parseDate(value);
  return date ? formatDate(date) : "";
}

/** Any accepted date string -> "YYYY-MM-DD", the format <input type="date"> needs. */
export function toInputDate(value?: string | null): string {
  const date = parseDate(value);
  return date
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : "";
}

/** Milliseconds since epoch for sorting; unparseable dates sort first. */
export function dateValue(value?: string | null): number {
  return parseDate(value)?.getTime() ?? 0;
}

/** Whole calendar days from `start` to `end`. */
export function daysBetween(start: Date, end: Date): number {
  // Rounding absorbs the hour gained or lost at daylight saving changes.
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

const UNITS: [label: string, seconds: number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "3 days ago" style relative time for an ISO timestamp. */
export function timeSince(value: string | number): string {
  const timestamp =
    typeof value === "number" ? value : new Date(value).getTime();
  if (isNaN(timestamp)) return "unknown";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  for (const [label, size] of UNITS) {
    const count = Math.floor(seconds / size);
    if (count > 0) return `${count} ${label}${count === 1 ? "" : "s"} ago`;
  }
  return "just now";
}
