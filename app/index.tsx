import { Redirect } from 'expo-router';

// TODO Phase 1: redirect to onboarding if no session / profile exists.
export default function Index() {
  return <Redirect href="/(tabs)/status" />;
}
