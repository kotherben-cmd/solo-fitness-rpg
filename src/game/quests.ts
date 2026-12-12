export type StatKey = 'strength' | 'endurance' | 'agility' | 'vitality';

export type QuestDef = {
  id: string;
  title: string;
  description: string;
  target: number;
  unit: string;
  xp: number;
  stat: StatKey;
  statGain: number;
  /** How completion will be verified. Only 'manual' works until Phase 2. */
  verification: 'pose-ai' | 'steps' | 'gps' | 'manual';
};

export const DAILY_QUESTS: QuestDef[] = [
  { id: 'pushups', title: 'Liegestütze', description: '10 saubere Wiederholungen', target: 10, unit: 'Wdh.', xp: 40, stat: 'strength', statGain: 1, verification: 'pose-ai' },
  { id: 'squats', title: 'Kniebeugen', description: '15 saubere Wiederholungen', target: 15, unit: 'Wdh.', xp: 40, stat: 'agility', statGain: 1, verification: 'pose-ai' },
  { id: 'situps', title: 'Sit-ups', description: '15 saubere Wiederholungen', target: 15, unit: 'Wdh.', xp: 30, stat: 'vitality', statGain: 1, verification: 'pose-ai' },
  { id: 'run', title: 'Lauf', description: '2 km laufen', target: 2, unit: 'km', xp: 60, stat: 'endurance', statGain: 2, verification: 'gps' },
  { id: 'steps', title: 'Schritte', description: '6000 Schritte gehen', target: 6000, unit: 'Schritte', xp: 30, stat: 'endurance', statGain: 1, verification: 'steps' },
];

export const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
