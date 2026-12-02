import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { MOODS, MOOD_TITLE, Mood, hexAlpha, moodAccent } from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  value: Mood | null;
  onChange: (mood: Mood | null) => void;
  allowClear?: boolean;
};

export function MoodPicker({ value, onChange, allowClear = true }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {allowClear ? (
        <Pressable
          onPress={() => onChange(null)}
          style={[
            styles.chip,
            {
              backgroundColor: value == null ? hexAlpha(COLORS.ink, 0.08) : COLORS.card,
              borderColor: hexAlpha(COLORS.ink, value == null ? 0.2 : 0.08),
            },
          ]}
        >
          <Text style={styles.chipText}>All</Text>
        </Pressable>
      ) : null}
      {MOODS.map((mood) => {
        const on = value === mood;
        const accent = moodAccent(mood);
        return (
          <Pressable
            key={mood}
            onPress={() => onChange(mood)}
            style={[
              styles.chip,
              {
                backgroundColor: on ? hexAlpha(accent, 0.18) : COLORS.card,
                borderColor: on ? hexAlpha(accent, 0.45) : hexAlpha(COLORS.ink, 0.08),
              },
            ]}
          >
            <Text style={[styles.chipText, { color: on ? accent : COLORS.inkSoft }]}>
              {MOOD_TITLE[mood]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 4 },
  chip: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { color: COLORS.inkSoft, fontWeight: '600', fontSize: 13 },
});
