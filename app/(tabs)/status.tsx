import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { SystemWindow } from '../../src/components/SystemWindow';
import { StatBar } from '../../src/components/StatBar';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { xpForNextLevel, Rank } from '../../src/game/levels';

export default function Status() {
  const { profile } = useSession();
  if (!profile) return null;
  const need = xpForNextLevel(profile.level);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title={`Spieler: ${profile.username}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>Level {profile.level}</Text>
            <Text style={{ color: colors.rank[profile.rank as Rank], fontSize: 22, fontWeight: '800' }}>Rang {profile.rank}</Text>
          </View>
          <StatBar label={`XP ${profile.xp} / ${need}`} value={profile.xp} max={need} color={colors.gold} />
        </SystemWindow>
        <SystemWindow title="Attribute">
          <StatBar label="STÄRKE" value={profile.strength} max={100} />
          <StatBar label="AUSDAUER" value={profile.endurance} max={100} />
          <StatBar label="AGILITÄT" value={profile.agility} max={100} />
          <StatBar label="VITALITÄT" value={profile.vitality} max={100} />
        </SystemWindow>
      </ScrollView>
    </SafeAreaView>
  );
}
