import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { applyXp } from '../game/levels';
import { DAILY_QUESTS, startOfToday, QuestDef, StatKey } from '../game/quests';
import { equipmentBonus, Item, ItemDraft } from '../game/loot';
import { caloriesForReps, caloriesForRun } from '../engine/calories';
import type { ExerciseId } from '../engine/types';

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
};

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
  refresh: () => Promise<void>;
  createProfile: (p: { username: string; height_cm: number; birth_year: number; weight_kg: number }) => Promise<string | null>;
  completeQuest: (q: QuestDef, amount?: number, techniqueScore?: number) => Promise<string | null>;
  addWeight: (kg: number) => Promise<string | null>;
  grantXp: (xp: number) => Promise<string | null>;
  grantLoot: (drop: ItemDraft) => Promise<string | null>;
  equip: (item: Item) => Promise<string | null>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<string | null>;
};

const SessionContext = createContext<Ctx | null>(null);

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

  const load = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null);
      setCompleted(new Set());
      setWeights([]);
      setItems([]);
      setKcal(0);
      return;
    }
    const uid = s.user.id;
    const { data: p } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    let prof = (p as Profile) ?? null;
    if (!prof) {
      setProfile(null);
      return;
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

    // Penalty Zone: a full day without any quest costs 20% of the current XP (levels never drop).
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const accountOlderThanYesterday = new Date(prof.created_at) < yesterday;
    if (accountOlderThanYesterday && prof.last_penalty_on !== dayKey(today)) {
      const { count } = await supabase
        .from('quest_logs')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', uid)
        .gte('completed_at', yesterday.toISOString())
        .lt('completed_at', today.toISOString());
      let lost = 0;
      if ((count ?? 0) === 0) lost = Math.floor(prof.xp * 0.2);
      const { data: upd } = await supabase
        .from('profiles')
        .update({ xp: prof.xp - lost, last_penalty_on: dayKey(today) })
        .eq('id', uid)
        .select('*')
        .maybeSingle();
      if (upd) prof = upd as Profile;
      setPenalty(lost);
    }
    setProfile(prof);

    const { data: w } = await supabase.from('weight_logs').select('id, weight_kg, logged_at').eq('user_id', uid).order('logged_at', { ascending: true });
    setWeights((w ?? []) as WeightLog[]);
    const { data: inv } = await supabase.from('inventory').select('*').eq('user_id', uid).order('created_at', { ascending: false });
    setItems((inv ?? []) as Item[]);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await load(data.session);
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

    const grantXp = async (xp: number, stat?: { key: StatKey; gain: number }) => {
      if (!uid || !profile) return 'Nicht angemeldet';
      const next = applyXp(profile.level, profile.xp, xp);
      const patch: Record<string, unknown> = { level: next.level, xp: next.xp, rank: next.rank };
      if (stat) patch[stat.key] = profile[stat.key] + stat.gain;
      const { error } = await supabase.from('profiles').update(patch).eq('id', uid);
      return error ? error.message : null;
    };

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
      refresh: () => load(session),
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
        const kcal = ex ? caloriesForReps(ex, n, weightKg) : q.id === 'run' ? caloriesForRun(n, weightKg) : 0;
        const { error } = await supabase
          .from('quest_logs')
          .insert({ user_id: uid, quest_type: q.id, reps: Math.round(n), technique_score: techniqueScore ?? null, calories_kcal: Math.round(kcal * 10) / 10 });
        if (error) return error.message;
        const err = await grantXp(q.xp, { key: q.stat, gain: q.statGain });
        await load(session);
        return err;
      },
      addWeight: async (kg) => {
        if (!uid) return 'Nicht angemeldet';
        const { error } = await supabase.from('weight_logs').insert({ user_id: uid, weight_kg: kg });
        if (error) return error.message;
        await load(session);
        return null;
      },
      grantXp: async (xp) => {
        const e = await grantXp(xp);
        await load(session);
        return e;
      },
      grantLoot: async (drop) => {
        if (!uid) return 'Nicht angemeldet';
        const { error } = await supabase.from('inventory').insert({ user_id: uid, ...drop });
        if (error) return error.message;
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
  }, [ready, session, profile, completedToday, weights, items, kcalToday, penaltyToday, load]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

export { DAILY_QUESTS };
