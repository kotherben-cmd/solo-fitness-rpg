import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { ItemImage } from './ItemImage';
import { RARITIES, Rarity, RARITY_COLOR, Slot } from '../game/loot';

/** Item picture with tier-dependent animation: pulse (rare+), rotating ring (epic+), orbiting sparks (legendary+), prism flicker (mythic). */
export function ItemAura({ name, slot, rarity, size = 200 }: { name: string; slot: Slot | null; rarity: Rarity; size?: number }) {
  const tier = RARITIES.indexOf(rarity);
  const c = RARITY_COLOR[rarity];
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const reduce = useRef(false);
  useEffect(() => {
    let stop = () => {};
    AccessibilityInfo.isReduceMotionEnabled().then((r) => {
      reduce.current = r;
      if (r || tier < 2) return;
      const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 14000 - tier * 1800, easing: Easing.linear, useNativeDriver: true }));
      const b = Animated.loop(Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400 - tier * 120, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1400 - tier * 120, useNativeDriver: true }),
      ]));
      a.start();
      b.start();
      stop = () => { a.stop(); b.stop(); };
    }).catch(() => {});
    return () => stop();
  }, [tier, spin, pulse]);
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04 + tier * 0.012] });
  const glow = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] });
  const sparks = Math.max(0, tier - 2) * 2; // legendary 4, mythic 6
  return (
    <View style={{ width: size * 1.15, height: size * 1.15, alignItems: 'center', justifyContent: 'center' }}>
      {tier >= 2 ? <Animated.View style={{ position: 'absolute', width: size * 1.1, height: size * 1.1, borderRadius: size, backgroundColor: c, opacity: Animated.multiply(glow, 0.12) }} /> : null}
      {tier >= 3 ? (
        <Animated.View style={{ position: 'absolute', transform: [{ rotate: rot }] }}>
          <Svg width={size * 1.12} height={size * 1.12} viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="48" fill="none" stroke={c} strokeWidth="0.8" strokeDasharray="6 5" strokeOpacity="0.8" />
            {Array.from({ length: sparks }, (_, i) => {
              const a = (i / sparks) * Math.PI * 2;
              return <Circle key={i} cx={50 + Math.cos(a) * 48} cy={50 + Math.sin(a) * 48} r={tier >= 5 ? 2.2 : 1.7} fill={tier >= 5 ? '#fff' : c} />;
            })}
          </Svg>
        </Animated.View>
      ) : null}
      <Animated.View style={{ transform: [{ scale }] }}>
        <ItemImage name={name} slot={slot} rarity={rarity} size={size} />
      </Animated.View>
    </View>
  );
}
