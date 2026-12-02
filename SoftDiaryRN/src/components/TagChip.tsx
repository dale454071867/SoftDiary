import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { DiaryTag, TAG_TITLE, hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  tag: DiaryTag;
  active?: boolean;
  onPress?: () => void;
  accent?: string;
};

export function TagChip({ tag, active, onPress, accent }: Props) {
  const color = accent || COLORS.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? hexAlpha(color, 0.16) : COLORS.card,
          borderColor: active ? hexAlpha(color, 0.4) : hexAlpha(COLORS.ink, 0.08),
        },
      ]}
    >
      <Text style={[styles.text, { color: active ? color : COLORS.inkSoft }]}>
        {TAG_TITLE[tag]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  text: { fontSize: 12, fontWeight: '600' },
});
