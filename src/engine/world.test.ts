import test from 'node:test';
import assert from 'node:assert/strict';
import { gatesAround, distanceM } from '../game/dungeons';
import { rollItem, equipmentBonus } from '../game/loot';
import { applyXp, rankForLevel } from '../game/levels';

test('gates are deterministic and not empty', () => {
  const a = gatesAround(52.52, 13.405);
  const b = gatesAround(52.52, 13.405);
  assert.deepEqual(a, b);
  assert.ok(a.length > 10);
});

test('haversine is about right (1 degree latitude ~ 111 km)', () => {
  const d = distanceM(0, 0, 1, 0);
  assert.ok(d > 110000 && d < 112000);
});

test('legendary drops are rarer at rank E than at rank S', () => {
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const count = (r: 'E' | 'S') => Array.from({ length: 4000 }, () => rollItem(r, rnd)).filter((i) => i.rarity === 'legendary').length;
  assert.ok(count('S') > count('E'));
});

test('only equipped items add bonuses', () => {
  const bonus = equipmentBonus([
    { id: 1, name: 'x', slot: 'weapon', rarity: 'rare', bonuses: { strength: 3 }, equipped: true },
    { id: 2, name: 'y', slot: 'ring', rarity: 'rare', bonuses: { strength: 5 }, equipped: false },
  ]);
  assert.equal(bonus.strength, 3);
});

test('xp rolls over into levels and ranks', () => {
  const r = applyXp(4, 90, 200);
  assert.ok(r.level >= 5 && r.levelsGained >= 1);
  assert.equal(rankForLevel(5), 'D');
});
