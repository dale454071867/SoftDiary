import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from '../components/CharacterPortrait';
import { TAB_CONTENT_PAD } from '../components/TabBar';
import {
  CharacterPose,
  MOODS,
  MOOD_TITLE,
  Mood,
  POSES,
  POSE_SUBTITLE,
  POSE_TITLE,
  hexAlpha,
  moodAccent,
  recommendedPose,
} from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  onWriteWith: (mood: Mood, pose: CharacterPose) => void;
};

/** Matches SoftDiary PortraitGalleryView + MoodPortraitPicker. */
export function GalleryScreen({ onWriteWith }: Props) {
  const insets = useSafeAreaInsets();
  const [mood, setMood] = useState<Mood>('sunny');
  const [pose, setPose] = useState<CharacterPose>('cheer');

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 20,
        paddingBottom: TAB_CONTENT_PAD,
        gap: 20,
      }}
    >
      <Text style={styles.title}>Faces</Text>
      <Text style={styles.sub}>Pick a face, then write. Or just poke around.</Text>

      <View style={styles.stage}>
        <CharacterPortrait mood={mood} pose={pose} height={200} animated={false} />
        <View style={styles.stageCaption}>
          <Text style={styles.caption}>{MOOD_TITLE[mood]}</Text>
          <Text style={styles.caption}> · </Text>
          <Text style={styles.caption}>{POSE_TITLE[pose]}</Text>
        </View>
      </View>

      <Text style={styles.section}>Face</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodRow}>
        {MOODS.map((m) => {
          const on = m === mood;
          return (
            <Pressable
              key={m}
              onPress={() => {
                setMood(m);
                setPose(recommendedPose(m));
              }}
              style={[
                styles.moodCard,
                {
                  backgroundColor: on ? hexAlpha(moodAccent(m), 0.14) : 'rgba(255,255,255,0.4)',
                  borderColor: on ? hexAlpha(moodAccent(m), 0.6) : 'transparent',
                },
              ]}
            >
              <CharacterPortrait
                mood={m}
                pose={m === mood ? pose : recommendedPose(m)}
                height={110}
                animated={m === mood}
              />
              <Text style={[styles.moodLabel, { color: on ? COLORS.ink : COLORS.inkSoft }]}>
                {MOOD_TITLE[m]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.section}>Pose</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.poseChips}>
        {POSES.map((p) => {
          const on = p === pose;
          return (
            <Pressable
              key={p}
              onPress={() => setPose(p)}
              style={[
                styles.poseChip,
                {
                  backgroundColor: on ? hexAlpha(moodAccent(mood), 0.14) : 'rgba(255,255,255,0.45)',
                  borderColor: on ? hexAlpha(moodAccent(mood), 0.55) : 'transparent',
                },
              ]}
            >
              <Text style={{ color: on ? COLORS.ink : COLORS.inkSoft, fontSize: 12 }}>
                {POSE_TITLE[p]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.72 }]}
        onPress={() => onWriteWith(mood, pose)}
      >
        <Text style={styles.ctaText}>Write with this face</Text>
      </Pressable>

      <Text style={styles.section}>All poses</Text>
      <View style={styles.poseGrid}>
        {POSES.map((p) => {
          const on = p === pose;
          return (
            <Pressable
              key={p}
              onPress={() => setPose(p)}
              style={[
                styles.poseCard,
                {
                  backgroundColor: on ? hexAlpha(moodAccent(mood), 0.14) : COLORS.card,
                },
              ]}
            >
              <CharacterPortrait mood={mood} pose={p} height={120} animated={on} />
              <Text style={styles.poseTitle}>{POSE_TITLE[p]}</Text>
              <Text style={styles.poseSub}>{POSE_SUBTITLE[p]}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '600', fontFamily: 'Georgia', color: COLORS.ink },
  sub: { fontSize: 16, lineHeight: 24, color: COLORS.inkSoft, marginTop: -8 },
  stage: {
    height: 260,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.08),
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCaption: {
    position: 'absolute',
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  caption: { fontSize: 12, color: COLORS.inkSoft },
  section: { fontSize: 17, fontWeight: '600', color: COLORS.ink, fontFamily: 'Georgia' },
  moodRow: { gap: 12, paddingVertical: 4 },
  moodCard: {
    padding: 8,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
  },
  moodLabel: { marginTop: 6, fontSize: 12 },
  poseChips: { gap: 10 },
  poseChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  cta: {
    backgroundColor: COLORS.ink,
    borderRadius: RADII.chip,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: { color: '#F7F3EB', fontSize: 17, fontWeight: '600', fontFamily: 'Georgia' },
  poseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  poseCard: {
    width: '47%',
    borderRadius: 24,
    padding: 10,
    alignItems: 'center',
  },
  poseTitle: { marginTop: 8, fontSize: 17, fontWeight: '600', color: COLORS.ink, fontFamily: 'Georgia' },
  poseSub: { fontSize: 12, color: COLORS.inkSoft, textAlign: 'center', marginTop: 2 },
});
