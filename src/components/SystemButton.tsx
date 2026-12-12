import { Pressable, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, fonts } from '../theme/colors';

type Props = { label: string; onPress: () => void; disabled?: boolean };

export function SystemButton({ label, onPress, disabled }: Props) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed, disabled && styles.disabled, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <Text style={styles.text}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderColor: colors.border,
    borderWidth: 1.5,
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: 'rgba(47,208,255,0.08)',
    shadowColor: colors.glow,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  pressed: { backgroundColor: 'rgba(47,208,255,0.25)' },
  disabled: { opacity: 0.4 },
  text: { color: colors.accent, letterSpacing: 2, fontFamily: fonts.display, fontSize: 13 },
});
