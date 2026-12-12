import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { colors, fonts, spacing } from '../theme/colors';

type Props = { title?: string; children: ReactNode; style?: ViewStyle };

const CUT = 14;

/** Holographic "System" window: neon outline with cut corners, glow and a title bar. */
export function SystemWindow({ title, children, style }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const { w, h } = size;
  const pts = `${CUT},1 ${w - 1},1 ${w - 1},${h - CUT} ${w - CUT},${h - 1} 1,${h - 1} 1,${CUT}`;
  return (
    <View style={[styles.glow, style]} onLayout={onLayout}>
      {w > 0 ? (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Polygon points={pts} fill={colors.panel} stroke={colors.border} strokeWidth={1.5} />
          <Polygon points={`${CUT + 5},6 ${w - 6},6 ${w - 6},${h - CUT - 4} ${w - CUT - 4},${h - 6} 6,${h - 6} 6,${CUT + 5}`} fill="none" stroke={colors.borderDim} strokeWidth={1} />
        </Svg>
      ) : null}
      {title ? (
        <View style={styles.header}>
          <Text style={styles.title}>{title.toUpperCase()}</Text>
        </View>
      ) : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    shadowColor: colors.glow,
    shadowOpacity: 0.9,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  header: { paddingTop: spacing.md, paddingHorizontal: spacing.lg, alignItems: 'center' },
  title: { color: colors.accent, letterSpacing: 4, fontFamily: fonts.display, fontSize: 11, textShadowColor: colors.glow, textShadowRadius: 8 },
  body: { padding: spacing.lg, paddingTop: spacing.md },
});
