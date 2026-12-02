import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DailyPromptCard } from '../components/DailyPromptCard';
import { SectionHeader } from '../components/SectionHeader';
import { StickerPicker } from '../components/StickerPicker';
import { useApp } from '../context/AppContext';
import {
  EXTRA_PROMPTS,
  dailyPrompt,
  shufflePrompt,
  WritingPrompt,
} from '../models/prompts';
import { StickerId } from '../models/stickers';
import { hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  onClose: () => void;
  onWriteWithPrompt?: (text: string) => void;
};

export function PromptsScreen({ onClose, onWriteWithPrompt }: Props) {
  const insets = useSafeAreaInsets();
  const { skin } = useApp();
  const [prompt, setPrompt] = useState<WritingPrompt>(() => dailyPrompt());
  const [stickers, setStickers] = useState<StickerId[]>(['star', 'heart']);
  const others = useMemo(
    () => EXTRA_PROMPTS.filter((p) => p.id !== prompt.id).slice(0, 5),
    [prompt.id]
  );

  const toggleSticker = (id: StickerId) => {
    setStickers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.paper }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 22,
        paddingBottom: insets.bottom + 28,
      }}
    >
      <SectionHeader
        kicker="Ideas"
        title="Prompts"
        subtitle="A nudge when the page feels blank"
      />

      <DailyPromptCard
        prompt={prompt}
        onShuffle={() => setPrompt(shufflePrompt(prompt.id))}
        onUse={() => onWriteWithPrompt?.(prompt.text)}
      />

      <Text style={styles.section}>More prompts</Text>
      {others.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => setPrompt(p)}
          style={[styles.item, { borderColor: hexAlpha(COLORS.ink, 0.1) }]}
        >
          <Text style={styles.itemText}>{p.text}</Text>
          <Text style={styles.itemMeta}>{p.category}</Text>
        </Pressable>
      ))}

      <Text style={styles.section}>Favorite stickers</Text>
      <StickerPicker selected={stickers} onToggle={toggleSticker} />

      <Pressable
        onPress={onClose}
        style={[styles.done, { backgroundColor: hexAlpha(skin.butter, 0.85) }]}
      >
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 18,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  item: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  itemText: { color: COLORS.ink, fontFamily: 'Georgia', fontSize: 15, lineHeight: 22 },
  itemMeta: { marginTop: 4, color: COLORS.inkSoft, fontSize: 11, textTransform: 'capitalize' },
  done: {
    marginTop: 22,
    alignSelf: 'center',
    borderRadius: RADII.chip,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  doneText: { color: COLORS.ink, fontWeight: '700' },
});
