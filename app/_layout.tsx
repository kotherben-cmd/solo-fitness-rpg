import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { SessionProvider, useSession } from '../src/state/session';
import { Backdrop } from '../src/components/Backdrop';
import { NoticeProvider } from '../src/state/notices';
import { useFonts, Orbitron_500Medium, Orbitron_700Bold } from '@expo-google-fonts/orbitron';
import { Rajdhani_600SemiBold } from '@expo-google-fonts/rajdhani';
import { colors } from '../src/theme/colors';

/** Shows JS errors on screen instead of silently closing the app. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: colors.danger, fontSize: 18, fontWeight: '800', marginBottom: 8 }}>Fehler</Text>
      <Text style={{ color: colors.text, marginBottom: 16 }}>{String(error?.message ?? error)}</Text>
      <Text onPress={retry} style={{ color: colors.accent }}>Erneut versuchen</Text>
    </View>
  );
}

function Guard() {
  const { ready, session, profile } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const top = segments[0] as string | undefined;
    if (!session) {
      if (top !== 'auth') router.replace('/auth');
    } else if (!profile) {
      if (top !== 'onboarding') router.replace('/onboarding');
    } else if (top === 'auth' || top === 'onboarding' || top === undefined) {
      router.replace('/(tabs)/status');
    }
  }, [ready, session, profile, segments, router]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }
  return <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />;
}

// Cap system font scaling so large accessibility fonts cannot make texts collide.
const T = Text as unknown as { defaultProps?: Record<string, unknown> };
T.defaultProps = { ...(T.defaultProps ?? {}), maxFontSizeMultiplier: 1.2 };
const TI = TextInput as unknown as { defaultProps?: Record<string, unknown> };
TI.defaultProps = { ...(TI.defaultProps ?? {}), maxFontSizeMultiplier: 1.2 };

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Orbitron_500Medium, Orbitron_700Bold, Rajdhani_600SemiBold });
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return (
    <NoticeProvider>
      <SessionProvider>
        <StatusBar style="light" />
        <Backdrop />
        <Guard />
      </SessionProvider>
    </NoticeProvider>
  );
}
