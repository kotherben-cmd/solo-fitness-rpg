export type CalorieMode = 'lose' | 'maintain' | 'gain';
export type Sex = 'm' | 'f';
export const MODE_LABEL: Record<CalorieMode, string> = { lose: 'Abbau', maintain: 'Halten', gain: 'Aufbau' };
export const ACTIVITY: { v: number; label: string }[] = [
  { v: 1.2, label: 'Wenig' },
  { v: 1.375, label: 'Leicht' },
  { v: 1.55, label: 'Mittel' },
  { v: 1.725, label: 'Hoch' },
];

/** Mifflin-St Jeor basal metabolic rate (kcal/day). */
export function bmr(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'm' ? 5 : -161);
}

export type Plan = { bmr: number; tdee: number; target: number; burnGoal: number };

/** Daily plan: maintenance (TDEE) -500 for fat loss, +300 for muscle gain. Never below 1200 kcal. */
export function dailyPlan(weightKg: number, heightCm: number, age: number, sex: Sex, activity: number, mode: CalorieMode): Plan {
  const b = bmr(weightKg, heightCm, age, sex);
  const tdee = b * activity;
  const target = Math.max(1200, Math.round(tdee + (mode === 'lose' ? -500 : mode === 'gain' ? 300 : 0)));
  const burnGoal = mode === 'lose' ? 400 : mode === 'gain' ? 200 : 300;
  return { bmr: Math.round(b), tdee: Math.round(tdee), target, burnGoal };
}
