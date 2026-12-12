import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

/** Living System background: slowly drifting colour glows plus rising, twinkling particles.
 *  Uses only the native-driven Animated API (cheap); stands still when "reduce motion" is on. */
const COUNT = 26;

function seeded(i: number, k: number) {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Glow({ id, color, x, y, size, dur, reduce }: { id: string; color: string; x: number; y: number; size: number; dur: number; reduce: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [reduce, dur, t]);
  const tx = t.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.12, size * 0.12] });
  const ty = t.interpolate({ inputRange: [0, 1], outputRange: [size * 0.1, -size * 0.1] });
  return (
    <Animated.View style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: [{ translateX: tx }, { translateY: ty }] }}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity="0.40" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function Particle({ i, w, h, reduce }: { i: number; w: number; h: number; reduce: boolean }) {
  const p = useRef(new Animated.Value(seeded(i, 1))).current;
  const size = 1.5 + seeded(i, 2) * 2.5;
  const left = seeded(i, 3) * w;
  const dur = 14000 + seeded(i, 4) * 16000;
  const color = i % 3 === 0 ? '#8B5CFF' : i % 3 === 1 ? '#5CE1FF' : '#2FD0FF';
  useEffect(() => {
    if (reduce) return;
    let alive = true;
    const run = (from: number) => {
      p.setValue(from);
      Animated.timing(p, { toValue: 1, duration: dur * (1 - from), easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
        if (finished && alive) run(0);
      });
    };
    run(seeded(i, 1));
    return () => { alive = false; p.stopAnimation(); };
  }, [reduce, dur, i, p]);
  const ty = p.interpolate({ inputRange: [0, 1], outputRange: [h + 20, -20] });
  const op = p.interpolate({ inputRange: [0, 0.1, 0.5, 0.9, 1], outputRange: [0, 0.8, 0.35, 0.8, 0] });
  const sway = p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, (seeded(i, 5) - 0.5) * 40, 0] });
  return <Animated.View style={{ position: 'absolute', left, width: size, height: size, borderRadius: size, backgroundColor: color, shadowColor: color, shadowOpacity: 1, shadowRadius: 4, opacity: reduce ? 0.5 : op, transform: [{ translateY: reduce ? seeded(i, 6) * h : ty }, { translateX: sway }] }} />;
}

export function Backdrop() {
  const { width: w, height: h } = useWindowDimensions();
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  const ids = useMemo(() => Array.from({ length: COUNT }, (_, i) => i), []);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg, overflow: 'hidden' }]} pointerEvents="none">
      <Glow id="gv" color="#6A3BFF" x={w * 0.85} y={h * 0.1} size={w * 1.4} dur={9000} reduce={reduce} />
      <Glow id="gb" color="#1E78FF" x={w * 0.1} y={h * 0.75} size={w * 1.5} dur={12000} reduce={reduce} />
      <Glow id="gc" color="#22D3EE" x={w * 0.6} y={h * 0.5} size={w * 0.9} dur={15000} reduce={reduce} />
      {ids.map((i) => <Particle key={i} i={i} w={w} h={h} reduce={reduce} />)}
    </View>
  );
}
