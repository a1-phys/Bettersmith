export type Badge = { id: string; label: string };

export function computeBadges(stats: {
  habitCount: number;
  maxStreak: number;
  totalPushups: number;
}): Badge[] {
  const badges: Badge[] = [];

  if (stats.habitCount >= 1) badges.push({ id: "first-habit", label: "First habit" });
  if (stats.maxStreak >= 7) badges.push({ id: "streak-7", label: "7-day streak" });
  if (stats.maxStreak >= 30) badges.push({ id: "streak-30", label: "30-day streak" });
  if (stats.totalPushups >= 100) badges.push({ id: "pushups-100", label: "100 push-ups club" });
  if (stats.totalPushups >= 1000) badges.push({ id: "pushups-1000", label: "1,000 push-ups club" });

  return badges;
}
