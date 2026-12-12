import { ExerciseId, Measurements, RepEvent } from './types';

type Config = {
  /** primary angle at or below which the "bottom/contracted" position counts as reached */
  deepAt: number;
  /** primary angle at or above which the "start/extended" position counts as reached */
  extendedAt: number;
  /** form value must stay >= (or <=, see formMode) this threshold during the whole rep */
  formLimit: number;
  formMode: 'min' | 'max';
  formIssue: string;
  deepIssue: string;
  extendIssue: string;
  /** reps faster than this are rejected as sloppy (ms) */
  minRepMs: number;
};

export const EXERCISE_CONFIG: Record<ExerciseId, Config> = {
  pushup: {
    deepAt: 90, extendedAt: 155, formLimit: 155, formMode: 'min',
    formIssue: 'Körper gerade halten (Hüfte nicht durchhängen oder hochschieben)',
    deepIssue: 'Tiefer runter (Ellbogen auf 90 Grad)',
    extendIssue: 'Arme oben komplett strecken', minRepMs: 900,
  },
  squat: {
    deepAt: 95, extendedAt: 160, formLimit: 55, formMode: 'max',
    formIssue: 'Oberkörper aufrechter halten',
    deepIssue: 'Tiefer in die Hocke (Oberschenkel parallel)',
    extendIssue: 'Oben die Hüfte komplett strecken', minRepMs: 1000,
  },
  situp: {
    deepAt: 80, extendedAt: 130, formLimit: 120, formMode: 'max',
    formIssue: 'Knie angewinkelt lassen',
    deepIssue: 'Oberkörper höher aufrichten',
    extendIssue: 'Unten den Rücken ganz ablegen', minRepMs: 1000,
  },
};

type Phase = 'waiting' | 'down';

/**
 * State machine that counts a repetition only when the movement is complete
 * (full depth + full extension) and the form stayed inside the limit.
 * Bad reps are reported with valid=false and do not count.
 */
export class RepCounter {
  private cfg: Config;
  private phase: Phase = 'waiting';
  private smoothed: number | null = null;
  private minPrimary = 180;
  private worstForm: number;
  private startedAt = 0;
  validReps = 0;
  invalidReps = 0;

  constructor(public readonly exercise: ExerciseId) {
    this.cfg = EXERCISE_CONFIG[exercise];
    this.worstForm = this.cfg.formMode === 'min' ? 180 : 0;
  }

  /** Feed one measurement; returns an event when a rep boundary is crossed. */
  update(m: Measurements, tMs: number): RepEvent | null {
    const a = (this.smoothed = this.smoothed == null ? m.primary : this.smoothed * 0.5 + m.primary * 0.5);
    const c = this.cfg;
    const extended = c.extendedAt >= c.deepAt;

    // For pushup/squat the "start" is the large angle; for situp the start is the large angle too.
    if (this.phase === 'waiting') {
      if (a >= c.extendedAt) {
        this.minPrimary = 180;
        this.resetForm();
        this.startedAt = tMs;
      } else if (a < c.extendedAt - 10 && this.startedAt > 0) {
        this.phase = 'down';
      }
      return null;
    }

    // phase === 'down'
    this.minPrimary = Math.min(this.minPrimary, a);
    this.worstForm = c.formMode === 'min' ? Math.min(this.worstForm, m.form) : Math.max(this.worstForm, m.form);

    if (a >= c.extendedAt && extended) {
      const ev = this.finishRep(tMs);
      this.phase = 'waiting';
      this.startedAt = tMs;
      this.minPrimary = 180;
      this.resetForm();
      return ev;
    }
    return null;
  }

  private resetForm() {
    this.worstForm = this.cfg.formMode === 'min' ? 180 : 0;
  }

  private finishRep(tMs: number): RepEvent {
    const c = this.cfg;
    const issues: string[] = [];
    const deepOk = this.minPrimary <= c.deepAt;
    const formOk = c.formMode === 'min' ? this.worstForm >= c.formLimit : this.worstForm <= c.formLimit;
    const tempoOk = tMs - this.startedAt >= c.minRepMs;
    if (!deepOk) issues.push(c.deepIssue);
    if (!formOk) issues.push(c.formIssue);
    if (!tempoOk) issues.push('Langsamer und kontrollierter ausführen');

    // Score: depth 40, form 40, tempo 20
    const depthPts = deepOk ? 40 : Math.max(0, 40 - (this.minPrimary - c.deepAt) * 1.5);
    const formDelta = c.formMode === 'min' ? c.formLimit - this.worstForm : this.worstForm - c.formLimit;
    const formPts = formOk ? 40 : Math.max(0, 40 - formDelta * 2);
    const score = Math.round(depthPts + formPts + (tempoOk ? 20 : 5));
    const valid = deepOk && formOk && tempoOk;
    if (valid) this.validReps += 1;
    else this.invalidReps += 1;
    return { type: 'rep', valid, score, issues };
  }
}
