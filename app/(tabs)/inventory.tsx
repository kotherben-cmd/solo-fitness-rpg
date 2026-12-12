import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { colors, fonts } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { ItemImage } from '../../src/components/ItemImage';
import { ItemDetail } from '../../src/components/ItemDetail';
import { itemInfo } from '../../src/game/itemCatalog';
import { Item, RARITY_COLOR, RARITY_LABEL, SLOT_LABEL, SLOTS, STAT_LABEL } from '../../src/game/loot';

/** Equipment tab: slot overview on top, then every item with equip/unequip. */
export default function Equipment() {
  const router = useRouter();
  const { items, equip, profile } = useSession();
  const [open, setOpen] = useState<Item | null>(null);
  const bonusText = (b: Item['bonuses']) => Object.entries(b).map(([k, v]) => `+${v} ${STAT_LABEL[k as keyof typeof STAT_LABEL] ?? k}`).join(', ');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ItemDetail item={open} onClose={() => setOpen(null)} onEquip={(i) => equip(i)} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <SystemWindow title="Ausrüstung">
          {SLOTS.map((slot) => {
            const worn = items.find((i) => i.slot === slot && i.equipped);
            return (
              <Pressable key={slot} disabled={!worn} onPress={() => worn && setOpen(worn)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.borderDim }}>
                <View style={{ width: 64, marginRight: 12 }}>
                  {worn ? <ItemImage name={worn.name} slot={worn.slot} rarity={worn.rarity} size={64} /> : <View style={{ width: 64, height: 64, borderWidth: 1, borderColor: colors.borderDim, borderStyle: 'dashed', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.textDim, fontSize: 10, fontFamily: fonts.body }}>{SLOT_LABEL[slot].toUpperCase()}</Text></View>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: worn ? RARITY_COLOR[worn.rarity] : colors.textDim, fontFamily: fonts.display, fontSize: 12 }}>{worn ? itemInfo(worn.name).name : 'leer'}</Text>
                  {worn ? <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 13 }}>{bonusText(worn.bonuses)}</Text> : null}
                </View>
              </Pressable>
            );
          })}
          <Text style={{ color: colors.gold, fontFamily: fonts.body, marginTop: 10 }}>GOLD: {profile?.gold ?? 0}</Text>
        </SystemWindow>
        <SystemButton label="Zum Nachtmarkt" onPress={() => router.push('/market')} />
        <SystemWindow title={`Inventar (${items.length})`}>
          {items.length === 0 ? <Text style={{ color: colors.textDim }}>Noch keine Items. Schließe Dungeons auf der Karte ab oder kaufe Kisten im Nachtmarkt.</Text> : null}
        </SystemWindow>
        {items.map((it) => (
          <Pressable key={it.id} onPress={() => setOpen(it)}>
          <SystemWindow title={`${SLOT_LABEL[it.slot]}${it.equipped ? ' · angelegt' : ''}`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <ItemImage name={it.name} slot={it.slot} rarity={it.rarity} size={96} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: RARITY_COLOR[it.rarity], fontSize: 16, fontFamily: fonts.display }}>{itemInfo(it.name).name}</Text>
                <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14, marginVertical: 6 }}>
                  {RARITY_LABEL[it.rarity]} · {bonusText(it.bonuses)}
                </Text>
              </View>
            </View>
            <View>
              <SystemButton label={it.equipped ? 'Ablegen' : 'Anlegen'} onPress={() => equip(it)} />
            </View>
          </SystemWindow>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
