import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const WEIGH_ID = 'weigh-in';
export const WEIGH_INTERVAL_DAYS = 5;

/** Schedules a repeating local notification every 5 days asking for a new weight entry. Safe to call often. */
export async function scheduleWeightReminder(onlyIfMissing = false): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return false;
    if (onlyIfMissing) {
      const all = await Notifications.getAllScheduledNotificationsAsync();
      if (all.some((n) => n.identifier === WEIGH_ID)) return true;
    }
    const perm = await Notifications.getPermissionsAsync();
    let granted = perm.granted;
    if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return false;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', { name: 'Erinnerungen', importance: Notifications.AndroidImportance.DEFAULT });
    }
    await Notifications.cancelScheduledNotificationAsync(WEIGH_ID).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: WEIGH_ID,
      content: { title: '[ SYSTEM ] Messung fällig', body: 'Seit 5 Tagen kein Gewicht eingetragen. Wiege dich und halte deinen Fortschritt fest.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: WEIGH_INTERVAL_DAYS * 86400, repeats: true, channelId: 'reminders' },
    });
    return true;
  } catch {
    return false;
  }
}
