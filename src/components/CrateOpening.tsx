import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { ItemImage } from './ItemImage';
import { ItemAura } from './ItemAura';
import { SystemWindow } from './SystemWindow';
import { SystemButton } from './SystemButton';
import { colors, fonts } from '../theme/colors';
import { Rarity, RARITY_COLOR, RARITY_LABEL, Slot } from '../game/loot';
import { itemInfo } from '../game/itemCatalog';

const CRATE_TIER: Record<string, Rarity> = { crate_e: 'uncommon', crate_d: 'rare', crate_c: 'epic' };

/** Loot crate opening: crate shakes, flashes open, the item rises out with its rarity effects. */
export function CrateOpening({ crate, item, onDone }: { crate: string; item: { name: string; slot: Slot | null; rarity: Rarity }; onDone: () => void }) {
  const [phase, setPhase] = useState<'shake' | 'burst' | 'reveal'>('shake');
  const shake = useRef(new Animated.Value(0)).current;
  const grow = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const crateRarity = CRATE_TIER[crate] ?? 'rare';
  const col = RARITY_COLOR[item.rarity];

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    Animated.loop(Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: true }),
    ]), { iterations: 9 }).start();
    Animated.timing(grow, { toValue: 1, duration: 1300, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    for (let i = 0; i < 5; i++) timers.push(setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}), 150 + i * 240));
    timers.push(setTimeout(() => {
      setPhase('burst');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Animated.sequence([Animated.timing(flash, { toValue: 1, duration: 120, useNativeDriver: true }), Animated.timing(flash, { toValue: 0, duration: 420, useNativeDriver: true })]).start();
    }, 1400));
    timers.push(setTimeout(() => {
      setPhase('reveal');
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
    }, 1700));
    return () => timers.forEach(clearTimeout);
  }, [shake, grow, flash, pop]);

  const rot = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] });
  const scale = grow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const info = itemInfo(item.name);
  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {phase !== 'reveal' ? (
        <View style={{ height: 260, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ opacity: phase === 'burst' ? 0 : 1, transform: [{ rotate: rot }, { scale }] }}>
            <ItemImage name={crate} slot={null} rarity={crateRarity} size={190} />
          </Animated.View>
          <Text style={{ position: 'absolute', bottom: 0, color: colors.accent, fontFamily: fonts.display, fontSize: 12, letterSpacing: 4 }}>KISTE WIRD GEÖFFNET ...</Text>
        </View>
      ) : (
        <Animated.View style={{ width: '100%', opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: -20, alignItems: 'center' }}>
            <LottieView source={require('../../assets/lottie/burst.json')} autoPlay loop={false} style={{ width: 360, height: 360 }} />
          </View>
          <SystemWindow title="[ Beute ]">
            <View style={{ alignItems: 'center' }}>
              <ItemAura name={item.name} slot={item.slot} rarity={item.rarity} size={170} />
              <Text style={{ color: col, fontFamily: fonts.display, fontSize: 17, textAlign: 'center', marginTop: 4 }}>{info.name}</Text>
              <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14, letterSpacing: 3, marginBottom: 10 }}>{RARITY_LABEL[item.rarity].toUpperCase()}</Text>
            </View>
            <SystemButton label="Bestätigen" onPress={onDone} />
          </SystemWindow>
        </Animated.View>
      )}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -40, right: -40, top: -400, bottom: -400, backgroundColor: col, opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.8] }) }} />
    </View>
  );
}
