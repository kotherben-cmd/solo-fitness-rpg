import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { StatBar } from '../../src/components/StatBar';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { xpForNextLevel, Rank } from '../../src/game/levels';
import { DAILY_QUESTS } from '../../src/game/quests';

export default function Status() {
  const router = useRouter();
  const { profile, effective, items, kcalToday, penaltyToday, completedToday } = useSession();
  if (!profile) return null;
  const need = xpForNextLevel(profile.level);
  const bonus = (k: 'strength' | 'endurance' | 'agility' | 'vitality') => effective[k] - profile[k];
  const label = (name: string, k: 'strength' | 'endurance' | 'agility' | 'vitality') => `${name}${bonus(k) ? ` (+${bonus(k)} Ausrüstung)` : ''}`;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {penaltyToday > 0 ? (
          <SystemWindow title="Penalty Zone">
            <Text style={{ color: colors.danger }}>Du hast gestern keine Quest geschafft: -{penaltyToday} XP.</Text>
          </SystemWindow>
        ) : null}
        <SystemWindow title={`Spieler: ${profile.username}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>Level {profile.level}</Text>
            <Text style={{ color: colors.rank[profile.rank as Rank], fontSize: 22, fontWeight: '800' }}>Rang {profile.rank}</Text>
          </View>
          <StatBar label={`XP ${profile.xp} / ${need}`} value={profile.xp} max={need} color={colors.gold} />
          <Text style={{ color: colors.textDim }}>
            Heute: {completedToday.size}/{DAILY_QUESTS.length} Quests · {Math.round(kcalToday)} kcal aus Übungen
          </Text>
        </SystemWindow>
        <SystemWindow title="Attribute">
          <StatBar label={label('STÄRKE', 'strength')} value={effective.strength} max={100} />
          <StatBar label={label('AUSDAUER', 'endurance')} value={effective.endurance} max={100} />
          <StatBar label={label('AGILITÄT', 'agility')} value={effective.agility} max={100} />
          <StatBar label={label('VITALITÄT', 'vitality')} value={effective.vitality} max={100} />
        </SystemWindow>
        <SystemButton label={`Inventar (${items.length}, ${items.filter((i) => i.equipped).length} angelegt)`} onPress={() => router.push('/inventory')} />
      </ScrollView>
    </SafeAreaView>
  );
}
