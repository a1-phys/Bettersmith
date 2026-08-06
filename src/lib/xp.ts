const XP_PER_LEVEL = 100;

export function levelForXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

/** Fraction (0-1) of progress through the current level. */
export function levelProgress(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

const LEVEL_TITLES: { min: number; title: string }[] = [
  { min: 1, title: "Novice" },
  { min: 3, title: "Apprentice" },
  { min: 6, title: "Adept" },
  { min: 11, title: "Expert" },
  { min: 21, title: "Master" },
  { min: 41, title: "Legend" },
];

export function titleForLevel(level: number): string {
  let title = LEVEL_TITLES[0].title;
  for (const tier of LEVEL_TITLES) {
    if (level >= tier.min) title = tier.title;
  }
  return title;
}
