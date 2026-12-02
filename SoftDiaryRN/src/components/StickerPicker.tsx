import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STICKERS, StickerId } from '../models/stickers';
import { hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';
import { useApp } from '../context/AppContext';

type Props = {
  selected: StickerId[];
  onToggle: (id: StickerId) => void;
  max?: number;
};

export function StickerPicker({ selected, onToggle, max = 4 }: Props) {
  const { skin } = useApp();
  return (
    <View style={styles.grid}>
      {STICKERS.map((s) => {
        const on = selected.includes(s.id);
        const disabled = !on && selected.length >= max;
        return (
          <Pressable
            key={s.id}
            disabled={disabled}
            onPress={() => onToggle(s.id)}
            style={[
              styles.cell,
              {
                opacity: disabled ? 0.4 : 1,
                borderColor: on ? hexAlpha(skin.accent, 0.5) : hexAlpha(COLORS.ink, 0.1),
                backgroundColor: on ? hexAlpha(skin.butter, 0.55) : COLORS.card,
              },
            ]}
          >
            <Text style={styles.glyph}>{s.glyph}</Text>
            <Text style={styles.label}>{s.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: {
    width: '23%',
    minWidth: 72,
    borderRadius: RADII.card,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  glyph: { fontSize: 22, color: COLORS.ink },
  label: { marginTop: 4, fontSize: 11, color: COLORS.inkSoft, fontWeight: '600' },
});
