import * as FileSystem from 'expo-file-system/legacy';
import {
  CharacterPose,
  DiaryEntry,
  DiaryTag,
  Mood,
  createEntry,
  dayKey,
} from '../models/types';
import { deleteMedia, deleteMediaMany } from './mediaStore';
import { Keys } from './storageKeys';

const fileUri = () => `${FileSystem.documentDirectory}${Keys.entriesFile}`;

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function seedDemo(): DiaryEntry[] {
  const today = new Date();
  const shift = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString();
  };
  return [
    createEntry({
      date: shift(-1),
      mood: 'curious',
      title: '',
      content:
        'left my charger at the office again. third time this month. I’m an idiot.',
      tags: ['work'],
      pose: 'shy',
    }),
    createEntry({
      date: shift(-3),
      mood: 'sunny',
      title: 'market',
      content: 'tomatoes were weirdly cheap. bought too many. made eggs.',
      isFavorite: true,
      tags: ['food', 'life'],
      pose: 'idle',
    }),
    createEntry({
      date: shift(-6),
      mood: 'rainy',
      title: '???',
      content:
        'didn’t really do anything. scrolling. then felt bad about scrolling. classic.',
      tags: ['random'],
      pose: 'sit',
    }),
  ];
}

export async function loadEntries(): Promise<DiaryEntry[]> {
  try {
    const info = await FileSystem.getInfoAsync(fileUri());
    if (!info.exists) {
      const seeded = seedDemo();
      await saveEntries(seeded);
      return seeded;
    }
    const raw = await FileSystem.readAsStringAsync(fileUri());
    const parsed = JSON.parse(raw) as DiaryEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = seedDemo();
      await saveEntries(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = seedDemo();
    await saveEntries(seeded);
    return seeded;
  }
}

export async function saveEntries(entries: DiaryEntry[]) {
  await FileSystem.writeAsStringAsync(fileUri(), JSON.stringify(entries));
}

export function sortEntries(entries: DiaryEntry[]) {
  return [...entries].sort((a, b) => {
    const da = new Date(a.date).getTime();
    const db = new Date(b.date).getTime();
    if (da !== db) return db - da;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function currentStreak(entries: DiaryEntry[]) {
  const days = new Set(entries.map((e) => startOfDay(new Date(e.date))));
  let streak = 0;
  let cursor = startOfDay(new Date());
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 24 * 60 * 60 * 1000;
  }
  return streak;
}

export function entriesOnDay(entries: DiaryEntry[], day: Date) {
  const key = dayKey(day);
  return sortEntries(entries).filter((e) => dayKey(e.date) === key);
}

export function moodCounts(entries: DiaryEntry[]) {
  const moods: Mood[] = ['sunny', 'calm', 'curious', 'sleepy', 'rainy', 'stormy'];
  return moods.map((mood) => ({
    mood,
    count: entries.filter((e) => e.mood === mood).length,
  }));
}

export function filterEntries(
  entries: DiaryEntry[],
  opts: { query: string; mood?: Mood | null; tag?: DiaryTag | null; favoritesOnly: boolean }
) {
  const q = opts.query.trim().toLowerCase();
  return sortEntries(entries).filter((entry) => {
    if (opts.favoritesOnly && !entry.isFavorite) return false;
    if (opts.mood && entry.mood !== opts.mood) return false;
    if (opts.tag && !entry.tags.includes(opts.tag)) return false;
    if (!q) return true;
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.content.toLowerCase().includes(q) ||
      entry.prompt.toLowerCase().includes(q)
    );
  });
}

export async function removeEntry(entries: DiaryEntry[], entry: DiaryEntry) {
  await deleteMediaMany(entry.photoFileNames);
  await deleteMedia(entry.audioFileName);
  return entries.filter((e) => e.id !== entry.id);
}
