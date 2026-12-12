import type { Rank } from './levels';
import type { ExerciseId } from '../engine/types';

export type Requirement = { exercise: ExerciseId; reps: number };
export type Gate = {
  id: string;
  lat: number;
  lng: number;
  rank: Rank;
  name: string;
  requirements: Requirement[];
  xp: number;
};

export const RANKS: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

const REQUIREMENTS: Record<Rank, Requirement[]> = {
  E: [{ exercise: 'pushup', reps: 10 }],
  D: [{ exercise: 'pushup', reps: 15 }, { exercise: 'squat', reps: 20 }],
  C: [{ exercise: 'pushup', reps: 20 }, { exercise: 'squat', reps: 30 }, { exercise: 'situp', reps: 20 }],
  B: [{ exercise: 'pushup', reps: 30 }, { exercise: 'squat', reps: 40 }, { exercise: 'situp', reps: 30 }],
  A: [{ exercise: 'pushup', reps: 40 }, { exercise: 'squat', reps: 60 }, { exercise: 'situp', reps: 40 }],
  S: [{ exercise: 'pushup', reps: 60 }, { exercise: 'squat', reps: 80 }, { exercise: 'situp', reps: 60 }],
};
const XP: Record<Rank, number> = { E: 60, D: 120, C: 220, B: 380, A: 600, S: 1000 };
export const MIN_LEVEL: Record<Rank, number> = { E: 1, D: 3, C: 8, B: 15, A: 25, S: 40 };

const NAME_A = ['Verlassene', 'Düstere', 'Gefrorene', 'Verfluchte', 'Vergessene', 'Brennende'];
const NAME_B = ['Krypta', 'Mine', 'Festung', 'Höhle', 'Katakombe', 'Zitadelle'];

/** Small deterministic PRNG so every player sees the same gates at the same place. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CELL_DEG = 0.003; // about 330 m

const cellSeed = (ix: number, iy: number) => ((ix * 73856093) ^ (iy * 19349663)) >>> 0;

/** Haversine distance in meters. */
export function distanceM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** The gate of one grid cell, or null when the cell is empty (about 40% of cells hold a gate). */
export function gateForCell(ix: number, iy: number): Gate | null {
  const rnd = mulberry32(cellSeed(ix, iy));
  if (rnd() > 0.4) return null;
  // Rank distribution: mostly low, rare high.
  const roll = rnd();
  const rank: Rank = roll < 0.4 ? 'E' : roll < 0.65 ? 'D' : roll < 0.82 ? 'C' : roll < 0.93 ? 'B' : roll < 0.985 ? 'A' : 'S';
  return {
    id: `${ix}:${iy}`,
    lat: (ix + 0.1 + rnd() * 0.8) * CELL_DEG,
    lng: (iy + 0.1 + rnd() * 0.8) * CELL_DEG,
    rank,
    name: `${NAME_A[Math.floor(rnd() * NAME_A.length)]} ${NAME_B[Math.floor(rnd() * NAME_B.length)]}`,
    requirements: REQUIREMENTS[rank],
    xp: XP[rank],
  };
}

/** Energy cost per gate rank (mirrors the server). */
export const ENERGY_COST: Record<Rank, number> = { E: 1, D: 1, C: 2, B: 2, A: 3, S: 4 };
export const MAX_ENERGY = 5;
export const isRift = (id: string) => id.startsWith('rift:');

/** Virtual "rift" gate for matchmaking: no GPS needed, fixed rank. */
export function riftGate(rank: Rank): Gate {
  return { id: `rift:${rank}`, lat: 0, lng: 0, rank, name: `Riss-Raid Rang ${rank}`, requirements: REQUIREMENTS[rank], xp: XP[rank] };
}

export function gateById(id: string): Gate | null {
  if (isRift(id)) {
    const r = id.slice(5) as Rank;
    return RANKS.includes(r) ? riftGate(r) : null;
  }
  const [ix, iy] = id.split(':').map(Number);
  if (!Number.isInteger(ix) || !Number.isInteger(iy)) return null;
  return gateForCell(ix, iy);
}

/** Gates in a (2*radiusCells+1)^2 grid of cells around a position. */
export function gatesAround(lat: number, lng: number, radiusCells = 5): Gate[] {
  const cx = Math.floor(lat / CELL_DEG);
  const cy = Math.floor(lng / CELL_DEG);
  const out: Gate[] = [];
  for (let dx = -radiusCells; dx <= radiusCells; dx++) {
    for (let dy = -radiusCells; dy <= radiusCells; dy++) {
      const g = gateForCell(cx + dx, cy + dy);
      if (g) out.push(g);
    }
  }
  return out;
}

export const ENTER_RADIUS_M = 150;
