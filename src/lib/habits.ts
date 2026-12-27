/** Days start and end at midnight UK time, whatever time zone the server runs in. */
export const TIME_ZONE = "Europe/London";

// The en-CA locale writes dates as YYYY-MM-DD.
const dateOnlyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The UK calendar date (YYYY-MM-DD) at a moment in time. */
export function toDateOnly(date: Date): string {
  return dateOnlyFormat.format(date);
}

export function todayDateOnly(): string {
  return toDateOnly(new Date());
}

/** The date a number of calendar days before another. Safe across clock changes. */
export function daysBefore(dateOnly: string, days: number): string {
  const date = new Date(`${dateOnly}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

/** The moment a UK date begins, as a UTC timestamp for database queries. */
export function startOfDay(dateOnly: string): string {
  // Midnight is 23:00 UTC the evening before in summer, and 00:00 UTC in winter.
  const summerMidnight = `${daysBefore(dateOnly, 1)}T23:00:00Z`;
  return toDateOnly(new Date(summerMidnight)) === dateOnly
    ? summerMidnight
    : `${dateOnly}T00:00:00Z`;
}

/** Current streak length ending today or yesterday, given a set of logged YYYY-MM-DD dates. */
export function computeStreak(loggedDates: string[], today: string): number {
  const dates = new Set(loggedDates);
  let cursor = dates.has(today) ? today : daysBefore(today, 1);

  let streak = 0;
  while (dates.has(cursor)) {
    streak++;
    cursor = daysBefore(cursor, 1);
  }
  return streak;
}
