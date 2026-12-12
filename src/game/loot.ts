import type { Rank } from './levels';
import type { StatKey } from './quests';

export type Slot = 'weapon' | 'armor' | 'helmet' | 'boots' | 'ring';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type Bonuses = Partial<Record<StatKey, number>>;

export type ItemDraft = { name: string; slot: Slot; rarity: Rarity; bonuses: Bonuses };
export type Item = ItemDraft & { id: number; equipped: boolean };

export const STAT_LABEL: Record<StatKey, string> = { strength: 'Stärke', endurance: 'Ausdauer', agility: 'Agilität', vitality: 'Vitalität' };
export const SLOTS: Slot[] = ['weapon', 'armor', 'helmet', 'boots', 'ring'];
export const SLOT_LABEL: Record<Slot, string> = { weapon: 'Waffe', armor: 'Rüstung', helmet: 'Helm', boots: 'Stiefel', ring: 'Ring' };
export const RARITY_LABEL: Record<Rarity, string> = { common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten', epic: 'Episch', legendary: 'Legendär', mythic: 'Mythisch' };
export const RARITY_COLOR: Record<Rarity, string> = { common: '#8A94A6', uncommon: '#2EE6A6', rare: '#4DA3FF', epic: '#B26BFF', legendary: '#FFC857', mythic: '#FF4FD8' };

// Original names only (no names from existing franchises).
const NAMES: Record<Slot, string[]> = {
  weapon: ['Schattenklinge', 'Frostzahn', 'Donnerfaust', 'Glutspeer', 'Nachtsichel'],
  armor: ['Aschenpanzer', 'Wolfsfell-Harnisch', 'Runenwams', 'Eisenhaut', 'Mondgewand'],
  helmet: ['Falkenhelm', 'Schädelreif', 'Dunkelkrone', 'Sturmhaube', 'Wächtermaske'],
  boots: ['Windläufer', 'Staubtreter', 'Schattenschritt', 'Felsstampfer', 'Nebelsohlen'],
  ring: ['Siegel der Glut', 'Band der Ausdauer', 'Ring des Wächters', 'Mondstein-Reif', 'Runenband'],
};

const RANK_INDEX: Record<Rank, number> = { E: 0, D: 1, C: 2, B: 3, A: 4, S: 5 };
export const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
const BONUS_BUDGET: Record<Rarity, number> = { common: 1, uncommon: 2, rare: 4, epic: 7, legendary: 11, mythic: 16 };
const STAT_KEYS: StatKey[] = ['strength', 'endurance', 'agility', 'vitality'];
const PREFERRED: Record<Slot, StatKey> = { weapon: 'strength', armor: 'vitality', helmet: 'vitality', boots: 'agility', ring: 'endurance' };

/** Higher gate ranks shift the drop table towards better rarities. party bonus adds a little extra. */
export function rollRarity(rank: Rank, rnd: () => number, partySize = 1): Rarity {
  const r = RANK_INDEX[rank];
  const weights = [60 - r * 10, 28, 9 + r * 3, 2.5 + r * 2.2, 0.5 + r * 1.2 + (partySize - 1) * 0.6, 0.05 + r * 0.3 + (partySize - 1) * 0.1];
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rnd() * total;
  for (let i = 0; i < weights.length; i++) {
    x -= weights[i];
    if (x <= 0) return RARITIES[i];
  }
  return 'common';
}

export function rollItem(rank: Rank, rnd: () => number = Math.random, partySize = 1): ItemDraft {
  const slot = SLOTS[Math.floor(rnd() * SLOTS.length)];
  const rarity = rollRarity(rank, rnd, partySize);
  const names = NAMES[slot];
  const bonuses: Bonuses = {};
  let budget = BONUS_BUDGET[rarity] + Math.floor(RANK_INDEX[rank] / 2);
  bonuses[PREFERRED[slot]] = Math.ceil(budget / 2);
  budget -= bonuses[PREFERRED[slot]]!;
  while (budget > 0) {
    const k = STAT_KEYS[Math.floor(rnd() * STAT_KEYS.length)];
    bonuses[k] = (bonuses[k] ?? 0) + 1;
    budget -= 1;
  }
  return { name: names[Math.floor(rnd() * names.length)], slot, rarity, bonuses };
}

/** Sum of the bonuses of all equipped items. */
export function equipmentBonus(items: Item[]): Required<Bonuses> {
  const total = { strength: 0, endurance: 0, agility: 0, vitality: 0 };
  for (const it of items) {
    if (!it.equipped) continue;
    for (const k of STAT_KEYS) total[k] += it.bonuses[k] ?? 0;
  }
  return total;
}
