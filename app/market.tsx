import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { colors, fonts } from '../src/theme/colors';
import { ItemImage } from '../src/components/ItemImage';
import { useSession } from '../src/state/session';

type Offer = { id: string; title: string; text: string; price: number; minLevel: number };
const OFFERS: Offer[] = [
  { id: 'crate_e', title: 'Händlerkiste Rang E', text: 'Zufällige Ausrüstung, meist gewöhnlich.', price: 60, minLevel: 1 },
  { id: 'crate_d', title: 'Händlerkiste Rang D', text: 'Bessere Chancen auf seltene Ausrüstung.', price: 200, minLevel: 5 },
  { id: 'crate_c', title: 'Händlerkiste Rang C', text: 'Hohe Chance auf Seltenes und Episches.', price: 520, minLevel: 12 },
  { id: 'point', title: 'Statuspunkt-Rolle', text: '+1 freier Statuspunkt zum Verteilen.', price: 150, minLevel: 1 },
];

/** "Nachtmarkt": spend gold on gear crates and stat points. Prices and rolls are checked on the server. */
export default function Market() {
  const router = useRouter();
  const { profile, buy } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const gold = profile?.gold ?? 0;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title="Nachtmarkt">
          <Text style={{ color: colors.gold, fontFamily: fonts.display, fontSize: 20, textAlign: 'center' }}>{gold} GOLD</Text>
          <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14, textAlign: 'center', marginTop: 6 }}>
            Gold bekommst du für XP aus Quests, Dungeons und Wochenmissionen.
          </Text>
          {err ? <Text style={{ color: colors.danger, marginTop: 8, textAlign: 'center' }}>{err}</Text> : null}
        </SystemWindow>
        {OFFERS.map((o) => {
          const locked = (profile?.level ?? 1) < o.minLevel;
          const poor = gold < o.price;
          return (
            <SystemWindow key={o.id} title={o.title} style={locked ? { opacity: 0.5 } : undefined}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <ItemImage name={o.id} slot={null} rarity={o.id === 'crate_e' ? 'uncommon' : o.id === 'crate_d' ? 'rare' : o.id === 'crate_c' ? 'epic' : 'legendary'} size={84} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 15 }}>{o.text}</Text>
                  <Text style={{ color: colors.gold, fontFamily: fonts.display, marginVertical: 8 }}>{o.price} GOLD{o.minLevel > 1 ? ` · ab Level ${o.minLevel}` : ''}</Text>
                </View>
              </View>
              <View>
                <SystemButton
                  label={locked ? 'Gesperrt' : poor ? 'Zu wenig Gold' : 'Kaufen'}
                  disabled={locked || poor}
                  onPress={async () => setErr(await buy(o.id))}
                />
              </View>
            </SystemWindow>
          );
        })}
        <SystemButton label="Zurück" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
