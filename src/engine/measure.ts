import { angle, angleToVertical, bestSide, sidePoints } from './geometry';
import { ExerciseId, Measurements, PoseFrame } from './types';

const avg = (a: number, b: number) => (a + b) / 2;

/**
 * Extracts the exercise specific measurements from a pose frame.
 * Returns null when too few joints are visible, so the frame is ignored.
 */
export function measure(exercise: ExerciseId, f: PoseFrame): Measurements | null {
  switch (exercise) {
    case 'pushup': {
      // primary: elbow angle; form: body line shoulder-hip-ankle (straight = 180)
      const elbow = bestSide((s) => {
        const p = sidePoints(f, s, ['shoulder', 'elbow', 'wrist']);
        return p ? angle(p[0], p[1], p[2]) : null;
      }, avg);
      const line = bestSide((s) => {
        const p = sidePoints(f, s, ['shoulder', 'hip', 'ankle']);
        return p ? angle(p[0], p[1], p[2]) : null;
      }, avg);
      return elbow == null || line == null ? null : { primary: elbow, form: line };
    }
    case 'squat': {
      // primary: knee angle; form: torso lean from vertical in degrees
      const knee = bestSide((s) => {
        const p = sidePoints(f, s, ['hip', 'knee', 'ankle']);
        return p ? angle(p[0], p[1], p[2]) : null;
      }, avg);
      const lean = bestSide((s) => {
        const p = sidePoints(f, s, ['shoulder', 'hip']);
        return p ? angleToVertical(p[1], p[0]) : null;
      }, avg);
      return knee == null || lean == null ? null : { primary: knee, form: lean };
    }
    case 'situp': {
      // primary: hip angle shoulder-hip-knee; form: knee angle (knees must stay bent)
      const hip = bestSide((s) => {
        const p = sidePoints(f, s, ['shoulder', 'hip', 'knee']);
        return p ? angle(p[0], p[1], p[2]) : null;
      }, avg);
      const knee = bestSide((s) => {
        const p = sidePoints(f, s, ['hip', 'knee', 'ankle']);
        return p ? angle(p[0], p[1], p[2]) : null;
      }, avg);
      return hip == null || knee == null ? null : { primary: hip, form: knee };
    }
  }
}
