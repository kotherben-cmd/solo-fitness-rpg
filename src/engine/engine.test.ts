import test from 'node:test';
import assert from 'node:assert/strict';
import { RepCounter } from './repCounter';
import type { RepEvent } from './types';
import { measure } from './measure';
import { angle } from './geometry';
import { caloriesForReps } from './calories';

/** Feeds a sequence of [primary, form] points, 100 ms apart * stepMs. */
function run(ex: 'pushup' | 'squat' | 'situp', seq: Array<[number, number]>, stepMs = 150) {
  const rc = new RepCounter(ex);
  const events: RepEvent[] = [];
  seq.forEach(([primary, form], i) => {
    const e = rc.update({ primary, form }, i * stepMs);
    if (e) events.push(e);
  });
  return { rc, events };
}

const ramp = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));

const pushupRep = (depth: number, line: number): Array<[number, number]> => [
  ...ramp(170, depth, 8), ...ramp(depth, 170, 8),
].map((p) => [p, line] as [number, number]);

test('angle of a straight line is 180', () => {
  assert.ok(Math.abs(angle({ x: 0, y: 0, score: 1 }, { x: 1, y: 0, score: 1 }, { x: 2, y: 0, score: 1 }) - 180) < 1e-6);
});

test('clean pushups are counted', () => {
  const seq = [[170, 175] as [number, number], ...pushupRep(70, 172), ...pushupRep(70, 172), ...pushupRep(70, 172), [170, 175] as [number, number]];
  const { rc } = run('pushup', seq);
  assert.equal(rc.validReps, 3);
  assert.equal(rc.invalidReps, 0);
});

test('shallow pushups do not count', () => {
  const seq = [[170, 175] as [number, number], ...pushupRep(120, 172), ...pushupRep(120, 172)];
  const { rc, events } = run('pushup', seq);
  assert.equal(rc.validReps, 0);
  assert.ok(events.every((e) => !e.valid));
});

test('sagging hips invalidate a pushup', () => {
  const seq = [[170, 175] as [number, number], ...pushupRep(70, 140)];
  const { rc, events } = run('pushup', seq);
  assert.equal(rc.validReps, 0);
  assert.ok(events[0].issues.some((i) => i.includes('Körper')));
});

test('too fast reps do not count', () => {
  const seq = [[170, 175] as [number, number], ...pushupRep(70, 172)];
  const { rc } = run('pushup', seq, 20);
  assert.equal(rc.validReps, 0);
});

test('deep upright squats count, leaning ones do not', () => {
  const good: Array<[number, number]> = [...ramp(170, 80, 10), ...ramp(80, 170, 10)].map((p) => [p, 25]);
  const lean: Array<[number, number]> = [...ramp(170, 80, 10), ...ramp(80, 170, 10)].map((p) => [p, 75]);
  assert.equal(run('squat', [[170, 20], ...good, ...good], 200).rc.validReps, 2);
  assert.equal(run('squat', [[170, 20], ...lean], 200).rc.validReps, 0);
});

test('situps count with bent knees only', () => {
  const up: Array<[number, number]> = [...ramp(150, 60, 10), ...ramp(60, 150, 10)].map((p) => [p, 90]);
  const straightLegs: Array<[number, number]> = [...ramp(150, 60, 10), ...ramp(60, 150, 10)].map((p) => [p, 170]);
  assert.equal(run('situp', [[150, 90], ...up], 200).rc.validReps, 1);
  assert.equal(run('situp', [[150, 90], ...straightLegs], 200).rc.validReps, 0);
});

test('measure ignores frames with low confidence', () => {
  assert.equal(measure('pushup', { left_shoulder: { x: 0, y: 0, score: 0.1 } }), null);
});

test('measure computes a straight-arm pushup frame', () => {
  const k = (x: number, y: number) => ({ x, y, score: 0.9 });
  const m = measure('pushup', {
    left_shoulder: k(0, 0), left_elbow: k(1, 0), left_wrist: k(2, 0),
    left_hip: k(-1, 0), left_ankle: k(-3, 0),
  });
  assert.ok(m && m.primary > 175 && m.form > 175);
});

test('calories scale with weight and reps', () => {
  assert.ok(caloriesForReps('pushup', 20, 80) > caloriesForReps('pushup', 10, 80));
  assert.ok(caloriesForReps('pushup', 10, 90) > caloriesForReps('pushup', 10, 70));
});
