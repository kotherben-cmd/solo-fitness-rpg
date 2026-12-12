import { ActivityIndicator, View } from 'react-native';
import { colors } from '../src/theme/colors';

/** Startroute: Der Guard in _layout leitet je nach Login-Status weiter. */
export default function Index() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}
