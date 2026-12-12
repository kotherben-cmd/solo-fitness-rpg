import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { DAILY_QUESTS, startOfToday, QuestDef, StatKey } from '../game/quests';
import { scheduleWeightReminder } from '../lib/reminders';
import { itemInfo } from '../game/itemCatalog';
import { equipmentBonus, Item, ItemDraft, Rarity, Slot } from '../game/loot';
import { caloriesForReps, caloriesForRun, caloriesForSteps } from '../engine/calories';
import type { ExerciseId } from '../engine/types';
import { useNotices } from './notices';
import { FREE_POINTS_PER_LEVEL } from '../game/system';

export type Profile = {
  id: string;
  username: string;
  height_cm: number | null;
  birth_year: number | null;
  start_weight_kg: number | null;
  level: number;
  xp: number;
  rank: string;
  strength: number;
  endurance: number;
  agility: number;
  vitality: number;
  created_at: string;
  last_penalty_on: string | null;
  stat_points: number;
  gold: number;
};

export type Weekly = { quests: number; days: number; dungeons: number; claimed: string[] };

export type WeightLog = { id: number; weight_kg: number; logged_at: string };

const QUEST_EXERCISE: Record<string, ExerciseId> = { pushups: 'pushup', squats: 'squat', situps: 'situp' };

type Ctx = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  completedToday: Set<string>;
  weights: WeightLog[];
  weightKg: number;
  items: Item[];
  /** base attributes + equipped item bonuses */
  effective: Record<StatKey, number>;
  kcalToday: number;
  penaltyToday: number;
  /** consecutive days with at least one finished quest */
  streak: number;
  /** last 7 days (oldest first): true when at least one quest was finished */
  weekDays: boolean[];
  totalQuests: number;
  bestStreak: number;
  weekXp: number[];
  refresh: () => Promise<void>;
  createProfile: (p: { username: string; height_cm: number; birth_year: number; weight_kg: number }) => Promise<string | null>;
  completeQuest: (q: QuestDef, amount?: number, techniqueScore?: number) => Promise<string | null>;
  addWeight: (kg: number) => Promise<string | null>;
  claimDungeon: (gateId: string, rank: string, score: number, partyId: string | null) => Promise<{ error?: string; drop?: ItemDraft & { xp: number } }>;
  equip: (item: Item) => Promise<string | null>;
  spendPoint: (stat: StatKey) => Promise<string | null>;
  weekly: Weekly | null;
  buy: (offer: string) => Promise<string | null>;
  claimWeekly: (mission: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<string | null>;
};

const SessionContext = createContext<Ctx | null>(null);

/** yyyy-mm-dd of the given date (pass a date already shifted to local time). */
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [completedToday, setCompleted] = useState<Set<string>>(new Set());
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [kcalToday, setKcal] = useState(0);
  const [penaltyToday, setPenalty] = useState(0);
  const [streak, setStreak] = useState(0);
  const [weekDays, setWeekDays] = useState<boolean[]>([false, false, false, false, false, false, false]);
  const [totalQuests, setTotalQuests] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [weekXp, setWeekXp] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [weekly, setWeekly] = useState<Weekly | null>(null);
  const { notify } = useNotices();
  const notifyRef = useRef(notify);
  notifyRef.current = notify;
  const greeted = useRef(false);

  const load = useCallback(async (s: Session | null): Promise<Profile | null> => {
    if (!s) {
      setProfile(null);
      setCompleted(new Set());
      setWeights([]);
      setItems([]);
      setKcal(0);
      return null;
    }
    const uid = s.user.id;
    const { data: p } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    let prof = (p as Profile) ?? null;
    if (!prof) {
      setProfile(null);
      return null;
    }
    const today = startOfToday();
    const { data: logs } = await supabase
      .from('quest_logs')
      .select('quest_type, calories_kcal')
      .eq('user_id', uid)
      .gte('completed_at', today.toISOString());
    const todays = (logs ?? []) as { quest_type: string; calories_kcal: number | null }[];
    setCompleted(new Set(todays.map((l) => l.quest_type)));
    setKcal(todays.reduce((a, l) => a + (l.calories_kcal ?? 0), 0));

    const since = new Date(today.getTime() - 60 * 86400000).toISOString();
    const { data: hist } = await supabase.from('quest_logs').select('completed_at, quest_type').eq('user_id', uid).gte('completed_at', since);
    const local = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const histRows = (hist ?? []) as { completed_at: string; quest_type: string }[];
    const days = new Set(histRows.map((l) => local(new Date(l.completed_at))));
    const xpOf = (t: string) => DAILY_QUESTS.find((q) => q.id === t)?.xp ?? 0;
    setWeekXp(Array.from({ length: 7 }, (_, i) => {
      const key = local(new Date(today.getTime() - (6 - i) * 86400000));
      return histRows.filter((l) => local(new Date(l.completed_at)) === key).reduce((a, l) => a + xpOf(l.quest_type), 0);
    }));
    let best = 0;
    let cur = 0;
    for (let i = 60; i >= 0; i--) {
      if (days.has(local(new Date(today.getTime() - i * 86400000)))) { cur += 1; best = Math.max(best, cur); } else cur = 0;
    }
    setBestStreak(best);
    let cursor = new Date(today);
    if (!days.has(local(cursor))) cursor = new Date(cursor.getTime() - 86400000);
    let run = 0;
    while (days.has(local(cursor))) {
      run += 1;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    scheduleWeightReminder(true);
    setStreak(run);
    setTotalQuests((hist ?? []).length);
    setWeekDays(Array.from({ length: 7 }, (_, i) => days.has(local(new Date(today.getTime() - (6 - i) * 86400000)))));

    const { data: wk } = await supabase.rpc('weekly_status');
    if (wk) setWeekly(wk as Weekly);

    // Penalty Zone is evaluated on the server (once per day, 20% XP when yesterday had no quest).
    const { data: lost } = await supabase.rpc('daily_check', { p_today_start: today.toISOString(), p_today: dayKey(new Date(today.getTime() - today.getTimezoneOffset() * 60000)) });
    setPenalty(Number(lost ?? 0));
    if (Number(lost ?? 0) > 0) {
      notifyRef.current({ title: '[ Strafzone ]', tone: 'warn', lines: ['Du hast gestern keine Quest geschafft.', `Strafe: -${Number(lost)} XP. Heute musst du die Tagesquest erledigen, sonst folgt die nächste Strafe.`] });
      const { data: again } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
      if (again) prof = again as Profile;
    }
    setProfile(prof);

    const { data: w } = await supabase.from('weight_logs').select('id, weight_kg, logged_at').eq('user_id', uid).order('logged_at', { ascending: true });
    setWeights((w ?? []) as WeightLog[]);
    const { data: inv } = await supabase.from('inventory').select('*').eq('user_id', uid).order('created_at', { ascending: false });
    setItems((inv ?? []) as Item[]);
    return prof;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      const p = await load(data.session);
      if (p && !greeted.current) {
        greeted.current = true;
        notifyRef.current({ title: '[ Benachrichtigung ]', lines: ['Tägliche Quest eingetroffen: Training zur Stärke.', 'Ziel: Liegestütze, Kniebeugen, Sit-ups, Lauf und Schritte.', 'Warnung: Wer die Quest nicht erledigt, wird bestraft.'] });
      }
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      load(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const value = useMemo<Ctx>(() => {
    const weightKg = weights.length ? Number(weights[weights.length - 1].weight_kg) : Number(profile?.start_weight_kg ?? 70);
    const bonus = equipmentBonus(items);
    const effective = {
      strength: (profile?.strength ?? 0) + bonus.strength,
      endurance: (profile?.endurance ?? 0) + bonus.endurance,
      agility: (profile?.agility ?? 0) + bonus.agility,
      vitality: (profile?.vitality ?? 0) + bonus.vitality,
    };
    const uid = session?.user.id;

    return {
      ready,
      session,
      profile,
      completedToday,
      weights,
      weightKg,
      items,
      effective,
      kcalToday,
      penaltyToday,
      streak,
      weekDays,
      totalQuests,
      bestStreak,
      weekXp,
      refresh: async () => {
        await load(session);
      },
      createProfile: async ({ username, height_cm, birth_year, weight_kg }) => {
        if (!uid) return 'Nicht angemeldet';
        const { error } = await supabase.from('profiles').insert({ id: uid, username, height_cm, birth_year, start_weight_kg: weight_kg });
        if (error) return error.code === '23505' ? 'Dieser Name ist schon vergeben' : error.message;
        const { error: wErr } = await supabase.from('weight_logs').insert({ user_id: uid, weight_kg });
        if (wErr) return wErr.message;
        await load(session);
        return null;
      },
      completeQuest: async (q, amount, techniqueScore) => {
        if (!uid || !profile) return 'Nicht angemeldet';
        if (completedToday.has(q.id)) return null;
        const n = amount ?? q.target;
        const ex = QUEST_EXERCISE[q.id];
        const kcal = ex ? caloriesForReps(ex, n, weightKg) : q.id === 'run' ? caloriesForRun(n, weightKg) : q.id === 'steps' ? caloriesForSteps(n, weightKg) : 0;
        const { error } = await supabase.rpc('complete_quest', {
          p_quest: q.id,
          p_amount: n,
          p_score: techniqueScore ?? null,
          p_kcal: Math.round(kcal * 10) / 10,
          p_since: startOfToday().toISOString(),
        });
        const after = await load(session);
        if (error) return error.message;
        const notes = [`Quest abgeschlossen: ${q.title}`, `Belohnung: +${q.xp} XP, +${q.statGain} ${q.stat}`];
        notifyRef.current({ title: '[ Benachrichtigung ]', tone: 'reward', lines: notes });
        if (after && after.level > profile.level) {
          notifyRef.current({ title: '[ Level-Up ]', tone: 'reward', lines: [`Level ${after.level} erreicht!`, `Du erhältst ${FREE_POINTS_PER_LEVEL * (after.level - profile.level)} freie Statuspunkte.`] });
        }
        return null;
      },
      claimDungeon: async (gateId, rank, score, partyId) => {
        const { data, error } = await supabase.rpc('claim_dungeon', { p_gate: gateId, p_rank: rank, p_score: score, p_party: partyId, p_since: startOfToday().toISOString() });
        const after = await load(session);
        if (error) return { error: error.message };
        const drop = data as ItemDraft & { xp: number };
        notifyRef.current({ title: '[ Dungeon geschafft ]', tone: 'reward', lines: [`Rang-${rank}-Tor bezwungen`, `+${drop.xp} XP`, `Beute: ${itemInfo(drop.name).name}`], item: { name: drop.name, slot: drop.slot, rarity: drop.rarity } });
        if (after && profile && after.level > profile.level) {
          notifyRef.current({ title: '[ Level-Up ]', tone: 'reward', lines: [`Level ${after.level} erreicht!`, `Du erhältst ${FREE_POINTS_PER_LEVEL * (after.level - profile.level)} freie Statuspunkte.`] });
        }
        return { drop: data as ItemDraft & { xp: number } };
      },
      addWeight: async (kg) => {
        if (!uid) return 'Nicht angemeldet';
        const { error } = await supabase.from('weight_logs').insert({ user_id: uid, weight_kg: kg });
        if (error) return error.message;
        scheduleWeightReminder(); // next reminder in 5 days
        await load(session);
        return null;
      },
      equip: async (item) => {
        if (!uid) return 'Nicht angemeldet';
        if (!item.equipped) {
          // only one item per slot
          await supabase.from('inventory').update({ equipped: false }).eq('user_id', uid).eq('slot', item.slot);
        }
        const { error } = await supabase.from('inventory').update({ equipped: !item.equipped }).eq('id', item.id);
        await load(session);
        return error ? error.message : null;
      },
      weekly,
      buy: async (offer) => {
        const { data, error } = await supabase.rpc('buy_item', { p_item: offer });
        await load(session);
        if (error) return error.message;
        const d = data as { point?: boolean; name?: string; rarity?: string; slot?: string };
        notifyRef.current({
          title: '[ Nachtmarkt ]',
          tone: 'reward',
          lines: d.point ? ['Statuspunkt-Rolle gekauft', 'Du hast 1 freien Statuspunkt erhalten.'] : ['Kauf abgeschlossen', `Erhalten: ${itemInfo(d.name ?? '').name} (${d.rarity})`],
          crate: !d.point && d.name ? offer : undefined,
          item: !d.point && d.name ? { name: d.name, slot: (d.slot ?? null) as Slot | null, rarity: (d.rarity ?? 'common') as Rarity } : undefined,
        });
        return null;
      },
      claimWeekly: async (mission) => {
        const { data, error } = await supabase.rpc('claim_weekly', { p_mission: mission });
        const after = await load(session);
        if (error) return error.message;
        const d = data as { xp: number; gold: number };
        notifyRef.current({ title: '[ Wochenmission ]', tone: 'reward', lines: ['Wochenmission abgeschlossen!', `Belohnung: +${d.xp} XP, +${d.gold} Gold`] });
        if (after && profile && after.level > profile.level) {
          notifyRef.current({ title: '[ Level-Up ]', tone: 'reward', lines: [`Level ${after.level} erreicht!`, `Du erhältst ${FREE_POINTS_PER_LEVEL * (after.level - profile.level)} freie Statuspunkte.`] });
        }
        return null;
      },
      spendPoint: async (stat) => {
        const { error } = await supabase.rpc('spend_stat_point', { p_stat: stat });
        await load(session);
        return error ? error.message : null;
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
      deleteAccount: async () => {
        const { error } = await supabase.rpc('delete_my_account');
        if (error) return error.message;
        await supabase.auth.signOut();
        return null;
      },
    };
  }, [ready, session, profile, completedToday, weights, items, kcalToday, penaltyToday, streak, weekDays, totalQuests, bestStreak, weekXp, weekly, load]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

export { DAILY_QUESTS };
