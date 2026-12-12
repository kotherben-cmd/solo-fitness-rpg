import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme/colors';

type Props = { label: string; value: number; max: number; color?: string };

export function StatBar({ label, value, max, color = colors.accent }: Props) {
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{Math.round(pct * 100)}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color, shadowColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: colors.textDim, fontSize: 14, letterSpacing: 1, fontFamily: fonts.body, flexShrink: 1, paddingRight: 8, lineHeight: 19 },
  value: { color: colors.accent, fontSize: 14, fontFamily: fonts.display, lineHeight: 19 },
  track: { height: 8, backgroundColor: 'rgba(47,208,255,0.12)', borderColor: colors.borderDim, borderWidth: 1, overflow: 'hidden' },
  fill: { height: '100%', shadowOpacity: 1, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
});
