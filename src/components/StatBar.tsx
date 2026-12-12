import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = { label: string; value: number; max: number; color?: string };

export function StatBar({ label, value, max, color = colors.accent }: Props) {
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: colors.textDim, fontSize: 12, letterSpacing: 1 },
  value: { color: colors.text, fontSize: 12, fontWeight: '700' },
  track: { height: 6, backgroundColor: colors.borderDim, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
