import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SystemWindow } from './SystemWindow';
import { SystemButton } from './SystemButton';
import { Field } from './Field';
import { Segmented } from './Analytics';
import { colors, fonts } from '../theme/colors';
import { supabase } from '../lib/supabase';
import { useSession } from '../state/session';
import { ACTIVITY, CalorieMode, dailyPlan, MODE_LABEL, Sex } from '../game/nutrition';

type Food = { id: number; kcal: number; label: string | null };
const MODES: CalorieMode[] = ['lose', 'maintain', 'gain'];

/** Calorie tracker: daily target from Mifflin-St Jeor (build up / cut down), eaten vs. burned vs. remaining. */
export function CalorieTracker() {
  const { profile, weightKg, kcalToday, session } = useSession();
  const uid = session?.user.id;
  const [mode, setMode] = useState<CalorieMode>('lose');
  const [activity, setActivity] = useState(1.375);
  const [sex, setSex] = useState<Sex>('m');
  const [food, setFood] = useState<Food[]>([]);
  const [kcal, setKcal] = useState('');
  const [label, setLabel] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!uid) return;
    const { data: pr } = await supabase.from('user_prefs').select('calorie_mode, activity, sex').eq('user_id', uid).maybeSingle();
    if (pr) {
      setMode(pr.calorie_mode as CalorieMode);
      setActivity(Number(pr.activity));
      setSex(pr.sex as Sex);
    }
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    const { data: f } = await supabase.from('food_logs').select('id, kcal, label').eq('user_id', uid).gte('logged_at', since.toISOString()).order('logged_at');
    setFood((f ?? []) as Food[]);
  }, [uid]);
  useEffect(() => {
    load();
  }, [load]);

  const savePrefs = async (m: CalorieMode, a: number, s: Sex) => {
    setMode(m);
    setActivity(a);
    setSex(s);
    if (uid) await supabase.from('user_prefs').upsert({ user_id: uid, calorie_mode: m, activity: a, sex: s });
  };
  const add = async () => {
    const v = Math.round(Number(kcal.replace(',', '.')));
    if (!(v >= 1 && v <= 5000)) return setErr('Bitte 1 bis 5000 kcal eingeben.');
    if (!uid) return;
    const { error } = await supabase.from('food_logs').insert({ user_id: uid, kcal: v, label: label.trim() || null });
    if (error) return setErr(error.message);
    setErr(null);
    setKcal('');
    setLabel('');
    load();
  };
  const remove = async (id: number) => {
    await supabase.from('food_logs').delete().eq('id', id);
    load();
  };

  const age = profile?.birth_year ? new Date().getFullYear() - profile.birth_year : 30;
  const plan = dailyPlan(weightKg, profile?.height_cm ?? 175, age, sex, activity, mode);
  const eaten = food.reduce((a, f) => a + f.kcal, 0);
  const burned = Math.round(kcalToday);
  const rest = plan.target - eaten + burned;

  const tile = (name: string, value: string, color: string) => (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderWidth: 1, borderColor: colors.borderDim, backgroundColor: 'rgba(8,24,58,0.6)' }}>
      <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 11, letterSpacing: 2 }}>{name}</Text>
      <Text style={{ color, fontFamily: fonts.display, fontSize: 16, marginTop: 2 }}>{value}</Text>
    </View>
  );
  const chip = (text: string, on: boolean, press: () => void) => (
    <Pressable onPress={press} style={{ paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1.5, borderColor: on ? colors.border : colors.borderDim, backgroundColor: on ? 'rgba(47,208,255,0.15)' : 'transparent' }}>
      <Text style={{ color: on ? colors.accent : colors.textDim, fontFamily: fonts.body, fontSize: 14 }}>{text}</Text>
    </Pressable>
  );

  return (
    <SystemWindow title="Kalorien">
      <Segmented options={MODES.map((m) => MODE_LABEL[m])} value={MODES.indexOf(mode)} onChange={(i) => savePrefs(MODES[i], activity, sex)} />
      <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 16, marginTop: 12 }}>
        {mode === 'lose' ? 'Abbau: Du solltest heute höchstens' : mode === 'gain' ? 'Aufbau: Du solltest heute etwa' : 'Halten: Du solltest heute etwa'}{' '}
        <Text style={{ color: colors.gold, fontFamily: fonts.display }}>{plan.target} kcal</Text> essen
        {' '}und ca. <Text style={{ color: colors.accent, fontFamily: fonts.display }}>{plan.burnGoal} kcal</Text> durch Training verbrennen.
      </Text>
      <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 13, marginTop: 2 }}>Grundumsatz {plan.bmr} kcal · Tagesbedarf {plan.tdee} kcal (Mifflin-St Jeor, {weightKg} kg, {profile?.height_cm ?? 175} cm, {age} J.)</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        {tile('ESSEN', `${eaten}`, colors.gold)}
        {tile('VERBRANNT', `${burned}`, '#FF8A3C')}
        {tile('REST', `${rest}`, rest >= 0 ? colors.success : colors.danger)}
      </View>
      <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 12, marginTop: 4 }}>Rest = Ziel - gegessen + durch Quests verbrannt (kcal heute).</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {chip('Mann', sex === 'm', () => savePrefs(mode, activity, 'm'))}
        {chip('Frau', sex === 'f', () => savePrefs(mode, activity, 'f'))}
        {ACTIVITY.map((a) => chip(`Aktivität: ${a.label}`, a.v === activity, () => savePrefs(mode, a.v, sex)))}
      </View>
      <View style={{ marginTop: 14 }}>
        <Field label="Gegessene kcal" value={kcal} onChangeText={setKcal} keyboardType="number-pad" />
        <Field label="Was? (optional)" value={label} onChangeText={setLabel} />
        {err ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{err}</Text> : null}
        <SystemButton label="Eintragen" onPress={add} disabled={!kcal} />
      </View>
      {food.map((f) => (
        <View key={f.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.borderDim }}>
          <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 15, flex: 1, paddingRight: 10 }}>{f.label ?? 'Mahlzeit'} · {f.kcal} kcal</Text>
          <Text onPress={() => remove(f.id)} style={{ color: colors.danger, fontFamily: fonts.body, fontSize: 14 }}>löschen</Text>
        </View>
      ))}
    </SystemWindow>
  );
}
