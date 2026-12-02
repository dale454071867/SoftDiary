import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiaryCard } from '../components/DiaryCard';
import { EmptyState } from '../components/EmptyState';
import { FAB_BOTTOM, TAB_CONTENT_PAD } from '../components/TabBar';
import { useApp } from '../context/AppContext';
import {
  DiaryEntry,
  DiaryTag,
  MOODS,
  MOOD_TITLE,
  Mood,
  TAGS,
  TAG_TITLE,
  hexAlpha,
} from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  onWrite: () => void;
  onOpen: (entry: DiaryEntry) => void;
  onSearch?: () => void;
  onMemories?: () => void;
  onPrompts?: () => void;
};

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Morning';
  if (h >= 11 && h < 17) return 'Hello';
  if (h >= 17 && h < 22) return 'Evening';
  return 'Late';
}

export function HomeScreen({ onWrite, onOpen, onSearch, onMemories, onPrompts }: Props) {
  const insets = useSafeAreaInsets();
  const { entries, streak, filtered, toggleFavorite, deleteEntry, skin } = useApp();
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [mood, setMood] = useState<Mood | null>(null);
  const [tag, setTag] = useState<DiaryTag | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const list = useMemo(
    () => filtered({ query, mood, tag, favoritesOnly }),
    [filtered, query, mood, tag, favoritesOnly]
  );

  const confirmDelete = (entry: DiaryEntry) => {
    Alert.alert('Delete', 'Delete this page?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEntry(entry) },
    ]);
  };

  const chip = (
    title: string,
    active: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={title + String(active)}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? hexAlpha(skin.butter, 0.7) : COLORS.card,
          borderColor: hexAlpha(COLORS.ink, active ? 0.18 : 0.08),
        },
      ]}
    >
      <Text style={[styles.chipText, { color: active ? COLORS.ink : COLORS.inkSoft }]}>
        {title}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.title}>SoftDiary</Text>
        </View>
        <Pressable
          onPress={onWrite}
          style={({ pressed }) => [styles.writeChip, pressed && { opacity: 0.72 }]}
        >
          <Text style={styles.writeChipText}>Write</Text>
        </Pressable>
      </View>

      <View style={styles.tools}>
        <Pressable onPress={onSearch} style={styles.toolChip}>
          <Text style={styles.toolText}>Search</Text>
        </Pressable>
        <Pressable onPress={onMemories} style={styles.toolChip}>
          <Text style={styles.toolText}>On this day</Text>
        </Pressable>
        <Pressable onPress={onPrompts} style={styles.toolChip}>
          <Text style={styles.toolText}>Prompts</Text>
        </Pressable>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color={COLORS.inkSoft} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search pages"
          placeholderTextColor={hexAlpha(COLORS.inkSoft, 0.7)}
          style={styles.searchInput}
        />
        <Pressable onPress={() => setShowFilters((v) => !v)}>
          <Text style={styles.filterText}>{showFilters ? 'Hide' : 'Filter'}</Text>
        </Pressable>
      </View>

      {showFilters && (
        <View style={styles.filters}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {chip('All', mood == null, () => setMood(null))}
            {MOODS.map((m) => chip(MOOD_TITLE[m], mood === m, () => setMood(m === mood ? null : m)))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {chip('Any tag', tag == null, () => setTag(null))}
            {TAGS.map((t) => chip(TAG_TITLE[t], tag === t, () => setTag(t === tag ? null : t)))}
            {chip(favoritesOnly ? 'Starred ✓' : 'Starred', favoritesOnly, () =>
              setFavoritesOnly((v) => !v)
            )}
          </ScrollView>
        </View>
      )}

      {list.length === 0 ? (
        <View style={styles.emptyWrap}>
          {entries.length === 0 ? (
            <EmptyState onWrite={onWrite} />
          ) : (
            <View style={{ alignItems: 'center', gap: 10 }}>
              <Text style={styles.emptyTitle}>No matches</Text>
              <Text style={styles.emptyBody}>Clear the search or filters.</Text>
            </View>
          )}
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 22,
            paddingBottom: TAB_CONTENT_PAD + 56,
            paddingTop: 4,
          }}
          ListHeaderComponent={
            <Text style={styles.meta}>
              {entries.length} pages · streak {streak}
            </Text>
          }
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <Pressable
              onLongPress={() => {
                Alert.alert(displaySafe(item), undefined, [
                  {
                    text: item.isFavorite ? 'Unstar' : 'Star',
                    onPress: () => toggleFavorite(item),
                  },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => confirmDelete(item),
                  },
                  { text: 'Cancel', style: 'cancel' },
                ]);
              }}
            >
              <DiaryCard entry={item} onPress={() => onOpen(item)} />
            </Pressable>
          )}
        />
      )}

      <Pressable
        onPress={onWrite}
        accessibilityLabel="Write page"
        style={({ pressed }) => [
          styles.fab,
          { bottom: FAB_BOTTOM },
          pressed && { opacity: 0.72 },
        ]}
      >
        <Ionicons name="add" size={22} color="#F7F3EB" />
      </Pressable>
    </View>
  );
}

function displaySafe(entry: DiaryEntry) {
  return entry.title.trim() || 'Page';
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  greeting: { fontSize: 12, color: COLORS.inkSoft },
  title: { fontSize: 28, fontWeight: '600', fontFamily: 'Georgia', color: COLORS.ink },
  writeChip: {
    backgroundColor: COLORS.ink,
    borderRadius: RADII.chip,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  writeChipText: { color: '#F7F3EB', fontWeight: '600', fontSize: 14 },
  tools: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 22,
    marginBottom: 8,
  },
  toolChip: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    backgroundColor: COLORS.card,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  toolText: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft },
  searchBar: {
    marginHorizontal: 22,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.08),
  },
  searchInput: { flex: 1, color: COLORS.ink, fontSize: 16, padding: 0 },
  filterText: { fontSize: 12, fontWeight: '500', color: COLORS.inkSoft },
  filters: { paddingHorizontal: 22, marginBottom: 8, gap: 10 },
  filterRow: { gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.chip,
    borderWidth: 1,
  },
  chipText: { fontSize: 12 },
  meta: { color: COLORS.inkSoft, fontSize: 12, marginBottom: 10 },
  emptyWrap: { flex: 1, justifyContent: 'center' },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: COLORS.ink, fontFamily: 'Georgia' },
  emptyBody: { fontSize: 12, color: COLORS.inkSoft },
  fab: {
    position: 'absolute',
    right: 22,
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});
