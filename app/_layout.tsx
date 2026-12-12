import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SessionProvider, useSession } from '../src/state/session';
import { colors } from '../src/theme/colors';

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
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <Guard />
    </SessionProvider>
  );
}
