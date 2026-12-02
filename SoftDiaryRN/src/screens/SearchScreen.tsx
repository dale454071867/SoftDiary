import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiaryCard } from '../components/DiaryCard';
import { EmptyState } from '../components/EmptyState';
import { MoodPicker } from '../components/MoodPicker';
import { SearchBar } from '../components/SearchBar';
import { SectionHeader } from '../components/SectionHeader';
import { useApp } from '../context/AppContext';
import { DiaryEntry, Mood } from '../models/types';
import { COLORS } from '../theme/skins';

type Props = {
  onOpen: (entry: DiaryEntry) => void;
  onClose: () => void;
};

export function SearchScreen({ onOpen, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { filtered } = useApp();
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);

  const list = useMemo(
    () => filtered({ query, mood, favoritesOnly: false }),
    [filtered, query, mood]
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <SectionHeader kicker="Find" title="Search" subtitle="Titles, notes, tags" />
      <SearchBar value={query} onChange={setQuery} autoFocus />
      <View style={styles.moodRow}>
        <MoodPicker value={mood} onChange={setMood} />
      </View>
      <Text style={styles.count} onPress={onClose}>
        {list.length} match{list.length === 1 ? '' : 'es'} · Done
      </Text>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 10 }}
        ListEmptyComponent={<EmptyState title="Nothing found" subtitle="Try another word or mood." />}
        renderItem={({ item }) => <DiaryCard entry={item} onPress={() => onOpen(item)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 22, backgroundColor: COLORS.paper },
  moodRow: { marginTop: 12, marginBottom: 4 },
  count: { color: COLORS.inkSoft, fontSize: 12, marginBottom: 10, fontWeight: '600' },
});
