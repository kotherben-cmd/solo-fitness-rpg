import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../theme/colors';

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <TextInput placeholderTextColor={colors.textDim} autoCapitalize="none" style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textDim, fontSize: 11, letterSpacing: 2, marginBottom: 4 },
  input: { borderColor: colors.borderDim, borderWidth: 1, borderRadius: 4, color: colors.text, padding: 10 },
});
