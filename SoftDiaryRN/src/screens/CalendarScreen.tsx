import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiaryCard } from '../components/DiaryCard';
import { TAB_CONTENT_PAD } from '../components/TabBar';
import { useApp } from '../context/AppContext';
import { DiaryEntry, dayKey, hexAlpha, moodAccent } from '../models/types';
import { entriesOnDay } from '../services/diaryStore';
import { COLORS, RADII } from '../theme/skins';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type Props = { onOpen: (entry: DiaryEntry) => void };

export function CalendarScreen({ onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { entries, skin } = useApp();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(new Date());

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: (Date | null)[] = [];
    for (let i = 0; i < firstDow; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(new Date(year, month, d));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [cursor]);

  const byDay = useMemo(() => {
    const map = new Map<string, DiaryEntry[]>();
    entries.forEach((e) => {
      const k = dayKey(e.date);
      const list = map.get(k) || [];
      list.push(e);
      map.set(k, list);
    });
    return map;
  }, [entries]);

  const dayEntries = entriesOnDay(entries, selected);
  const label = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
        >
          <Text style={styles.nav}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{label}</Text>
        <Pressable
          onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
        >
          <Text style={styles.nav}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEK.map((w) => (
          <Text key={w} style={styles.week}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((date, idx) => {
          if (!date) return <View key={`e-${idx}`} style={styles.cell} />;
          const key = dayKey(date);
          const dayEntriesLocal = byDay.get(key) || [];
          const selectedDay = dayKey(selected) === key;
          return (
            <Pressable
              key={key}
              style={[styles.cell, selectedDay && { backgroundColor: hexAlpha(skin.accent, 0.14) }]}
              onPress={() => setSelected(date)}
            >
              <Text style={[styles.dayNum, selectedDay && { color: skin.accent, fontWeight: '700' }]}>
                {date.getDate()}
              </Text>
              <View style={styles.dots}>
                {dayEntriesLocal.slice(0, 3).map((e) => (
                  <View
                    key={e.id}
                    style={[styles.moodDot, { backgroundColor: moodAccent(e.mood) }]}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.banner}>
        {selected.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        })}
      </Text>

      <FlatList
        data={dayEntries}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: TAB_CONTENT_PAD }}
        ListEmptyComponent={<Text style={styles.empty}>No pages this day.</Text>}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 12 }}>
            <DiaryCard entry={item} onPress={() => onOpen(item)} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 22, fontFamily: 'Georgia', fontWeight: '600', color: COLORS.ink },
  nav: { fontSize: 28, color: COLORS.ink, paddingHorizontal: 8 },
  weekRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 14 },
  week: { flex: 1, textAlign: 'center', fontSize: 11, color: COLORS.inkSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, marginTop: 6 },
  cell: {
    width: `${100 / 7}%` as any,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.chip,
  },
  dayNum: { fontSize: 14, color: COLORS.ink },
  dots: { flexDirection: 'row', gap: 2, marginTop: 3, minHeight: 6 },
  moodDot: { width: 5, height: 5, borderRadius: 2.5 },
  banner: {
    marginTop: 12,
    marginHorizontal: 22,
    marginBottom: 8,
    color: COLORS.inkSoft,
    fontSize: 13,
  },
  empty: { color: COLORS.inkSoft, textAlign: 'center', marginTop: 20 },
});
