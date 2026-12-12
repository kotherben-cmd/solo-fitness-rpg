import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { colors } from '../../src/theme/colors';
import { DAILY_QUESTS, useSession } from '../../src/state/session';

const verifyLabel = { 'pose-ai': 'Kamera-KI (Phase 2)', steps: 'Schrittzähler (Phase 1b)', gps: 'GPS-Lauf (Phase 2)', manual: 'manuell' } as const;

export default function Quests() {
  const { completedToday, completeQuest } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const done = DAILY_QUESTS.filter((q) => completedToday.has(q.id)).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title={`Tägliche Quests ${done}/${DAILY_QUESTS.length}`}>
          <Text style={{ color: colors.textDim, marginBottom: 8 }}>
            Entwicklungsmodus: Die Verifikation per Kamera-KI, Schritten und GPS folgt. Bis dahin bestätigst du manuell.
          </Text>
          {err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
        </SystemWindow>
        {DAILY_QUESTS.map((q) => {
          const finished = completedToday.has(q.id);
          return (
            <SystemWindow key={q.id} title={q.title} style={finished ? { opacity: 0.5 } : undefined}>
              <Text style={{ color: colors.text }}>{q.description}</Text>
              <Text style={{ color: colors.textDim, marginVertical: 6 }}>
                +{q.xp} XP · +{q.statGain} {q.stat} · Prüfung: {verifyLabel[q.verification]}
              </Text>
              <View style={{ marginTop: 6 }}>
                <SystemButton
                  label={finished ? 'Erledigt' : 'Manuell bestätigen'}
                  disabled={finished}
                  onPress={async () => setErr(await completeQuest(q))}
                />
              </View>
            </SystemWindow>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
