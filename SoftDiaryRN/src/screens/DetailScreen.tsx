import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from '../components/CharacterPortrait';
import { useApp } from '../context/AppContext';
import {
  MOOD_TITLE,
  TAG_TITLE,
  displayTitle,
  hexAlpha,
  moodAccent,
  previewText,
} from '../models/types';
import { mediaUrl } from '../services/mediaStore';
import { COLORS, RADII } from '../theme/skins';
import { WriteScreen } from './WriteScreen';
import Svg, { Path } from 'react-native-svg';

type Props = {
  entryID: string;
  onClose: () => void;
};

export function DetailScreen({ entryID, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { entries, toggleFavorite, deleteEntry } = useApp();
  const entry = entries.find((e) => e.id === entryID);
  const [photoUris, setPhotoUris] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const player = useAudioPlayer(audioUri);

  useEffect(() => {
    if (!entry) return;
    entry.photoFileNames.forEach(async (name) => {
      const uri = await mediaUrl(name);
      setPhotoUris((prev) => ({ ...prev, [name]: uri }));
    });
    if (entry.audioFileName) {
      mediaUrl(entry.audioFileName).then(setAudioUri);
    } else {
      setAudioUri(null);
    }
  }, [entry?.id, entry?.photoFileNames.join(','), entry?.audioFileName]);

  const sketchPaths = useMemo(() => {
    if (!entry?.sketchData) return [];
    try {
      return JSON.parse(entry.sketchData) as { d: string; color: string; width: number }[];
    } catch {
      return [];
    }
  }, [entry?.sketchData]);

  if (!entry) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.missing}>This page is gone.</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.link}>Back</Text>
        </Pressable>
      </View>
    );
  }

  const playAudio = async () => {
    if (!audioUri) {
      Alert.alert('Voice notes', 'No recording on this page.');
      return;
    }
    try {
      player.seekTo(0);
      player.play();
    } catch {
      Alert.alert('Voice notes', 'Couldn’t play this recording.');
    }
  };

  const shareText = async () => {
    await Share.share({
      message: `${displayTitle(entry)}\n${new Date(entry.date).toLocaleString()}\n\n${previewText(entry)}`,
    });
  };

  const confirmDelete = () => {
    Alert.alert('Delete', 'Delete this page?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(entry);
          onClose();
        },
      },
    ]);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={onClose}>
          <Text style={styles.link}>Back</Text>
        </Pressable>
        <View style={styles.topActions}>
          <Pressable onPress={() => toggleFavorite(entry)}>
            <Text style={styles.link}>{entry.isFavorite ? '★' : '☆'}</Text>
          </Pressable>
          <Pressable onPress={() => setEditing(true)}>
            <Text style={styles.link}>Edit</Text>
          </Pressable>
          <Pressable onPress={shareText}>
            <Text style={styles.link}>Share</Text>
          </Pressable>
          <Pressable onPress={confirmDelete}>
            <Text style={[styles.link, { color: '#A05A52' }]}>Delete</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 40 }}>
        <View style={styles.portrait}>
          <CharacterPortrait mood={entry.mood} pose={entry.pose} height={180} />
        </View>
        <Text style={styles.date}>
          {new Date(entry.date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
        <Text style={styles.title}>{displayTitle(entry)}</Text>
        <View style={styles.chips}>
          <Text style={[styles.chip, { color: moodAccent(entry.mood) }]}>
            {MOOD_TITLE[entry.mood]}
          </Text>
          {entry.tags.map((t) => (
            <Text key={t} style={styles.chip}>
              {TAG_TITLE[t]}
            </Text>
          ))}
        </View>
        {!!entry.prompt && <Text style={styles.prompt}>{entry.prompt}</Text>}
        {!!entry.content.trim() && <Text style={styles.body}>{entry.content}</Text>}

        {entry.photoFileNames.length > 0 && (
          <View style={styles.photos}>
            {entry.photoFileNames.map((name) => (
              <Image key={name} source={{ uri: photoUris[name] }} style={styles.photo} />
            ))}
          </View>
        )}

        {!!entry.audioFileName && (
          <Pressable style={styles.audioBtn} onPress={playAudio}>
            <Text style={styles.audioText}>Play voice note</Text>
          </Pressable>
        )}

        {sketchPaths.length > 0 && (
          <View style={styles.sketchBox}>
            <Svg width="100%" height={180}>
              {sketchPaths.map((p, i) => (
                <Path
                  key={i}
                  d={p.d}
                  stroke={p.color}
                  strokeWidth={p.width}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </Svg>
          </View>
        )}
      </ScrollView>

      <Modal visible={editing} animationType="slide">
        <WriteScreen editing={entry} onClose={() => setEditing(false)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.paper },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  topActions: { flexDirection: 'row', gap: 14 },
  link: { color: COLORS.ink, fontWeight: '600' },
  missing: { textAlign: 'center', color: COLORS.inkSoft, marginBottom: 12 },
  portrait: { alignItems: 'center', marginBottom: 8 },
  date: { color: COLORS.inkSoft, fontSize: 13 },
  title: {
    marginTop: 6,
    fontSize: 28,
    fontFamily: 'Georgia',
    fontWeight: '600',
    color: COLORS.ink,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
    backgroundColor: hexAlpha(COLORS.ink, 0.05),
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.chip,
  },
  prompt: { marginTop: 14, fontStyle: 'italic', color: COLORS.inkSoft },
  body: { marginTop: 14, fontSize: 16, lineHeight: 26, color: COLORS.ink },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  photo: { width: 100, height: 100, borderRadius: 10 },
  audioBtn: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  audioText: { color: COLORS.ink, fontWeight: '600' },
  sketchBox: {
    marginTop: 16,
    height: 180,
    borderRadius: RADII.card,
    backgroundColor: COLORS.cardSolid,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    overflow: 'hidden',
  },
});
