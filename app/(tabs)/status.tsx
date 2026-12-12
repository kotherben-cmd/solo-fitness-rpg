import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { SystemWindow } from '../../src/components/SystemWindow';
import { StatBar } from '../../src/components/StatBar';
import { colors } from '../../src/theme/colors';

export default function Status() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title="Spieler-Status">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>Level 1</Text>
            <Text style={{ color: colors.rank.E, fontSize: 22, fontWeight: '800' }}>Rang E</Text>
          </View>
          <StatBar label="STÄRKE" value={10} max={100} />
          <StatBar label="AUSDAUER" value={10} max={100} />
          <StatBar label="AGILITÄT" value={10} max={100} />
          <StatBar label="VITALITÄT" value={10} max={100} />
        </SystemWindow>
      </ScrollView>
    </SafeAreaView>
  );
}
