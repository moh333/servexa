import { localeTag, type Locale } from '@servexa/shared';

/** "+02:00" / "-03:30", digits in the locale's numbering system. */
export function formatUtcOffset(minutes: number, locale: Locale): string {
  const two = new Intl.NumberFormat(localeTag(locale), {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const sign = minutes < 0 ? '-' : '+';
  const absolute = Math.abs(minutes);
  return `${sign}${two.format(Math.floor(absolute / 60))}:${two.format(absolute % 60)}`;
}

/** The current time in a timezone, or null if the browser does not know it. */
export function formatTimeIn(timezone: string, now: Date, locale: Locale): string | null {
  try {
    return new Intl.DateTimeFormat(localeTag(locale), {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone,
    }).format(now);
  } catch {
    return null;
  }
}

/** Weekday keys by JavaScript day number (0 = Sunday). */
export const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

/** The order the week-start choices are listed in: Saturday first. */
export const WEEK_START_ORDER: readonly number[] = [6, 0, 1, 2, 3, 4, 5];
