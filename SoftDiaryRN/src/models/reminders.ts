export type ReminderHour = 8 | 12 | 18 | 21;

export interface ReminderPrefs {
  enabled: boolean;
  hour: ReminderHour;
  gentleNudge: boolean;
  weekendOnly: boolean;
}

export const DEFAULT_REMINDER: ReminderPrefs = {
  enabled: false,
  hour: 21,
  gentleNudge: true,
  weekendOnly: false,
};

export const REMINDER_HOURS: { hour: ReminderHour; label: string }[] = [
  { hour: 8, label: 'Morning · 8:00' },
  { hour: 12, label: 'Midday · 12:00' },
  { hour: 18, label: 'Evening · 6:00' },
  { hour: 21, label: 'Night · 9:00' },
];

export function reminderCopy(prefs: ReminderPrefs): string {
  if (!prefs.enabled) return 'Reminders are off';
  const slot = REMINDER_HOURS.find((h) => h.hour === prefs.hour)?.label || `${prefs.hour}:00`;
  const when = prefs.weekendOnly ? 'weekends' : 'every day';
  return `${slot} · ${when}`;
}
