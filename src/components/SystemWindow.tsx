import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';
import { Tilt } from './Tilt';
import { colors, fonts, spacing } from '../theme/colors';

type Props = { title?: string; children: ReactNode; style?: ViewStyle; flat?: boolean };

const CUT = 16;
let uid = 0;

/** Holographic "System" window: neon outline with cut corners, glow and a title bar. */
export function SystemWindow({ title, children, style, flat }: Props) {
  const id = useState(() => 'sw' + uid++)[0];
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const { w, h } = size;
  const pts = `${CUT},1 ${w - 1},1 ${w - 1},${h - CUT} ${w - CUT},${h - 1} 1,${h - 1} 1,${CUT}`;
  const card = (
    <View style={[styles.glow, style]} onLayout={onLayout}>
      {w > 0 ? (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#173A82" stopOpacity="0.9" />
              <Stop offset="0.35" stopColor="#0B2058" stopOpacity="0.92" />
              <Stop offset="1" stopColor="#050C2A" stopOpacity="0.96" />
            </LinearGradient>
            <LinearGradient id={id + 'e'} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#9FEBFF" stopOpacity="1" />
              <Stop offset="0.5" stopColor={colors.border} stopOpacity="0.75" />
              <Stop offset="1" stopColor="#0F5FA8" stopOpacity="0.9" />
            </LinearGradient>
            <RadialGradient id={id + 'r'} cx="50%" cy="0%" rx="80%" ry="70%">
              <Stop offset="0" stopColor="#5CE1FF" stopOpacity="0.30" />
              <Stop offset="1" stopColor="#5CE1FF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Polygon points={pts} fill={`url(#${id}g)`} stroke={`url(#${id}e)`} strokeWidth={1.6} strokeLinejoin="round" />
          <Polygon points={pts} fill={`url(#${id}r)`} />
          <Line x1={CUT + 6} y1={2.2} x2={w - 10} y2={2.2} stroke="#E6FBFF" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" />
          <Line x1={w - 2} y1={CUT + 8} x2={w - 2} y2={h - CUT - 8} stroke="#5CE1FF" strokeOpacity={0.18} strokeWidth={1} />
          <Polygon points={`${CUT + 6},7 ${w - 7},7 ${w - 7},${h - CUT - 5} ${w - CUT - 5},${h - 7} 7,${h - 7} 7,${CUT + 6}`} fill="none" stroke="#7FD8FF" strokeOpacity={0.12} strokeWidth={1} />
        </Svg>
      ) : null}
      {title ? (
        <View style={styles.header}>
          <Text numberOfLines={2} style={styles.title}>{title.toUpperCase()}</Text>
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
  return flat ? card : <Tilt>{card}</Tilt>;
}

const styles = StyleSheet.create({
  glow: {
    shadowColor: '#0A6BFF',
    shadowOpacity: 0.55,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  header: { paddingTop: spacing.md, paddingHorizontal: spacing.lg, alignItems: 'center' },
  title: { color: colors.accent, letterSpacing: 3, fontFamily: fonts.display, fontSize: 11, lineHeight: 16, textAlign: 'center', textShadowColor: colors.glow, textShadowRadius: 8 },
  body: { padding: spacing.lg, paddingTop: spacing.md },
});
