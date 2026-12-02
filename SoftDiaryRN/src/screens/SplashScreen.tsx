import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { COLORS } from '../theme/skins';
import { hexAlpha } from '../models/types';

type Props = {
  onOpen: () => void;
  onLegal: (kind: 'terms' | 'privacy') => void;
};

/** Matches SoftDiary LaunchSplash composition. */
export function SplashScreen({ onOpen, onLegal }: Props) {
  const { skin } = useApp();
  const insets = useSafeAreaInsets();
  const [appear, setAppear] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAppear(true), 30);
    return () => clearTimeout(t);
  }, []);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: skin.skyTop, paddingBottom: insets.bottom + 36 },
      ]}
    >
      <View style={[styles.margin, { backgroundColor: hexAlpha(skin.accent, 0.22) }]} />

      <View style={[styles.center, { opacity: appear ? 1 : 0 }]}>
        <Image source={require('../../assets/brand-logo.png')} style={styles.logo} />
        <Text style={styles.title}>SoftDiary</Text>
        <Text style={styles.tagline}>{'Private notebook.\nWrite when you feel like it.'}</Text>
      </View>

      <View style={[styles.bottom, { opacity: appear ? 1 : 0 }]}>
        <Pressable
          onPress={onOpen}
          style={({ pressed }) => [styles.openBtn, pressed && { opacity: 0.72 }]}
        >
          <Text style={styles.openText}>Open</Text>
        </Pressable>
        <Text style={styles.hint}>Opening means you agree to the</Text>
        <View style={styles.links}>
          <Pressable onPress={() => onLegal('terms')}>
            <Text style={[styles.link, { color: skin.accent }]}>Terms</Text>
          </Pressable>
          <Text style={styles.hintInline}> and </Text>
          <Pressable onPress={() => onLegal('privacy')}>
            <Text style={[styles.link, { color: skin.accent }]}>Privacy</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between' },
  margin: { position: 'absolute', left: 36, top: 0, bottom: 0, width: 1.5 },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 48,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.12),
  },
  title: {
    marginTop: 14,
    fontSize: 34,
    fontWeight: '600',
    fontFamily: 'Georgia',
    color: COLORS.ink,
  },
  tagline: { marginTop: 14, fontSize: 16, lineHeight: 24, color: COLORS.inkSoft },
  bottom: { paddingHorizontal: 48, alignItems: 'center' },
  openBtn: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.ink,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  openText: { color: '#F7F3EB', fontSize: 17, fontWeight: '600' },
  hint: { marginTop: 14, fontSize: 12, color: COLORS.inkSoft },
  hintInline: { fontSize: 12, color: COLORS.inkSoft },
  links: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  link: { fontSize: 12, fontWeight: '600' },
});
