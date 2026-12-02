import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTab, hexAlpha } from '../models/types';
import { useApp } from '../context/AppContext';
import { COLORS, RADII } from '../theme/skins';

const TABS: {
  id: AppTab;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconOn: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'home', title: 'Pages', icon: 'book-outline', iconOn: 'book' },
  { id: 'calendar', title: 'Days', icon: 'calendar-outline', iconOn: 'calendar' },
  { id: 'stats', title: 'Stats', icon: 'bar-chart-outline', iconOn: 'bar-chart' },
  { id: 'gallery', title: 'Faces', icon: 'happy-outline', iconOn: 'happy' },
  { id: 'settings', title: 'More', icon: 'ellipsis-horizontal', iconOn: 'ellipsis-horizontal' },
];

type Props = {
  selection: AppTab;
  onSelect: (tab: AppTab) => void;
};

/** Matches SoftDiary CartoonTabBar. */
export function TabBar({ selection, onSelect }: Props) {
  const insets = useSafeAreaInsets();
  const { skin } = useApp();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom - 2, 2) + 2 }]}>
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const selected = selection === tab.id;
          return (
            <Pressable key={tab.id} style={styles.item} onPress={() => onSelect(tab.id)}>
              <View style={styles.iconSlot}>
                <Ionicons
                  name={selected ? tab.iconOn : tab.icon}
                  size={15}
                  color={selected ? COLORS.ink : hexAlpha(COLORS.inkSoft, 0.75)}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    fontWeight: selected ? '600' : '400',
                    color: selected ? COLORS.ink : hexAlpha(COLORS.inkSoft, 0.8),
                  },
                ]}
                numberOfLines={1}
              >
                {tab.title}
              </Text>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: selected ? skin.accent : 'transparent' },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const TAB_CONTENT_PAD = 96;
export const FAB_BOTTOM = 88;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,252,247,0.96)',
    borderRadius: RADII.tab,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    paddingHorizontal: 6,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  item: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  iconSlot: { height: 22, alignItems: 'center', justifyContent: 'center' },
  label: { marginTop: 4, fontSize: 10 },
  dot: { marginTop: 4, width: 14, height: 2, borderRadius: 1 },
});
