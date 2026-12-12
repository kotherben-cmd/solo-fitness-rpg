import { useEffect, useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { Field } from '../../src/components/Field';
import { WeightChart } from '../../src/components/WeightChart';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { IGNORE_DISTANCE_KEY } from '../../src/lib/settings';

const WEEK_MS = 7 * 24 * 3600 * 1000;


export default function Profile() {
  const router = useRouter();
  const { profile, weights, weightKg, addWeight, signOut, deleteAccount } = useSession();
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

  const weeklyReminder = async () => {
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return Alert.alert('Benachrichtigungen sind ausgeschaltet.');
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Wöchentliche Messung', body: 'Das System fordert deine neue Gewichtsmessung an.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: 8, minute: 0 },
    });
    Alert.alert('Erinnerung gesetzt: jeden Sonntag um 8 Uhr.');
  };

  const confirmDelete = () =>
    Alert.alert('Konto löschen?', 'Alle deine Daten (Profil, Gewicht, Quests, Items, Freunde) werden unwiderruflich gelöscht.', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Endgültig löschen', style: 'destructive', onPress: async () => setErr(await deleteAccount()) },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title="Körperdaten">
          <Text style={{ color: colors.text }}>Bei Installation: {start} kg</Text>
          <Text style={{ color: colors.text }}>Jetzt: {weightKg} kg ({diff >= 0 ? '+' : ''}{diff.toFixed(1)} kg)</Text>
          {bmi ? <Text style={{ color: colors.textDim }}>BMI {bmi.toFixed(1)} · Größe {profile?.height_cm} cm</Text> : null}
          <View style={{ marginTop: 12 }}>
            <WeightChart data={weights} />
          </View>
        </SystemWindow>
        <SystemWindow title={due ? 'Wöchentliche Messung fällig' : 'Neue Messung'}>
          <Text style={{ color: colors.textDim, marginBottom: 8 }}>
            {due ? 'Das System fordert eine neue Messung an. Wiege dich morgens vor dem Essen.' : 'Deine nächste Pflichtmessung ist in einigen Tagen fällig, du kannst aber jederzeit messen.'}
          </Text>
          <Field label="Gewicht (kg)" value={input} onChangeText={setInput} keyboardType="decimal-pad" />
          {err ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{err}</Text> : null}
          <SystemButton label="Gewicht speichern" onPress={save} disabled={!input} />
          <View style={{ height: 8 }} />
          <SystemButton label="Wöchentlich erinnern" onPress={weeklyReminder} />
        </SystemWindow>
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
        <SystemButton label="Abmelden" onPress={signOut} />
        <SystemButton label="Konto löschen" onPress={confirmDelete} />
      </ScrollView>
    </SafeAreaView>
  );
}
