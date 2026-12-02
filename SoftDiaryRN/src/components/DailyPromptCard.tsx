import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WritingPrompt } from '../models/prompts';
import { hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';
import { useApp } from '../context/AppContext';

type Props = {
  prompt: WritingPrompt;
  onUse?: () => void;
  onShuffle?: () => void;
};

export function DailyPromptCard({ prompt, onUse, onShuffle }: Props) {
  const { skin } = useApp();
  return (
    <View style={[styles.card, { borderColor: hexAlpha(skin.accent, 0.22) }]}>
      <Text style={styles.label}>Today’s nudge</Text>
      <Text style={styles.text}>{prompt.text}</Text>
      <View style={styles.row}>
        {onShuffle ? (
          <Pressable onPress={onShuffle} style={styles.btnGhost}>
            <Text style={styles.btnGhostText}>Another</Text>
          </Pressable>
        ) : null}
        {onUse ? (
          <Pressable
            onPress={onUse}
            style={[styles.btn, { backgroundColor: hexAlpha(skin.butter, 0.85) }]}
          >
            <Text style={styles.btnText}>Write with this</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  label: { color: COLORS.inkSoft, fontSize: 12, marginBottom: 6 },
  text: {
    color: COLORS.ink,
    fontFamily: 'Georgia',
    fontSize: 17,
    lineHeight: 24,
  },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 12 },
  btn: { borderRadius: RADII.chip, paddingHorizontal: 12, paddingVertical: 8 },
  btnText: { color: COLORS.ink, fontWeight: '600', fontSize: 13 },
  btnGhost: { paddingHorizontal: 10, paddingVertical: 8 },
  btnGhostText: { color: COLORS.inkSoft, fontWeight: '600', fontSize: 13 },
});
