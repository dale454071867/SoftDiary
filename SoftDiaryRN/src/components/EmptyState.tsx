import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CharacterPortrait } from './CharacterPortrait';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  onWrite?: () => void;
  title?: string;
  subtitle?: string;
};

/** Matches SoftDiary EmptyStateView. */
export function EmptyState({
  onWrite,
  title = 'Blank so far',
  subtitle = 'This is just a notebook. First page whenever.',
}: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.portrait}>
        <CharacterPortrait
          mood="curious"
          pose="idle"
          height={120}
          showPlatform={false}
          animated={false}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{subtitle}</Text>
      {onWrite ? (
        <Pressable
          onPress={onWrite}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.72 }]}
        >
          <Text style={styles.btnText}>Start a page</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 28,
    alignItems: 'flex-start',
    width: '100%',
    gap: 14,
  },
  portrait: { alignSelf: 'flex-start' },
  title: {
    fontSize: 22,
    fontFamily: 'Georgia',
    fontWeight: '600',
    color: COLORS.ink,
  },
  body: { color: COLORS.inkSoft, lineHeight: 20, fontSize: 14 },
  btn: {
    marginTop: 4,
    backgroundColor: COLORS.card,
    borderRadius: RADII.chip,
    borderWidth: 1,
    borderColor: 'rgba(42,41,38,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  btnText: { color: COLORS.ink, fontWeight: '600' },
});
