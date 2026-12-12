import { SvgXml } from 'react-native-svg';
import { itemSvg } from '../game/itemArt';
import type { Rarity, Slot } from '../game/loot';

/** Vector item picture with rarity glow; sharp at every size. */
export function ItemImage({ name, slot, rarity, size = 64 }: { name: string; slot: Slot | null; rarity: Rarity; size?: number }) {
  return <SvgXml xml={itemSvg(name, slot, rarity)} width={size} height={size} />;
}
