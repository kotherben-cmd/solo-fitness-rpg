import { ExerciseId } from './types';

/** MET values (Compendium of Physical Activities, rounded) and seconds per repetition. */
const MET: Record<ExerciseId, { met: number; secPerRep: number }> = {
  pushup: { met: 8.0, secPerRep: 3 },
  squat: { met: 5.0, secPerRep: 3 },
  situp: { met: 3.8, secPerRep: 3 },
};

/** kcal = MET x weight(kg) x hours */
export function caloriesForReps(exercise: ExerciseId, reps: number, weightKg: number): number {
  const { met, secPerRep } = MET[exercise];
  return met * weightKg * ((reps * secPerRep) / 3600);
}

/** Walking energy is roughly 0.0005 kcal per step per kg of body weight. */
export function caloriesForSteps(steps: number, weightKg: number): number {
  return steps * weightKg * 0.0005;
}

/** Running burns about 1.0 kcal per kg per km. */
export function caloriesForRun(km: number, weightKg: number): number {
  return km * weightKg * 1.0;
}
