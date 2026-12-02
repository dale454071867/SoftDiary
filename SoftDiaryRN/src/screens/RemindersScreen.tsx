import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionHeader } from '../components/SectionHeader';
import {
  DEFAULT_REMINDER,
  REMINDER_HOURS,
  ReminderPrefs,
  reminderCopy,
} from '../models/reminders';
import { hexAlpha } from '../models/types';
import { loadReminderPrefs, saveReminderPrefs } from '../services/reminderStore';
import { COLORS, RADII } from '../theme/skins';
import { useApp } from '../context/AppContext';

type Props = { onClose: () => void };

export function RemindersScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { skin } = useApp();
  const [prefs, setPrefs] = useState<ReminderPrefs>(DEFAULT_REMINDER);

  useEffect(() => {
    loadReminderPrefs().then(setPrefs);
  }, []);

  const update = async (next: ReminderPrefs) => {
    setPrefs(next);
    await saveReminderPrefs(next);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.paper }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 22,
        paddingBottom: insets.bottom + 28,
      }}
    >
      <SectionHeader
        kicker="Habit"
        title="Reminders"
        subtitle="A soft nudge to open SoftDiary"
      />

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Daily reminder</Text>
            <Text style={styles.rowSub}>{reminderCopy(prefs)}</Text>
          </View>
          <Switch
            value={prefs.enabled}
            onValueChange={(enabled) => update({ ...prefs, enabled })}
            trackColor={{ true: hexAlpha(skin.accent, 0.45) }}
          />
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Gentle copy</Text>
            <Text style={styles.rowSub}>Softer wording in the banner</Text>
          </View>
          <Switch
            value={prefs.gentleNudge}
            onValueChange={(gentleNudge) => update({ ...prefs, gentleNudge })}
            trackColor={{ true: hexAlpha(skin.accent, 0.45) }}
          />
        </View>

        <View style={[styles.row, { borderBottomWidth: 0 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Weekends only</Text>
            <Text style={styles.rowSub}>Skip weekday nudges</Text>
          </View>
          <Switch
            value={prefs.weekendOnly}
            onValueChange={(weekendOnly) => update({ ...prefs, weekendOnly })}
            trackColor={{ true: hexAlpha(skin.accent, 0.45) }}
          />
        </View>
      </View>

      <Text style={styles.section}>Preferred time</Text>
      <View style={styles.card}>
        {REMINDER_HOURS.map((slot, i) => {
          const on = prefs.hour === slot.hour;
          return (
            <Pressable
              key={slot.hour}
              onPress={() => update({ ...prefs, hour: slot.hour, enabled: true })}
              style={[
                styles.slot,
                i < REMINDER_HOURS.length - 1 && styles.border,
                on && { backgroundColor: hexAlpha(skin.butter, 0.45) },
              ]}
            >
              <Text style={[styles.rowTitle, on && { color: skin.accent }]}>{slot.label}</Text>
              {on ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.note}>
        SoftDiary keeps this preference on-device. System notifications can be wired later;
        for now the home tip uses this schedule.
      </Text>

      <Pressable onPress={onClose} style={[styles.done, { backgroundColor: hexAlpha(skin.butter, 0.85) }]}>
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: hexAlpha(COLORS.ink, 0.08),
  },
  rowTitle: { color: COLORS.ink, fontWeight: '600' },
  rowSub: { color: COLORS.inkSoft, fontSize: 12, marginTop: 3 },
  section: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  slot: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  border: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: hexAlpha(COLORS.ink, 0.08),
  },
  check: { color: COLORS.ink, fontWeight: '700' },
  note: { marginTop: 14, color: COLORS.inkSoft, fontSize: 12, lineHeight: 18 },
  done: {
    marginTop: 20,
    alignSelf: 'center',
    borderRadius: RADII.chip,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  doneText: { color: COLORS.ink, fontWeight: '700' },
});
