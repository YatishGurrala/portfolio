const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTH_NAMES_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Parses a location-agnostic calendar date (`YYYY-MM-DD`) or ISO timestamp
 * without local timezone drift (so `2026-11-29` never shifts to `2026-11-28`
 * in Americas timezones).
 */
export function parseArticleDate(raw: string): CalendarDateParts | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const calMatch = CALENDAR_DATE_PATTERN.exec(trimmed);
  if (calMatch) {
    const year = Number(calMatch[1]);
    const month = Number(calMatch[2]);
    const day = Number(calMatch[3]);
    return isValidCalendarDate(year, month, day) ? { year, month, day } : null;
  }

  // Fallback for full ISO timestamps (e.g. from DB records)
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return {
    year: parsed.getUTCFullYear(),
    month: parsed.getUTCMonth() + 1,
    day: parsed.getUTCDate(),
  };
}

export function normalizeCalendarDate(raw: string): string | null {
  const parts = parseArticleDate(raw);
  if (!parts) {
    return null;
  }
  const yyyy = String(parts.year).padStart(4, "0");
  const mm = String(parts.month).padStart(2, "0");
  const dd = String(parts.day).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatArticleDisplayDate(raw: string, style: "long" | "short" = "long"): string {
  const parts = parseArticleDate(raw);
  if (!parts) {
    return raw;
  }
  const monthName =
    style === "long" ? MONTH_NAMES_LONG[parts.month - 1] : MONTH_NAMES_SHORT[parts.month - 1];
  return `${monthName} ${parts.day}, ${parts.year}`;
}

/**
 * Converts a calendar date (`YYYY-MM-DD`) or ISO timestamp to UTC midnight ISO-8601
 * for JSON Feed 1.1 and Schema.org structured data.
 */
export function toIsoUtcTimestamp(raw: string): string {
  const parts = parseArticleDate(raw);
  if (!parts) {
    return new Date(0).toISOString();
  }
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 0, 0, 0)).toISOString();
}

/**
 * Converts a calendar date (`YYYY-MM-DD`) or ISO timestamp to RFC 822 format
 * required by RSS 2.0 `<pubDate>`.
 */
export function toRfc822Date(raw: string): string {
  const parts = parseArticleDate(raw);
  if (!parts) {
    return new Date(0).toUTCString();
  }
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 0, 0, 0));
  const dow = WEEKDAYS_SHORT[utc.getUTCDay()];
  const dd = String(parts.day).padStart(2, "0");
  const mon = MONTH_NAMES_SHORT[parts.month - 1];
  return `${dow}, ${dd} ${mon} ${parts.year} 00:00:00 GMT`;
}

/**
 * Returns today's calendar date (`YYYY-MM-DD`) in UTC for deterministic
 * future-scheduled publication gating.
 */
export function getTodayUtcCalendarDate(now: Date = new Date()): string {
  const yyyy = String(now.getUTCFullYear()).padStart(4, "0");
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns true if the given calendar date is strictly in the future relative
 * to `referenceDate` (default: today's UTC calendar date).
 */
export function isFutureCalendarDate(
  raw: string,
  referenceDate: string = getTodayUtcCalendarDate()
): boolean {
  const target = parseArticleDate(raw);
  const ref = parseArticleDate(referenceDate);
  if (!target || !ref) {
    return false;
  }
  const targetMs = Date.UTC(target.year, target.month - 1, target.day);
  const refMs = Date.UTC(ref.year, ref.month - 1, ref.day);
  return targetMs > refMs;
}

/**
 * Sorts newest first using numeric UTC epoch milliseconds derived from calendar date parts.
 */
export function compareArticleDatesDesc(a: string, b: string): number {
  const aParts = parseArticleDate(a);
  const bParts = parseArticleDate(b);
  const aTime = aParts ? Date.UTC(aParts.year, aParts.month - 1, aParts.day) : 0;
  const bTime = bParts ? Date.UTC(bParts.year, bParts.month - 1, bParts.day) : 0;
  return bTime - aTime;
}
