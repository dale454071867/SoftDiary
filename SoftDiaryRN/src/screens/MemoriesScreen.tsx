import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiaryCard } from '../components/DiaryCard';
import { EmptyState } from '../components/EmptyState';
import { SectionHeader } from '../components/SectionHeader';
import { useApp } from '../context/AppContext';
import { DiaryEntry } from '../models/types';
import { memoriesOnThisDay } from '../utils/statsHelpers';
import { formatLongDate } from '../utils/dateFormat';
import { COLORS } from '../theme/skins';

type Props = {
  onOpen: (entry: DiaryEntry) => void;
  onClose: () => void;
};

export function MemoriesScreen({ onOpen, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { entries } = useApp();
  const today = useMemo(() => new Date(), []);
  const list = useMemo(() => memoriesOnThisDay(entries, today), [entries, today]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <SectionHeader
        kicker="Looking back"
        title="On this day"
        subtitle={formatLongDate(today.toISOString())}
      />
      <Text style={styles.done} onPress={onClose}>
        Done
      </Text>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 10 }}
        ListEmptyComponent={
          <EmptyState
            title="No past pages today"
            subtitle="When you write on this date in another year, they show up here."
          />
        }
        renderItem={({ item }) => <DiaryCard entry={item} onPress={() => onOpen(item)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 22, backgroundColor: COLORS.paper },
  done: {
    color: COLORS.inkSoft,
    fontWeight: '600',
    fontSize: 13,
    marginBottom: 10,
    alignSelf: 'flex-end',
  },
});
