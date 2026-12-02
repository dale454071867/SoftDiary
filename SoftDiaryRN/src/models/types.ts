export type Mood = 'sunny' | 'calm' | 'curious' | 'sleepy' | 'rainy' | 'stormy';
export type CharacterPose = 'idle' | 'wave' | 'cheer' | 'shy' | 'sit' | 'sleep';
export type DiaryTag =
  | 'life'
  | 'study'
  | 'work'
  | 'love'
  | 'travel'
  | 'dream'
  | 'food'
  | 'random';
export type AppSkinId =
  | 'sunny'
  | 'sakura'
  | 'mintFresh'
  | 'grape'
  | 'ocean'
  | 'cocoa';
export type AppTab = 'home' | 'calendar' | 'stats' | 'gallery' | 'settings';

export interface DiaryEntry {
  id: string;
  date: string;
  mood: Mood;
  title: string;
  content: string;
  createdAt: string;
  isFavorite: boolean;
  tags: DiaryTag[];
  pose: CharacterPose;
  prompt: string;
  sketchData?: string | null;
  photoFileNames: string[];
  audioFileName?: string | null;
}

export const MOODS: Mood[] = ['sunny', 'calm', 'curious', 'sleepy', 'rainy', 'stormy'];
export const POSES: CharacterPose[] = ['idle', 'wave', 'cheer', 'shy', 'sit', 'sleep'];
export const TAGS: DiaryTag[] = [
  'life',
  'study',
  'work',
  'love',
  'travel',
  'dream',
  'food',
  'random',
];
export const SKINS: AppSkinId[] = [
  'sunny',
  'sakura',
  'mintFresh',
  'grape',
  'ocean',
  'cocoa',
];

export const MOOD_TITLE: Record<Mood, string> = {
  sunny: 'Good',
  calm: 'Okay',
  curious: 'Hmm',
  sleepy: 'Tired',
  rainy: 'Low',
  stormy: 'Mad',
};

export const POSE_TITLE: Record<CharacterPose, string> = {
  idle: 'Standing',
  wave: 'Hi',
  cheer: 'Yay',
  shy: 'Hide',
  sit: 'Sit',
  sleep: 'Zzz',
};

export const POSE_SUBTITLE: Record<CharacterPose, string> = {
  idle: 'Just standing',
  wave: 'Quick hello',
  cheer: 'A bit loud',
  shy: 'Half behind hands',
  sit: 'On the floor',
  sleep: 'Eyes closed',
};

export const TAG_TITLE: Record<DiaryTag, string> = {
  life: 'Daily',
  study: 'School',
  work: 'Work',
  love: 'People',
  travel: 'Outside',
  dream: 'Ideas',
  food: 'Food',
  random: 'Misc',
};

export const WRITING_PROMPTS = [
  'What did you eat?',
  'Who got on your nerves?',
  'Anything worth keeping?',
  'Where did you go?',
  'What are you putting off?',
  'One thing that went okay.',
];

export function moodAccent(mood: Mood): string {
  switch (mood) {
    case 'sunny':
      return '#B8860B';
    case 'calm':
      return '#5B7C8A';
    case 'curious':
      return '#6E5A7A';
    case 'sleepy':
      return '#5F7A6A';
    case 'rainy':
      return '#6A7A8C';
    case 'stormy':
      return '#A05A52';
  }
}

export function moodColors(mood: Mood) {
  const accent = moodAccent(mood);
  const hair: Record<Mood, string> = {
    sunny: '#8A6230',
    calm: '#4F5F6A',
    curious: '#56485E',
    sleepy: '#4A5E52',
    rainy: '#4E5A66',
    stormy: '#6E4540',
  };
  const outfit: Record<Mood, string> = {
    sunny: '#D2B97A',
    calm: '#8FA8B4',
    curious: '#9A8AA8',
    sleepy: '#8EAEA0',
    rainy: '#8FA0B0',
    stormy: '#C09088',
  };
  return {
    accent,
    softFill: hexAlpha(accent, 0.14),
    cheek: mood === 'stormy' ? '#D4A8A4' : '#D8B0A4',
    hair: hair[mood],
    outfit: outfit[mood],
    skin: '#E8CDB8',
  };
}

export function recommendedPose(mood: Mood): CharacterPose {
  switch (mood) {
    case 'sunny':
      return 'cheer';
    case 'calm':
      return 'idle';
    case 'curious':
      return 'wave';
    case 'sleepy':
      return 'sleep';
    case 'rainy':
      return 'sit';
    case 'stormy':
      return 'shy';
  }
}

export function displayTitle(entry: DiaryEntry): string {
  const trimmed = entry.title.trim();
  if (trimmed) return trimmed;
  const preview = entry.content.trim();
  if (!preview) {
    if (entry.photoFileNames.length) return 'A little photo';
    if (entry.audioFileName) return 'A voice note';
    if (entry.sketchData) return 'A doodle';
    return 'Untitled';
  }
  return preview.slice(0, 18);
}

export function previewText(entry: DiaryEntry): string {
  const trimmed = entry.content.trim();
  if (!trimmed) {
    if (entry.photoFileNames.length) return 'This entry has photos.';
    if (entry.audioFileName) return 'This entry has a voice note.';
    if (entry.sketchData) return 'This entry has a doodle.';
    return 'Nothing written yet.';
  }
  return trimmed;
}

export function dayKey(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function newId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createEntry(
  partial: Partial<DiaryEntry> & Pick<DiaryEntry, 'mood' | 'pose'>
): DiaryEntry {
  const now = new Date().toISOString();
  return {
    id: newId(),
    date: now,
    title: '',
    content: '',
    createdAt: now,
    isFavorite: false,
    tags: [],
    prompt: '',
    sketchData: null,
    photoFileNames: [],
    audioFileName: null,
    ...partial,
  };
}
