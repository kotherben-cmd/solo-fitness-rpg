import { Modal, ScrollView, Text, View } from 'react-native';
import { SystemWindow } from './SystemWindow';
import { SystemButton } from './SystemButton';
import { ItemViewer3D } from './ItemViewer3D';
import { colors, fonts } from '../theme/colors';
import { Item, RARITY_COLOR, RARITY_LABEL, SLOT_LABEL, STAT_LABEL } from '../game/loot';
import { itemInfo } from '../game/itemCatalog';
import type { StatKey } from '../game/quests';

/** Detail window: big picture, rarity, all boosts, story, equip button. */
export function ItemDetail({ item, onClose, onEquip }: { item: Item | null; onClose: () => void; onEquip: (i: Item) => void }) {
  const info = item ? itemInfo(item.name) : null;
  return (
    <Modal visible={!!item} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(2,4,14,0.88)', justifyContent: 'center', padding: 16 }}>
        {item && info ? (
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <SystemWindow title={`[ ${SLOT_LABEL[item.slot]} ]`}>
              <View style={{ alignItems: 'center' }}>
                <View style={{ width: '100%' }}><ItemViewer3D name={item.name} slot={item.slot} rarity={item.rarity} height={290} /></View>
                <Text style={{ color: RARITY_COLOR[item.rarity], fontFamily: fonts.display, fontSize: 18, textAlign: 'center', marginTop: 8 }}>{info.name}</Text>
                <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14, letterSpacing: 2, marginBottom: 10 }}>{RARITY_LABEL[item.rarity].toUpperCase()}</Text>
              </View>
              {(Object.keys(item.bonuses) as StatKey[]).map((k) => (
                <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.borderDim }}>
                  <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 16, flex: 1, paddingRight: 8 }}>{STAT_LABEL[k]}</Text>
                  <Text style={{ color: colors.success, fontFamily: fonts.display, fontSize: 14 }}>+{item.bonuses[k]}</Text>
                </View>
              ))}
              <Text style={{ color: colors.accent, fontFamily: fonts.display, fontSize: 11, marginTop: 12, letterSpacing: 2 }}>GESCHICHTE</Text>
              <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 15, marginTop: 4, marginBottom: 12, lineHeight: 21 }}>{info.lore}</Text>
              <SystemButton label={item.equipped ? 'Ablegen' : 'Anlegen'} onPress={() => { onEquip(item); onClose(); }} />
              <View style={{ marginTop: 8 }}>
                <SystemButton label="Schließen" onPress={onClose} />
              </View>
            </SystemWindow>
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
}
