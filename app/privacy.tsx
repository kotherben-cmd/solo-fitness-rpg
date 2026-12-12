import { useState } from 'react';
import { ScrollView, Share, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { colors } from '../src/theme/colors';
import { supabase } from '../src/lib/supabase';
import { useSession } from '../src/state/session';

export const PRIVACY_TEXT = [
  'Kamera: Die Frontkamera wird nur während einer Übung genutzt. Die Auswertung läuft auf deinem Handy. Es werden keine Videos oder Bilder gespeichert oder übertragen.',
  'Gesundheitsdaten: Gewicht, Größe, Geburtsjahr, Schritte und Trainingsdaten sind Gesundheitsdaten. Du gibst sie freiwillig an. Sie werden mit deinem Konto in unserer Datenbank (Supabase, EU-Region) gespeichert und sind nur für dich sichtbar.',
  'Standort: Wird nur für die Weltkarte und Läufe verwendet und nicht gespeichert.',
  'Sichtbar für andere: Spielername, Level, Rang und Attribute. Körperdaten sind nie öffentlich.',
  'Deine Rechte: Du kannst deine Daten jederzeit exportieren und dein Konto samt aller Daten löschen (Profil → Konto löschen).',
];

export default function Privacy() {
  const router = useRouter();
  const { session } = useSession();
  const [msg, setMsg] = useState<string | null>(null);

  const exportData = async () => {
    const uid = session?.user.id;
    if (!uid) return;
    const tables = ['profiles', 'weight_logs', 'quest_logs', 'dungeon_runs', 'inventory'] as const;
    const out: Record<string, unknown> = {};
    for (const t of tables) {
      const { data } = await supabase.from(t).select('*').eq(t === 'profiles' ? 'id' : 'user_id', uid);
      out[t] = data;
    }
    await Share.share({ message: JSON.stringify(out, null, 2), title: 'Meine Daten' });
    setMsg('Export erstellt.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title="Datenschutz">
          {PRIVACY_TEXT.map((t) => (
            <Text key={t} style={{ color: colors.text, marginBottom: 10 }}>{t}</Text>
          ))}
        </SystemWindow>
        {msg ? <Text style={{ color: colors.accent }}>{msg}</Text> : null}
        <SystemButton label="Meine Daten exportieren" onPress={exportData} />
        <SystemButton label="Zurück" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
