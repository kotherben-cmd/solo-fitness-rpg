import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';

export default function Profile() {
  const { profile, signOut } = useSession();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: 16, gap: 16 }}>
      <SystemWindow title="Profil">
        <Text style={{ color: colors.text }}>Startgewicht: {profile?.start_weight_kg ?? '-'} kg</Text>
        <Text style={{ color: colors.text }}>Größe: {profile?.height_cm ?? '-'} cm</Text>
        <Text style={{ color: colors.textDim, marginTop: 8 }}>Wöchentliche Wiegung und Verlauf folgen in Phase 3.</Text>
      </SystemWindow>
      <SystemButton label="Abmelden" onPress={signOut} />
    </SafeAreaView>
  );
}
