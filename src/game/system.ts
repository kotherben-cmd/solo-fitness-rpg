/** Regeln des "Systems": Titel, Job, Skills und abgeleitete Werte. Alles eigene Namen. */

export const TITLES: [number, string][] = [
  [1, 'Neuling'],
  [5, 'Aufsteiger'],
  [10, 'Eisenwille'],
  [15, 'Schattenläufer'],
  [25, 'Bezwinger der Tore'],
  [40, 'Herrscher der Nacht'],
];

export const titleFor = (level: number) => [...TITLES].reverse().find(([l]) => level >= l)?.[1] ?? 'Neuling';

export const JOB_CHANGE_LEVEL = 10;
export const jobFor = (level: number) => (level >= JOB_CHANGE_LEVEL ? 'Nachtwandler' : 'Anwärter');

export type Skill = { level: number; name: string; text: string };
export const SKILLS: Skill[] = [
  { level: 1, name: 'Ruhiger Atem', text: 'Passiv: Müdigkeit sinkt schneller.' },
  { level: 3, name: 'Eiserne Haltung', text: 'Passiv: Saubere Technik wird bei der Wertung bevorzugt.' },
  { level: 6, name: 'Schneller Schritt', text: 'Passiv: Laufquests fühlen sich leichter an.' },
  { level: 10, name: 'Nachtsicht', text: 'Passiv: Tore in der Nähe werden früher angezeigt.' },
  { level: 15, name: 'Zorn des Tores', text: 'Aktiv: Mehr Beute in Dungeons.' },
];

export const FREE_POINTS_PER_LEVEL = 3;

export type Vitals = { hp: number; hpMax: number; mp: number; mpMax: number; fatigue: number };

/** HP/MP aus Attributen, Müdigkeit aus der heutigen Belastung (0-100). */
export function vitalsFor(eff: { vitality: number; endurance: number }, questsDone: number, kcalToday: number): Vitals {
  const hpMax = 100 + eff.vitality * 10;
  const mpMax = 50 + eff.endurance * 5;
  const fatigue = Math.min(100, Math.round(questsDone * 12 + kcalToday / 8));
  return { hp: Math.round(hpMax * (1 - fatigue / 400)), hpMax, mp: Math.round(mpMax * (1 - fatigue / 250)), mpMax, fatigue };
}

export function hoursLeftToday(now = new Date()) {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 3600000));
}
