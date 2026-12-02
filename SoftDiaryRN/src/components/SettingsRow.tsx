import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hexAlpha } from '../models/types';
import { COLORS } from '../theme/skins';

type Props = {
  title: string;
  subtitle?: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
};

export function SettingsRow({ title, subtitle, value, onPress, last }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, !last && styles.border]}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={styles.rowValue}>{value}</Text> : <Text style={styles.chev}>›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  border: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: hexAlpha(COLORS.ink, 0.08),
  },
  rowTitle: { color: COLORS.ink, fontWeight: '600' },
  rowSub: { color: COLORS.inkSoft, fontSize: 12, marginTop: 3 },
  rowValue: { color: COLORS.inkSoft, fontWeight: '600' },
  chev: { color: COLORS.inkSoft, fontSize: 22 },
});
