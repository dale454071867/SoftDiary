import { Mood } from './types';

export interface WritingPrompt {
  id: string;
  text: string;
  moods: Mood[];
  category: 'daily' | 'people' | 'feelings' | 'memory';
}

export const EXTRA_PROMPTS: WritingPrompt[] = [
  {
    id: 'p1',
    text: 'What would you tell yesterday-you?',
    moods: ['calm', 'curious'],
    category: 'memory',
  },
  {
    id: 'p2',
    text: 'Name one small win from today.',
    moods: ['sunny', 'calm'],
    category: 'daily',
  },
  {
    id: 'p3',
    text: 'Who did you think about, and why?',
    moods: ['curious', 'rainy'],
    category: 'people',
  },
  {
    id: 'p4',
    text: 'What are you avoiding saying out loud?',
    moods: ['stormy', 'rainy'],
    category: 'feelings',
  },
  {
    id: 'p5',
    text: 'Describe a place that felt safe this week.',
    moods: ['calm', 'sleepy'],
    category: 'memory',
  },
  {
    id: 'p6',
    text: 'What did your body need today?',
    moods: ['sleepy', 'calm'],
    category: 'feelings',
  },
  {
    id: 'p7',
    text: 'One thing you overheard or noticed.',
    moods: ['curious', 'sunny'],
    category: 'daily',
  },
  {
    id: 'p8',
    text: 'If this mood had a weather report, what is it?',
    moods: ['rainy', 'stormy', 'sunny'],
    category: 'feelings',
  },
];

export function promptsForMood(mood: Mood): WritingPrompt[] {
  return EXTRA_PROMPTS.filter((p) => p.moods.includes(mood));
}

export function dailyPrompt(seed = new Date()): WritingPrompt {
  const day = Math.floor(seed.getTime() / 86400000);
  return EXTRA_PROMPTS[day % EXTRA_PROMPTS.length];
}

export function shufflePrompt(excludeId?: string): WritingPrompt {
  const pool = EXTRA_PROMPTS.filter((p) => p.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] || EXTRA_PROMPTS[0];
}
