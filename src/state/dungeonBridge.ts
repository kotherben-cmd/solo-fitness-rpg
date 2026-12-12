import type { ExerciseId } from '../engine/types';

/** Passes the result of a camera exercise back to the dungeon screen without serialising through the router. */
export const DUNGEON_RESULT: { current: { dungeonId: string; exercise: ExerciseId; reps: number; score: number } | null } = { current: null };
