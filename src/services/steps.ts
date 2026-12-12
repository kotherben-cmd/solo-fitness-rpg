import { Platform } from 'react-native';

/**
 * Daily step count.
 * - Android: Health Connect (aggregated by the OS / Samsung Health in the background, so
 *   steps are counted even while the app is closed). Needs a dev build.
 * - iOS: CoreMotion pedometer (the OS keeps 7 days of history in the background).
 * Native modules are required lazily so the app still starts in Expo Go (returns null there).
 */
export async function getStepsToday(): Promise<number | null> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  try {
    // Android: Health Connect is temporarily not part of the build (startup-crash bisect), so no step data yet.
    if (Platform.OS === 'android') return null;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pedometer } = require('expo-sensors');
    const perm = await Pedometer.requestPermissionsAsync();
    if (!perm.granted) return null;
    if (!(await Pedometer.isAvailableAsync())) return null;
    const r = await Pedometer.getStepCountAsync(start, end);
    return r.steps;
  } catch {
    return null;
  }
}
