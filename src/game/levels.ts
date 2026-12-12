export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

/** XP needed to advance from `level` to `level + 1`. */
export const xpForNextLevel = (level: number) => 100 + (level - 1) * 50;

export function rankForLevel(level: number): Rank {
  if (level >= 50) return 'S';
  if (level >= 35) return 'A';
  if (level >= 22) return 'B';
  if (level >= 12) return 'C';
  if (level >= 5) return 'D';
  return 'E';
}

/** Adds XP and rolls over into new levels. */
export function applyXp(level: number, xp: number, gained: number) {
  let l = level;
  let x = xp + gained;
  let levelsGained = 0;
  while (x >= xpForNextLevel(l)) {
    x -= xpForNextLevel(l);
    l += 1;
    levelsGained += 1;
  }
  return { level: l, xp: x, rank: rankForLevel(l), levelsGained };
}
