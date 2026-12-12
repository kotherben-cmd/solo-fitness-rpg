import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { StatBar } from '../../src/components/StatBar';
import { colors, fonts } from '../../src/theme/colors';
import { DAILY_QUESTS, useSession } from '../../src/state/session';
import { getStepsToday } from '../../src/services/steps';
import { caloriesForSteps } from '../../src/engine/calories';
import type { ExerciseId } from '../../src/engine/types';
import { hoursLeftToday, JOB_CHANGE_LEVEL } from '../../src/game/system';

const EXERCISE: Record<string, ExerciseId> = { pushups: 'pushup', squats: 'squat', situps: 'situp' };

export default function Quests() {
  const router = useRouter();
  const { completedToday, completeQuest, weightKg, kcalToday, profile, penaltyToday, weekly, claimWeekly } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const [steps, setSteps] = useState<number | null>(null);
  const done = DAILY_QUESTS.filter((q) => completedToday.has(q.id)).length;

  // Steps come from the OS (Health Connect / CoreMotion), so they include everything counted in the background.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getStepsToday().then(async (s) => {
        if (!alive) return;
        setSteps(s);
        const q = DAILY_QUESTS.find((x) => x.id === 'steps');
        if (q && s != null && s >= q.target && !completedToday.has('steps')) {
          const e = await completeQuest(q, s);
          if (alive) setErr(e);
        }
      });
      return () => {
        alive = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [completedToday.has('steps')]),
  );

  const stepKcal = steps ? caloriesForSteps(steps, weightKg) : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title="Tägliche Quest: Training zur Stärke">
          <Text style={{ color: colors.accent, fontWeight: '800', textAlign: 'center', fontSize: 16 }}>
            ZIEL [{done}/{DAILY_QUESTS.length}]
          </Text>
          <Text style={{ color: colors.text, marginTop: 6 }}>Heute verbrannt: {Math.round(kcalToday + stepKcal)} kcal</Text>
          <Text style={{ color: colors.danger, marginTop: 8, fontWeight: '700' }}>
            WARNUNG: Wird die Quest nicht erledigt, folgt eine Strafe (-20 % XP). Verbleibende Zeit: {hoursLeftToday()} Std.
          </Text>
          <Text style={{ color: colors.textDim, marginTop: 4, fontSize: 12 }}>Übungen zählen nur bei sauberer Technik.</Text>
          {err ? <Text style={{ color: colors.danger, marginTop: 8 }}>{err}</Text> : null}
        </SystemWindow>
        {penaltyToday > 0 ? (
          <SystemWindow title="[ Strafquest ]">
            <Text style={{ color: colors.danger }}>Gestern verpasst: -{penaltyToday} XP. Erledige heute alle Quests, um die Strafzone zu verlassen.</Text>
          </SystemWindow>
        ) : null}
        {profile && profile.level >= JOB_CHANGE_LEVEL ? (
          <SystemWindow title="[ Jobwechsel-Quest ]">
            <Text style={{ color: colors.gold }}>Du hast Level {JOB_CHANGE_LEVEL} erreicht. Dein Job „Nachtwandler“ ist freigeschaltet.</Text>
          </SystemWindow>
        ) : null}
        <SystemWindow title="Wochenmissionen">
          {[
            { id: 'w_quests', name: '15 Quests in dieser Woche', have: weekly?.quests ?? 0, need: 15, reward: '+200 XP, +100 Gold' },
            { id: 'w_days', name: 'An 5 verschiedenen Tagen trainieren', have: weekly?.days ?? 0, need: 5, reward: '+150 XP, +80 Gold' },
            { id: 'w_dungeons', name: '3 Dungeons bezwingen', have: weekly?.dungeons ?? 0, need: 3, reward: '+250 XP, +120 Gold' },
          ].map((m) => {
            const claimed = weekly?.claimed?.includes(m.id) ?? false;
            const ready = m.have >= m.need && !claimed;
            return (
              <View key={m.id} style={{ marginBottom: 12 }}>
                <StatBar label={`${m.name} [${Math.min(m.have, m.need)}/${m.need}]`} value={Math.min(m.have, m.need)} max={m.need} color={claimed ? colors.success : colors.accent} />
                <Text style={{ color: colors.gold, fontFamily: fonts.body, fontSize: 13, marginBottom: 6 }}>{m.reward}</Text>
                <SystemButton label={claimed ? 'Abgeholt' : ready ? 'Belohnung abholen' : 'Noch nicht geschafft'} disabled={!ready} onPress={async () => setErr(await claimWeekly(m.id))} />
              </View>
            );
          })}
        </SystemWindow>
        {DAILY_QUESTS.map((q) => {
          const finished = completedToday.has(q.id);
          const ex = EXERCISE[q.id];
          return (
            <SystemWindow key={q.id} title={q.title} style={finished ? { opacity: 0.5 } : undefined}>
              <Text style={{ color: colors.text }}>{q.description}</Text>
              <Text style={{ color: finished ? colors.success : colors.accent, fontWeight: '800', marginTop: 4 }}>
                [{finished ? q.target : q.id === 'steps' ? Math.min(steps ?? 0, q.target) : 0}/{q.target}] {q.unit}
              </Text>
              <Text style={{ color: colors.textDim, marginVertical: 6 }}>
                +{q.xp} XP · +{q.statGain} {q.stat}
              </Text>
              {q.id === 'steps' ? (
                steps == null ? (
                  <Text style={{ color: colors.textDim }}>Schrittdaten nicht verfügbar (Berechtigung oder Dev-Build nötig).</Text>
                ) : (
                  <StatBar label="SCHRITTE" value={Math.min(steps, q.target)} max={q.target} color={colors.success} />
                )
              ) : null}
              {ex ? (
                <SystemButton
                  label={finished ? 'Erledigt' : 'Kamera starten'}
                  disabled={finished}
                  onPress={() => router.push({ pathname: '/exercise', params: { exercise: ex, target: String(q.target), questId: q.id } })}
                />
              ) : null}
              {q.id === 'run' ? (
                <SystemButton label={finished ? 'Erledigt' : 'Lauf starten'} disabled={finished} onPress={() => router.push('/run')} />
              ) : null}
              {finished ? <Text style={{ color: colors.success, marginTop: 6 }}>Abgeschlossen</Text> : null}
            </SystemWindow>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
