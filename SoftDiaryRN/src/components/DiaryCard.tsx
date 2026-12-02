import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  DiaryEntry,
  MOOD_TITLE,
  TAG_TITLE,
  displayTitle,
  hexAlpha,
  moodAccent,
  previewText,
} from '../models/types';
import { useApp } from '../context/AppContext';
import { COLORS, RADII } from '../theme/skins';
import { CharacterPortrait } from './CharacterPortrait';

type Props = {
  entry: DiaryEntry;
  onPress: () => void;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${months[d.getMonth()]} ${d.getDate()} · ${days[d.getDay()]}`;
}

/** Matches SoftDiary DiaryCardView layout 1:1. */
export function DiaryCard({ entry, onPress }: Props) {
  const { skin } = useApp();
  const accent = moodAccent(entry.mood);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.72 }]}
    >
      <View style={[styles.strip, { backgroundColor: hexAlpha(accent, 0.55) }]} />

      <View style={styles.portraitWrap}>
        <CharacterPortrait
          mood={entry.mood}
          pose={entry.pose}
          height={96}
          showPlatform={false}
          animated={false}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.date}>{formatDate(entry.date)}</Text>
          <View style={styles.topRight}>
            {entry.isFavorite ? (
              <Text style={[styles.star, { color: skin.accent }]}>★</Text>
            ) : null}
            <Text style={[styles.mood, { color: accent }]}>{MOOD_TITLE[entry.mood]}</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {displayTitle(entry)}
        </Text>
        <Text style={styles.preview} numberOfLines={2}>
          {previewText(entry)}
        </Text>

        <View style={styles.hints}>
          {entry.tags.slice(0, 2).map((t) => (
            <Text key={t} style={styles.hint}>
              {TAG_TITLE[t]}
            </Text>
          ))}
          {entry.photoFileNames.length > 0 ? <Text style={styles.hint}>photo</Text> : null}
          {entry.audioFileName ? <Text style={styles.hint}>audio</Text> : null}
          {entry.sketchData ? <Text style={styles.hint}>doodle</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.08),
    padding: 14,
    gap: 12,
    overflow: 'hidden',
  },
  strip: {
    position: 'absolute',
    left: 4,
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 1,
  },
  portraitWrap: {
    width: 78,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 6 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topRight: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6 },
  date: { fontSize: 12, color: COLORS.inkSoft },
  star: { fontSize: 11 },
  mood: { fontSize: 11, fontWeight: '500' },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  preview: { fontSize: 16, lineHeight: 22, color: COLORS.inkSoft },
  hints: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hint: { fontSize: 10, fontWeight: '500', color: COLORS.inkSoft },
});
