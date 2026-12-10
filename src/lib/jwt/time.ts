/** NumericDate helpers. JWT times are seconds since the Unix epoch (RFC 7519 §2). */

export function nowInSeconds(nowMs: number): number {
  return Math.floor(nowMs / 1000);
}

export function isNumericDate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/** Valid NumericDate range that JavaScript `Date` can represent. */
function toDate(seconds: number): Date | null {
  const date = new Date(seconds * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** e.g. `2026-01-31 13:45:00 UTC` */
export function formatUtc(seconds: number): string {
  const date = toDate(seconds);
  if (!date) return "Out of range";
  return `${date
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d{3}Z$/, "")} UTC`;
}

/** Local time in the browser's time zone (or `timeZone` when given). */
export function formatLocal(seconds: number, locale?: string, timeZone?: string): string {
  const date = toDate(seconds);
  if (!date) return "Out of range";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone,
  }).format(date);
}

/** Human duration, e.g. `2d 3h 4m 5s`. Uses the absolute value. */
export function formatDuration(totalSeconds: number): string {
  let s = Math.floor(Math.abs(totalSeconds));
  if (s === 0) return "0s";
  const units: [string, number][] = [
    ["y", 365 * 24 * 3600],
    ["d", 24 * 3600],
    ["h", 3600],
    ["m", 60],
    ["s", 1],
  ];
  const parts: string[] = [];
  for (const [label, size] of units) {
    if (s >= size) {
      parts.push(`${Math.floor(s / size)}${label}`);
      s %= size;
    }
    if (parts.length === 3) break;
  }
  return parts.join(" ");
}

/** `in 5m 3s` or `2h 1m ago`. */
export function formatRelative(targetSeconds: number, nowSeconds: number): string {
  const delta = targetSeconds - nowSeconds;
  if (delta === 0) return "now";
  return delta > 0 ? `in ${formatDuration(delta)}` : `${formatDuration(delta)} ago`;
}

export const TIME_CLAIMS = ["exp", "nbf", "iat"] as const;
