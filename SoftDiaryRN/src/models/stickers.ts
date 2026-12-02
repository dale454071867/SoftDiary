import { Mood } from './types';

export type StickerId =
  | 'star'
  | 'heart'
  | 'leaf'
  | 'cloud'
  | 'moon'
  | 'sun'
  | 'tea'
  | 'book'
  | 'cat'
  | 'rain';

export interface StickerDef {
  id: StickerId;
  label: string;
  glyph: string;
  moods: Mood[];
}

export const STICKERS: StickerDef[] = [
  { id: 'star', label: 'Star', glyph: '★', moods: ['sunny', 'curious'] },
  { id: 'heart', label: 'Heart', glyph: '♥', moods: ['sunny', 'calm'] },
  { id: 'leaf', label: 'Leaf', glyph: '❀', moods: ['calm', 'sleepy'] },
  { id: 'cloud', label: 'Cloud', glyph: '☁', moods: ['rainy', 'sleepy'] },
  { id: 'moon', label: 'Moon', glyph: '☾', moods: ['sleepy', 'curious'] },
  { id: 'sun', label: 'Sun', glyph: '☀', moods: ['sunny'] },
  { id: 'tea', label: 'Tea', glyph: '☕', moods: ['calm', 'sleepy'] },
  { id: 'book', label: 'Book', glyph: '✎', moods: ['curious', 'calm'] },
  { id: 'cat', label: 'Cat', glyph: '࿔', moods: ['curious', 'sunny'] },
  { id: 'rain', label: 'Rain', glyph: '☂', moods: ['rainy', 'stormy'] },
];

export function stickersForMood(mood: Mood): StickerDef[] {
  return STICKERS.filter((s) => s.moods.includes(mood));
}

export function stickerById(id: StickerId): StickerDef | undefined {
  return STICKERS.find((s) => s.id === id);
}
