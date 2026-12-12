import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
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
      <LinearGradient colors={['rgba(120,220,255,0.38)', 'rgba(30,110,255,0.22)', 'rgba(5,20,80,0.35)']} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View style={styles.hi} pointerEvents="none" />
      <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.text}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: 14,
    overflow: 'hidden',
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: 'rgba(47,208,255,0.08)',
    shadowColor: colors.glow,
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  hi: { position: 'absolute', top: 1, left: 14, right: 14, height: 1.5, borderRadius: 2, backgroundColor: 'rgba(230,251,255,0.7)' },
  pressed: { backgroundColor: 'rgba(47,208,255,0.25)' },
  disabled: { opacity: 0.4 },
  text: { color: colors.accent, letterSpacing: 1.5, fontFamily: fonts.display, fontSize: 13, textAlign: 'center', paddingHorizontal: 8, lineHeight: 18 },
});
