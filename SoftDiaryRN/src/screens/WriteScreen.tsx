import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from '../components/CharacterPortrait';
import { SketchPad } from '../components/SketchPad';
import { useApp } from '../context/AppContext';
import {
  CharacterPose,
  DiaryEntry,
  DiaryTag,
  MOODS,
  MOOD_TITLE,
  Mood,
  POSES,
  POSE_TITLE,
  TAGS,
  TAG_TITLE,
  WRITING_PROMPTS,
  createEntry,
  hexAlpha,
  newId,
  recommendedPose,
} from '../models/types';
import { mediaUrl, saveImageFromUri } from '../services/mediaStore';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  initialMood?: Mood | null;
  initialPose?: CharacterPose | null;
  initialPrompt?: string | null;
  editing?: DiaryEntry | null;
  onClose: () => void;
};

export function WriteScreen({
  initialMood,
  initialPose,
  initialPrompt,
  editing,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { addEntry, updateEntry, skin } = useApp();
  const audioRecorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    // keep recordings under Documents via mediaStore copy after stop
  });
  const recorderState = useAudioRecorderState(audioRecorder);
  const [mood, setMood] = useState<Mood>(editing?.mood || initialMood || 'sunny');
  const [pose, setPose] = useState<CharacterPose>(
    editing?.pose || initialPose || recommendedPose(mood)
  );
  const [tags, setTags] = useState<DiaryTag[]>(editing?.tags || []);
  const [title, setTitle] = useState(editing?.title || '');
  const [content, setContent] = useState(editing?.content || '');
  const [prompt, setPrompt] = useState(
    editing?.prompt ||
      initialPrompt ||
      WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)]
  );
  const [date] = useState(editing?.date || new Date().toISOString());
  const [photos, setPhotos] = useState<string[]>(editing?.photoFileNames || []);
  const [photoUris, setPhotoUris] = useState<Record<string, string>>({});
  const [audioFileName, setAudioFileName] = useState<string | null>(editing?.audioFileName || null);
  const [sketchData, setSketchData] = useState<string | null>(editing?.sketchData || null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    photos.forEach(async (name) => {
      if (photoUris[name]) return;
      const uri = await mediaUrl(name);
      setPhotoUris((prev) => ({ ...prev, [name]: uri }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos.join('|')]);

  const toggleTag = (tag: DiaryTag) => {
    setTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  };

  const pickPhoto = async (fromCamera: boolean) => {
    if (photos.length >= 6) return;
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow access in Settings.');
      return;
    }
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.72 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.72, allowsMultipleSelection: false });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    const name = await saveImageFromUri(result.assets[0].uri);
    if (name) {
      setPhotos((p) => [...p, name]);
      setPhotoUris((prev) => ({ ...prev, [name]: result.assets[0].uri }));
    }
  };

  const persistRecording = async () => {
    const uri = audioRecorder.uri;
    if (!uri) return audioFileName;
    const name = `aud_${newId()}.m4a`;
    const dest = await mediaUrl(name);
    await FileSystem.copyAsync({ from: uri, to: dest });
    setAudioFileName(name);
    return name;
  };

  const toggleRecord = async () => {
    try {
      if (recorderState.isRecording) {
        await audioRecorder.stop();
        await persistRecording();
        return;
      }
      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Please allow microphone access in Settings');
        return;
      }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch {
      Alert.alert('Enable the microphone in Settings › SoftDiary');
    }
  };

  const stopAndPersistAudio = async () => {
    if (recorderState.isRecording) {
      await audioRecorder.stop();
      return persistRecording();
    }
    return audioFileName;
  };

  const canSave =
    title.trim() ||
    content.trim() ||
    !!sketchData ||
    photos.length > 0 ||
    !!audioFileName;

  const save = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    const audio = await stopAndPersistAudio();
    const base = {
      mood,
      pose,
      tags,
      title: title.trim(),
      content: content.trim(),
      prompt,
      date,
      sketchData,
      photoFileNames: photos,
      audioFileName: audio,
    };
    if (editing) {
      await updateEntry({ ...editing, ...base });
    } else {
      await addEntry(createEntry(base));
    }
    setTimeout(() => {
      setSaving(false);
      onClose();
    }, 450);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={onClose}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={styles.topTitle}>{editing ? 'Edit' : 'Write'}</Text>
        <Pressable onPress={save} disabled={!canSave}>
          <Text style={[styles.save, !canSave && { opacity: 0.35 }]}>Save</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View style={styles.portrait}>
          <CharacterPortrait mood={mood} pose={pose} height={150} />
        </View>

        <View style={styles.promptRow}>
          <Text style={styles.prompt}>{prompt}</Text>
          <Pressable
            onPress={() =>
              setPrompt(WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)])
            }
          >
            <Text style={[styles.refresh, { color: skin.accent }]}>Refresh</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Mood</Text>
        <View style={styles.row}>
          {MOODS.map((m) => (
            <Pressable
              key={m}
              onPress={() => {
                setMood(m);
                setPose(recommendedPose(m));
              }}
              style={[styles.chip, mood === m && styles.chipOn]}
            >
              <Text style={styles.chipText}>{MOOD_TITLE[m]}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Pose</Text>
        <View style={styles.row}>
          {POSES.map((p) => (
            <Pressable
              key={p}
              onPress={() => setPose(p)}
              style={[styles.chip, pose === p && styles.chipOn]}
            >
              <Text style={styles.chipText}>{POSE_TITLE[p]}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Tags (≤3)</Text>
        <View style={styles.row}>
          {TAGS.map((t) => (
            <Pressable
              key={t}
              onPress={() => toggleTag(t)}
              style={[styles.chip, tags.includes(t) && styles.chipOn]}
            >
              <Text style={styles.chipText}>{TAG_TITLE[t]}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={hexAlpha(COLORS.inkSoft, 0.6)}
          style={styles.titleInput}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write whatever you want…"
          placeholderTextColor={hexAlpha(COLORS.inkSoft, 0.6)}
          style={styles.bodyInput}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Photos</Text>
        <View style={styles.row}>
          <Pressable style={styles.mediaBtn} onPress={() => pickPhoto(false)}>
            <Text style={styles.mediaText}>Library</Text>
          </Pressable>
          <Pressable style={styles.mediaBtn} onPress={() => pickPhoto(true)}>
            <Text style={styles.mediaText}>Camera</Text>
          </Pressable>
          <Pressable style={styles.mediaBtn} onPress={toggleRecord}>
            <Text style={styles.mediaText}>
              {recorderState.isRecording ? 'Stop voice' : audioFileName ? 'Re-record' : 'Voice'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.photos}>
          {photos.map((name) => (
            <Image key={name} source={{ uri: photoUris[name] }} style={styles.photo} />
          ))}
        </View>

        <Text style={styles.label}>Doodle</Text>
        <SketchPad value={sketchData} onChange={setSketchData} />
      </ScrollView>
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
  cancel: { color: COLORS.inkSoft, fontWeight: '600' },
  topTitle: { fontFamily: 'Georgia', fontWeight: '600', fontSize: 17, color: COLORS.ink },
  save: { color: COLORS.ink, fontWeight: '700' },
  portrait: { alignItems: 'center', marginVertical: 8 },
  promptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prompt: { flex: 1, color: COLORS.inkSoft, fontStyle: 'italic' },
  refresh: { fontWeight: '600', marginLeft: 12 },
  label: { marginTop: 16, marginBottom: 8, fontWeight: '600', color: COLORS.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.chip,
    backgroundColor: hexAlpha(COLORS.ink, 0.05),
  },
  chipOn: { backgroundColor: hexAlpha(COLORS.ink, 0.16) },
  chipText: { fontSize: 12, color: COLORS.ink, fontWeight: '600' },
  titleInput: {
    marginTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: hexAlpha(COLORS.ink, 0.12),
    paddingVertical: 10,
    fontSize: 20,
    fontFamily: 'Georgia',
    color: COLORS.ink,
  },
  bodyInput: {
    marginTop: 12,
    minHeight: 140,
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.ink,
  },
  mediaBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
  },
  mediaText: { color: COLORS.ink, fontWeight: '600', fontSize: 13 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  photo: { width: 72, height: 72, borderRadius: 8 },
});
