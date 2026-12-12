import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { applyXp } from '../game/levels';
import { DAILY_QUESTS, startOfToday, QuestDef } from '../game/quests';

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
};

type Ctx = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  completedToday: Set<string>;
  refresh: () => Promise<void>;
  createProfile: (p: { username: string; height_cm: number; birth_year: number; weight_kg: number }) => Promise<string | null>;
  completeQuest: (q: QuestDef, reps?: number, techniqueScore?: number) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [completedToday, setCompleted] = useState<Set<string>>(new Set());

  const load = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null);
      setCompleted(new Set());
      return;
    }
    const { data: p } = await supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
    setProfile((p as Profile) ?? null);
    const { data: logs } = await supabase
      .from('quest_logs')
      .select('quest_type')
      .eq('user_id', s.user.id)
      .gte('completed_at', startOfToday().toISOString());
    setCompleted(new Set((logs ?? []).map((l: { quest_type: string }) => l.quest_type)));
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

  const value = useMemo<Ctx>(
    () => ({
      ready,
      session,
      profile,
      completedToday,
      refresh: () => load(session),
      createProfile: async ({ username, height_cm, birth_year, weight_kg }) => {
        if (!session) return 'Nicht angemeldet';
        const { error } = await supabase
          .from('profiles')
          .insert({ id: session.user.id, username, height_cm, birth_year, start_weight_kg: weight_kg });
        if (error) return error.code === '23505' ? 'Dieser Name ist schon vergeben' : error.message;
        const { error: wErr } = await supabase.from('weight_logs').insert({ user_id: session.user.id, weight_kg });
        if (wErr) return wErr.message;
        await load(session);
        return null;
      },
      completeQuest: async (q, reps, techniqueScore) => {
        if (!session || !profile) return 'Nicht angemeldet';
        if (completedToday.has(q.id)) return null;
        const { error } = await supabase
          .from('quest_logs')
          .insert({ user_id: session.user.id, quest_type: q.id, reps: reps ?? q.target, technique_score: techniqueScore ?? null });
        if (error) return error.message;
        const next = applyXp(profile.level, profile.xp, q.xp);
        const { error: pErr } = await supabase
          .from('profiles')
          .update({ level: next.level, xp: next.xp, rank: next.rank, [q.stat]: profile[q.stat] + q.statGain })
          .eq('id', session.user.id);
        if (pErr) return pErr.message;
        await load(session);
        return null;
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [ready, session, profile, completedToday, load],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

export { DAILY_QUESTS };
