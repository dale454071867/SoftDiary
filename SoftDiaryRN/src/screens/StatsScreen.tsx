import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from '../components/CharacterPortrait';
import { TAB_CONTENT_PAD } from '../components/TabBar';
import { useApp } from '../context/AppContext';
import { MOOD_TITLE, displayTitle, hexAlpha, moodAccent } from '../models/types';
import { moodCounts } from '../services/diaryStore';
import { COLORS, RADII } from '../theme/skins';

export function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { entries, streak, sortedEntries, skin } = useApp();
  const counts = moodCounts(entries);
  const top = useMemo(() => {
    const sorted = [...counts].sort((a, b) => b.count - a.count);
    return sorted[0]?.count ? sorted[0] : null;
  }, [counts]);
  const starred = sortedEntries.filter((e) => e.isFavorite).slice(0, 8);
  const max = Math.max(1, ...counts.map((c) => c.count));

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 22,
        paddingBottom: TAB_CONTENT_PAD,
      }}
    >
      <Text style={styles.kicker}>Tally</Text>
      <Text style={styles.title}>Stats</Text>

      <View style={[styles.hero, { backgroundColor: COLORS.card }]}>
        {top ? (
          <>
            <CharacterPortrait mood={top.mood} pose="idle" height={120} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.heroLabel}>Top mood</Text>
              <Text style={[styles.heroMood, { color: moodAccent(top.mood) }]}>
                {MOOD_TITLE[top.mood]}
              </Text>
              <Text style={styles.heroMeta}>{top.count} pages</Text>
            </View>
          </>
        ) : (
          <Text style={styles.heroMeta}>Write a few pages to see a tally.</Text>
        )}
      </View>

      <View style={styles.streakBox}>
        <Text style={styles.streakNum}>{streak}</Text>
        <Text style={styles.streakLabel}>day streak</Text>
      </View>

      <Text style={styles.section}>Moods</Text>
      {counts.map(({ mood, count }) => (
        <View key={mood} style={styles.barRow}>
          <Text style={styles.barLabel}>{MOOD_TITLE[mood]}</Text>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${(count / max) * 100}%`,
                  backgroundColor: moodAccent(mood),
                },
              ]}
            />
          </View>
          <Text style={styles.barCount}>{count}</Text>
        </View>
      ))}

      {starred.length > 0 && (
        <>
          <Text style={styles.section}>Starred</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {starred.map((e) => (
              <View key={e.id} style={[styles.starCard, { borderColor: hexAlpha(skin.accent, 0.25) }]}>
                <CharacterPortrait mood={e.mood} pose={e.pose} height={90} animated={false} />
                <Text style={styles.starTitle} numberOfLines={2}>
                  {displayTitle(e)}
                </Text>
              </View>
            ))}
          </ScrollView>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kicker: { color: COLORS.inkSoft, fontSize: 12 },
  title: { fontSize: 28, fontFamily: 'Georgia', fontWeight: '600', color: COLORS.ink, marginBottom: 14 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    padding: 12,
  },
  heroLabel: { color: COLORS.inkSoft, fontSize: 12 },
  heroMood: { fontSize: 22, fontWeight: '700', marginTop: 4 },
  heroMeta: { color: COLORS.inkSoft, marginTop: 4 },
  streakBox: {
    marginTop: 14,
    padding: 16,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    alignItems: 'center',
  },
  streakNum: { fontSize: 36, fontFamily: 'Georgia', fontWeight: '700', color: COLORS.ink },
  streakLabel: { color: COLORS.inkSoft },
  section: {
    marginTop: 22,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  barLabel: { width: 52, fontSize: 12, color: COLORS.inkSoft },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: hexAlpha(COLORS.ink, 0.06),
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 5 },
  barCount: { width: 24, textAlign: 'right', color: COLORS.inkSoft, fontSize: 12 },
  starCard: {
    width: 120,
    marginRight: 10,
    padding: 10,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    alignItems: 'center',
  },
  starTitle: { marginTop: 6, fontSize: 12, color: COLORS.ink, textAlign: 'center' },
});
