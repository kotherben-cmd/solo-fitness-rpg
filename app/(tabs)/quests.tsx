import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { SystemWindow } from '../../src/components/SystemWindow';
import { colors } from '../../src/theme/colors';

export default function Screen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
      <SystemWindow title="Tägliche Quests">
        <Text style={{ color: colors.textDim }}>Kommt in Phase 1 und 2 (Quests, Pose-KI).</Text>
      </SystemWindow>
    </SafeAreaView>
  );
}
