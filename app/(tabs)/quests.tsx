import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { StatBar } from '../../src/components/StatBar';
import { colors } from '../../src/theme/colors';
import { DAILY_QUESTS, useSession } from '../../src/state/session';
import { getStepsToday } from '../../src/services/steps';
import { caloriesForSteps } from '../../src/engine/calories';
import type { ExerciseId } from '../../src/engine/types';

const EXERCISE: Record<string, ExerciseId> = { pushups: 'pushup', squats: 'squat', situps: 'situp' };

export default function Quests() {
  const router = useRouter();
  const { completedToday, completeQuest, weightKg, kcalToday } = useSession();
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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title={`Tägliche Quests ${done}/${DAILY_QUESTS.length}`}>
          <Text style={{ color: colors.text }}>Heute verbrannt: {Math.round(kcalToday + stepKcal)} kcal</Text>
          <Text style={{ color: colors.textDim, marginTop: 4 }}>
            Übungen zählen nur bei sauberer Technik. Verpasst du einen ganzen Tag, verlierst du 20 % XP (Penalty Zone).
          </Text>
          {err ? <Text style={{ color: colors.danger, marginTop: 8 }}>{err}</Text> : null}
        </SystemWindow>
        {DAILY_QUESTS.map((q) => {
          const finished = completedToday.has(q.id);
          const ex = EXERCISE[q.id];
          return (
            <SystemWindow key={q.id} title={q.title} style={finished ? { opacity: 0.5 } : undefined}>
              <Text style={{ color: colors.text }}>{q.description}</Text>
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
