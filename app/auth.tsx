import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../src/lib/supabase';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { Field } from '../src/components/Field';
import { colors } from '../src/theme/colors';

export default function Auth() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    const { data, error } =
      mode === 'in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) setMsg(error.message);
    else if (mode === 'up' && !data.session) setMsg('Bestätige deine E-Mail und melde dich dann an.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16, justifyContent: 'center' }}>
      <SystemWindow title={mode === 'in' ? 'Anmeldung' : 'Spieler registrieren'}>
        <Field label="E-Mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Field label="Passwort" value={password} onChangeText={setPassword} secureTextEntry />
        {msg ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{msg}</Text> : null}
        <SystemButton label={mode === 'in' ? 'Anmelden' : 'Registrieren'} onPress={submit} disabled={busy || !email || password.length < 6} />
        <View style={{ height: 12 }} />
        <SystemButton label={mode === 'in' ? 'Neuer Spieler' : 'Ich habe schon ein Konto'} onPress={() => setMode(mode === 'in' ? 'up' : 'in')} />
      </SystemWindow>
    </SafeAreaView>
  );
}
