import { isMuted, setMuted } from '../../src/lib/sound';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { Field } from '../../src/components/Field';
import { WeightChart } from '../../src/components/WeightChart';
import { CalorieTracker } from '../../src/components/CalorieTracker';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { IGNORE_DISTANCE_KEY } from '../../src/lib/settings';

const WEEK_MS = 5 * 24 * 3600 * 1000;


export default function Profile() {
  const router = useRouter();
  const { profile, weights, weightKg, addWeight, signOut, deleteAccount } = useSession();
  const [soundOn, setSoundOn] = useState(!isMuted());
  const [input, setInput] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [ignoreDistance, setIgnoreDistance] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(IGNORE_DISTANCE_KEY).then((v) => setIgnoreDistance(v === '1'));
  }, []);

  const start = Number(profile?.start_weight_kg ?? weightKg);
  const diff = weightKg - start;
  const last = weights.length ? new Date(weights[weights.length - 1].logged_at).getTime() : 0;
  const due = Date.now() - last >= WEEK_MS;
  const bmi = profile?.height_cm ? weightKg / (profile.height_cm / 100) ** 2 : null;

  const save = async () => {
    const kg = Number(input.replace(',', '.'));
    if (!(kg >= 30 && kg <= 300)) return setErr('Bitte ein Gewicht zwischen 30 und 300 kg eingeben.');
    setErr(await addWeight(kg));
    setInput('');
  };

  const confirmDelete = () =>
    Alert.alert('Konto löschen?', 'Alle deine Daten (Profil, Gewicht, Quests, Items, Freunde) werden unwiderruflich gelöscht.', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Endgültig löschen', style: 'destructive', onPress: async () => setErr(await deleteAccount()) },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title="Körperdaten">
          <Text style={{ color: colors.text }}>Bei Installation: {start} kg</Text>
          <Text style={{ color: colors.text }}>Jetzt: {weightKg} kg ({diff >= 0 ? '+' : ''}{diff.toFixed(1)} kg)</Text>
          {bmi ? <Text style={{ color: colors.textDim }}>BMI {bmi.toFixed(1)} · Größe {profile?.height_cm} cm</Text> : null}
          <View style={{ marginTop: 12 }}>
            <WeightChart data={weights} />
          </View>
        </SystemWindow>
        <SystemWindow title={due ? 'Messung fällig (alle 5 Tage)' : 'Neue Messung'}>
          <Text style={{ color: colors.textDim, marginBottom: 8 }}>
            {due ? 'Das System fordert eine neue Messung an. Wiege dich morgens vor dem Essen.' : 'Alle 5 Tage erinnert dich das System per Benachrichtigung. Du kannst aber jederzeit messen.'}
          </Text>
          <Field label="Gewicht (kg)" value={input} onChangeText={setInput} keyboardType="decimal-pad" />
          {err ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{err}</Text> : null}
          <SystemButton label="Gewicht speichern" onPress={save} disabled={!input} />
        </SystemWindow>
        <CalorieTracker />
        <SystemWindow title="Einstellungen">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, flex: 1, paddingRight: 8 }}>Dungeon-Entfernung ignorieren (zum Testen von zu Hause)</Text>
            <Switch
              value={ignoreDistance}
              onValueChange={(v) => {
                setIgnoreDistance(v);
                AsyncStorage.setItem(IGNORE_DISTANCE_KEY, v ? '1' : '0');
              }}
            />
          </View>
        </SystemWindow>
        <SystemButton label="Datenschutz und Daten" onPress={() => router.push('/privacy')} />
        <SystemButton
          label={soundOn ? 'Sound: an' : 'Sound: aus'}
          onPress={async () => {
            await setMuted(soundOn);
            setSoundOn(!soundOn);
          }}
        />
        <SystemButton label="Abmelden" onPress={signOut} />
        <SystemButton label="Konto löschen" onPress={confirmDelete} />
      </ScrollView>
    </SafeAreaView>
  );
}
