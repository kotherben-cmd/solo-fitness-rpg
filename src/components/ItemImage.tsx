import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { itemSvg } from '../game/itemArt';
import { normKey } from '../game/itemCatalog';
import { ITEM_ICONS } from '../game/itemIcons';
import type { Rarity, Slot } from '../game/loot';

export const iconKey = (name: string, rarity: Rarity) => `${normKey(name).replace(/[ -]/g, '_')}__${rarity}`;

/** Item picture: ray-traced Blender render of the 3D model on a rarity-coloured tile (vector fallback for unknown items). */
export function ItemImage({ name, slot, rarity, size = 64 }: { name: string; slot: Slot | null; rarity: Rarity; size?: number }) {
  const icon = ITEM_ICONS[iconKey(name, rarity)];
  if (!icon) return <SvgXml xml={itemSvg(name, slot, rarity)} width={size} height={size} />;
  return (
    <View style={{ width: size, height: size }}>
      <SvgXml xml={itemSvg(name, slot, rarity, true, false)} width={size} height={size} />
      <Image source={icon} style={{ position: 'absolute', left: size * 0.06, top: size * 0.06, width: size * 0.88, height: size * 0.88 }} resizeMode="contain" />
    </View>
  );
}
