import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../src/lib/supabase';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { Field } from '../src/components/Field';
import { colors } from '../src/theme/colors';

export default function Auth() {
  const [mode, setMode] = useState<'in' | 'up' | 'code'>('in');
  const [code, setCode] = useState('');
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
    if (error) {
      if (/confirm/i.test(error.message)) {
        // Account exists but is not confirmed yet: send a fresh code and ask for it.
        await supabase.auth.resend({ type: 'signup', email });
        setMode('code');
        setMsg('Deine E-Mail ist noch nicht bestätigt. Wir haben dir einen neuen Code geschickt.');
      } else setMsg(error.message);
    } else if (mode === 'up' && !data.session) {
      setMode('code');
      setMsg('Wir haben dir einen Code per E-Mail geschickt. Gib ihn hier ein.');
    }
  };

  const verify = async () => {
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: 'signup' });
    setBusy(false);
    if (error) setMsg('Code falsch oder abgelaufen. Tippe auf "Neuen Code senden".');
  };

  const resend = async () => {
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setBusy(false);
    setMsg(error ? error.message : 'Neuer Code ist unterwegs. Schau auch im Spam-Ordner nach.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16, justifyContent: 'center' }}>
      {mode === 'code' ? (
        <SystemWindow title="E-Mail bestätigen">
          <Text style={{ color: colors.textDim, marginBottom: 12, lineHeight: 20 }}>Code aus der E-Mail an {email}:</Text>
          <Field label="Code" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 10))} keyboardType="number-pad" />
          {msg ? <Text style={{ color: colors.accent, marginBottom: 12, lineHeight: 20 }}>{msg}</Text> : null}
          <SystemButton label="Bestätigen" onPress={verify} disabled={busy || code.length < 6} />
          <View style={{ height: 12 }} />
          <SystemButton label="Neuen Code senden" onPress={resend} disabled={busy} />
          <View style={{ height: 12 }} />
          <SystemButton label="Zurück" onPress={() => { setMode('in'); setMsg(null); setCode(''); }} />
        </SystemWindow>
      ) : (
        <SystemWindow title={mode === 'in' ? 'Anmeldung' : 'Spieler registrieren'}>
          <Field label="E-Mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Field label="Passwort" value={password} onChangeText={setPassword} secureTextEntry />
          {msg ? <Text style={{ color: colors.danger, marginBottom: 12, lineHeight: 20 }}>{msg}</Text> : null}
          <SystemButton label={mode === 'in' ? 'Anmelden' : 'Registrieren'} onPress={submit} disabled={busy || !email || password.length < 6} />
          <View style={{ height: 12 }} />
          <SystemButton label={mode === 'in' ? 'Neuer Spieler' : 'Ich habe schon ein Konto'} onPress={() => setMode(mode === 'in' ? 'up' : 'in')} />
          <View style={{ height: 12 }} />
          <SystemButton label="Ich habe einen Code" onPress={() => setMode('code')} disabled={!email} />
        </SystemWindow>
      )}
    </SafeAreaView>
  );
}
