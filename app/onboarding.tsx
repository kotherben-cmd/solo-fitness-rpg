import { useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '../src/state/session';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { Field } from '../src/components/Field';
import { colors } from '../src/theme/colors';

const num = (s: string) => Number(s.replace(',', '.'));

export default function Onboarding() {
  const { createProfile, signOut } = useSession();
  const [username, setUsername] = useState('');
  const [height, setHeight] = useState('');
  const [year, setYear] = useState('');
  const [weight, setWeight] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);

  const valid =
    consent &&
    username.trim().length >= 3 && num(height) >= 100 && num(height) <= 250 && num(year) >= 1920 && num(year) <= new Date().getFullYear() - 10 && num(weight) >= 30 && num(weight) <= 300;

  const submit = async () => {
    setBusy(true);
    const e = await createProfile({ username: username.trim(), height_cm: num(height), birth_year: num(year), weight_kg: num(weight) });
    setBusy(false);
    setErr(e);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title="Spieler erwacht">
          <Text style={{ color: colors.textDim, marginBottom: 16 }}>
            Das System braucht deine Ausgangswerte. Dein Startgewicht wird im Profil gespeichert, jede Woche misst du neu.
          </Text>
          <Field label="Spielername" value={username} onChangeText={setUsername} />
          <Field label="Größe (cm)" value={height} onChangeText={setHeight} keyboardType="numeric" />
          <Field label="Geburtsjahr" value={year} onChangeText={setYear} keyboardType="numeric" />
          <Field label="Gewicht (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Switch value={consent} onValueChange={setConsent} />
            <Text style={{ color: colors.textDim, flex: 1, marginLeft: 8, fontSize: 12 }}>
              Ich willige ein, dass meine Gesundheitsdaten (Gewicht, Größe, Alter, Training) gespeichert werden. Die Kamera-Auswertung läuft nur auf meinem Gerät. Widerruf jederzeit durch Konto löschen.
            </Text>
          </View>
          {err ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{err}</Text> : null}
          <SystemButton label="Los geht's" onPress={submit} disabled={!valid || busy} />
        </SystemWindow>
        <Text onPress={signOut} style={{ color: colors.textDim, textAlign: 'center', marginTop: 16 }}>Abmelden</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
