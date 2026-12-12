import { Keypoint, KeypointName, PoseFrame } from './types';

export const MIN_SCORE = 0.3;

/** Angle ABC at point B in degrees (0-180). */
export function angle(a: Keypoint, b: Keypoint, c: Keypoint): number {
  const v1 = { x: a.x - b.x, y: a.y - b.y };
  const v2 = { x: c.x - b.x, y: c.y - b.y };
  const dot = v1.x * v2.x + v1.y * v2.y;
  const m = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
  if (m === 0) return NaN;
  return (Math.acos(Math.max(-1, Math.min(1, dot / m))) * 180) / Math.PI;
}

/** Angle between segment a->b and the vertical axis, 0 = upright. */
export function angleToVertical(a: Keypoint, b: Keypoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return (Math.atan2(Math.abs(dx), Math.abs(dy)) * 180) / Math.PI;
}

type Side = 'left' | 'right';

/** Returns the keypoints of one body side if all are confident enough. */
export function sidePoints(frame: PoseFrame, side: Side, names: string[]): Keypoint[] | null {
  const pts: Keypoint[] = [];
  for (const n of names) {
    const p = frame[`${side}_${n}` as KeypointName];
    if (!p || p.score < MIN_SCORE) return null;
    pts.push(p);
  }
  return pts;
}

/** Averages a per-side measurement over the sides that are visible. */
export function bestSide<T>(fn: (side: Side) => T | null, combine: (a: T, b: T) => T): T | null {
  const l = fn('left');
  const r = fn('right');
  if (l && r) return combine(l, r);
  return l ?? r;
}
