import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = { label: string; onPress: () => void; disabled?: boolean };

export function SystemButton({ label, onPress, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={styles.text}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderColor: colors.border, borderWidth: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 4 },
  pressed: { backgroundColor: colors.borderDim },
  disabled: { opacity: 0.4 },
  text: { color: colors.accent, letterSpacing: 2, fontWeight: '700' },
});
