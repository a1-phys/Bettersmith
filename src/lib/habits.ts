const DAY_MS = 86_400_000;

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Current streak length ending today or yesterday, given a set of logged YYYY-MM-DD dates. */
export function computeStreak(loggedDates: string[]): number {
  const dates = new Set(loggedDates);
  if (dates.size === 0) return 0;

  let cursor = new Date();
  const todayStr = toDateOnly(cursor);
  if (!dates.has(todayStr)) {
    cursor = new Date(cursor.getTime() - DAY_MS);
  }

  let streak = 0;
  while (dates.has(toDateOnly(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}

export function todayDateOnly(): string {
  return toDateOnly(new Date());
}

export function daysAgoDateOnly(days: number): string {
  return toDateOnly(new Date(Date.now() - days * DAY_MS));
}
