import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { colors } from '../src/theme/colors';
import { useSession } from '../src/state/session';
import { RARITY_COLOR, RARITY_LABEL, SLOT_LABEL } from '../src/game/loot';

export default function Inventory() {
  const router = useRouter();
  const { items, equip } = useSession();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title={`Inventar (${items.length})`}>
          {items.length === 0 ? <Text style={{ color: colors.textDim }}>Noch keine Items. Schließe Dungeons auf der Karte ab.</Text> : null}
        </SystemWindow>
        {items.map((it) => (
          <SystemWindow key={it.id} title={`${SLOT_LABEL[it.slot]}${it.equipped ? ' · angelegt' : ''}`}>
            <Text style={{ color: RARITY_COLOR[it.rarity], fontSize: 18, fontWeight: '800' }}>{it.name}</Text>
            <Text style={{ color: colors.textDim, marginVertical: 6 }}>
              {RARITY_LABEL[it.rarity]} · {Object.entries(it.bonuses).map(([k, v]) => `+${v} ${k}`).join(', ')}
            </Text>
            <View>
              <SystemButton label={it.equipped ? 'Ablegen' : 'Anlegen'} onPress={() => equip(it)} />
            </View>
          </SystemWindow>
        ))}
        <SystemButton label="Zurück" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
