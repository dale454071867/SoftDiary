import { DiaryEntry, DiaryTag, Mood, dayKey } from '../models/types';
import { wordCount } from './textHelpers';

export function countByMood(entries: DiaryEntry[]): Record<Mood, number> {
  const out: Record<Mood, number> = {
    sunny: 0,
    calm: 0,
    curious: 0,
    sleepy: 0,
    rainy: 0,
    stormy: 0,
  };
  for (const e of entries) out[e.mood] += 1;
  return out;
}

export function countByTag(entries: DiaryEntry[]): Partial<Record<DiaryTag, number>> {
  const out: Partial<Record<DiaryTag, number>> = {};
  for (const e of entries) {
    for (const tag of e.tags) {
      out[tag] = (out[tag] || 0) + 1;
    }
  }
  return out;
}

export function totalWords(entries: DiaryEntry[]): number {
  return entries.reduce((sum, e) => sum + wordCount(e.content), 0);
}

export function entriesThisMonth(entries: DiaryEntry[], now = new Date()): DiaryEntry[] {
  const y = now.getFullYear();
  const m = now.getMonth();
  return entries.filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === y && d.getMonth() === m;
  });
}

export function writingDays(entries: DiaryEntry[]): Set<string> {
  return new Set(entries.map((e) => dayKey(e.date)));
}

export function longestStreak(entries: DiaryEntry[]): number {
  const days = [...writingDays(entries)].sort();
  if (!days.length) return 0;
  let best = 1;
  let cur = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]);
    const next = new Date(days[i]);
    const diff = Math.round((next.getTime() - prev.getTime()) / 86400000);
    if (diff === 1) {
      cur += 1;
      best = Math.max(best, cur);
    } else {
      cur = 1;
    }
  }
  return best;
}

export function memoriesOnThisDay(entries: DiaryEntry[], today = new Date()): DiaryEntry[] {
  return entries
    .filter((e) => {
      const d = new Date(e.date);
      return (
        d.getMonth() === today.getMonth() &&
        d.getDate() === today.getDate() &&
        d.getFullYear() !== today.getFullYear()
      );
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
