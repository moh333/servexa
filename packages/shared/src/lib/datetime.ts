/**
 * Helpers between the API's UTC ISO timestamps and the browser's local time.
 * A "local date-time" here is the `YYYY-MM-DDTHH:mm` string a date + time
 * input pair produces, read in the viewer's timezone.
 */

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** YYYY-MM-DD of a Date in the viewer's timezone. */
export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** YYYY-MM-DD in the viewer's timezone for an API timestamp. */
export function isoToLocalDateKey(iso: string): string {
  return toLocalDateKey(new Date(iso));
}

/** Parses YYYY-MM-DD as a local calendar date at midnight. */
export function parseLocalDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** `YYYY-MM-DDTHH:mm` (local) to a UTC ISO string for the API. */
export function localDateTimeToIso(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/** API timestamp to `YYYY-MM-DDTHH:mm` in the viewer's timezone. */
export function isoToLocalDateTime(iso: string | null | undefined): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${toLocalDateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** The viewer's IANA timezone, sent so the API can bound days locally. */
export function viewerTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}
