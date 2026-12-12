import { ReactNode } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, spacing } from '../theme/colors';

type Props = { title?: string; children: ReactNode; style?: ViewStyle };

/** Blue glowing "System" panel, the base container of the whole UI. */
export function SystemWindow({ title, children, style }: Props) {
  return (
    <View style={[styles.window, style]}>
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
  window: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 4,
    shadowColor: colors.glow,
    shadowOpacity: 0.8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  header: {
    borderBottomColor: colors.borderDim,
    borderBottomWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  title: { color: colors.accent, letterSpacing: 3, fontWeight: '700', fontSize: 13 },
  body: { padding: spacing.md },
});
