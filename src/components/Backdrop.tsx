import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

/** Dark System background: violet and blue glows plus faint drifting particles (static vector). */
const PARTICLES: [number, number, number, string][] = [
  [8, 12, 1.6, '#5CE1FF'], [22, 30, 1.1, '#8B5CFF'], [41, 8, 1.4, '#5CE1FF'], [63, 18, 1.2, '#8B5CFF'], [86, 9, 1.8, '#5CE1FF'],
  [93, 33, 1.1, '#8B5CFF'], [12, 52, 1.3, '#8B5CFF'], [34, 63, 1.7, '#5CE1FF'], [57, 47, 1.0, '#5CE1FF'], [78, 58, 1.5, '#8B5CFF'],
  [90, 74, 1.2, '#5CE1FF'], [18, 84, 1.4, '#5CE1FF'], [47, 90, 1.1, '#8B5CFF'], [70, 88, 1.6, '#5CE1FF'], [5, 70, 1.0, '#8B5CFF'],
];

export function Backdrop() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="v" cx="85%" cy="8%" r="60%">
            <Stop offset="0" stopColor="#6A3BFF" stopOpacity="0.38" />
            <Stop offset="1" stopColor="#6A3BFF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="b" cx="8%" cy="75%" r="65%">
            <Stop offset="0" stopColor="#1E78FF" stopOpacity="0.28" />
            <Stop offset="1" stopColor="#1E78FF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#v)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#b)" />
        {PARTICLES.map(([x, y, r, c], i) => (
          <Circle key={i} cx={x} cy={y} r={r * 0.35} fill={c} opacity={0.55} />
        ))}
      </Svg>
    </View>
  );
}
