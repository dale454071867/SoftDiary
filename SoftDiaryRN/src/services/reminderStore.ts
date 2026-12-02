import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_REMINDER,
  ReminderHour,
  ReminderPrefs,
} from '../models/reminders';
import { Keys } from './storageKeys';

export async function loadReminderPrefs(): Promise<ReminderPrefs> {
  try {
    const raw = await AsyncStorage.getItem(Keys.reminderPrefs);
    if (!raw) return { ...DEFAULT_REMINDER };
    const parsed = JSON.parse(raw) as Partial<ReminderPrefs>;
    return {
      ...DEFAULT_REMINDER,
      ...parsed,
      hour: ([8, 12, 18, 21] as ReminderHour[]).includes(parsed.hour as ReminderHour)
        ? (parsed.hour as ReminderHour)
        : DEFAULT_REMINDER.hour,
    };
  } catch {
    return { ...DEFAULT_REMINDER };
  }
}

export async function saveReminderPrefs(prefs: ReminderPrefs): Promise<void> {
  await AsyncStorage.setItem(Keys.reminderPrefs, JSON.stringify(prefs));
}
