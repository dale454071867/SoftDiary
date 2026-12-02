import { AppSkinId } from '../models/types';

export interface AppSkin {
  id: AppSkinId;
  title: string;
  subtitle: string;
  skyTop: string;
  skyBottom: string;
  butter: string;
  mint: string;
  lavender: string;
  bubble: string;
  accent: string;
}

export const SKIN_MAP: Record<AppSkinId, AppSkin> = {
  sunny: {
    id: 'sunny',
    title: 'Plain paper',
    subtitle: 'Default',
    skyTop: '#F4EFE6',
    skyBottom: '#E8E2D6',
    butter: '#D9C7A3',
    mint: '#C9D4C5',
    lavender: '#D4CFC4',
    bubble: '#EDE6DA',
    accent: '#8B6914',
  },
  sakura: {
    id: 'sakura',
    title: 'Rose desk',
    subtitle: 'Dusty rose',
    skyTop: '#F3E8E6',
    skyBottom: '#E8D9D6',
    butter: '#D8B4AE',
    mint: '#E0C8C4',
    lavender: '#DCC6C2',
    bubble: '#EDE0DC',
    accent: '#9A5B56',
  },
  mintFresh: {
    id: 'mintFresh',
    title: 'Green margin',
    subtitle: 'Sage',
    skyTop: '#E9F0EA',
    skyBottom: '#D9E5DC',
    butter: '#A8C4B0',
    mint: '#B7CFBE',
    lavender: '#C5D4C9',
    bubble: '#E0EBE3',
    accent: '#3F6B52',
  },
  grape: {
    id: 'grape',
    title: 'Graphite',
    subtitle: 'Grey ink',
    skyTop: '#ECEBE8',
    skyBottom: '#DDDCD8',
    butter: '#B8B5AF',
    mint: '#C5C3BD',
    lavender: '#C9C7C2',
    bubble: '#E5E4E0',
    accent: '#4A4844',
  },
  ocean: {
    id: 'ocean',
    title: 'Library blue',
    subtitle: 'Slate',
    skyTop: '#E7ECEF',
    skyBottom: '#D5DEE4',
    butter: '#9BB0C0',
    mint: '#B4C5D0',
    lavender: '#C2CED6',
    bubble: '#DEE6EB',
    accent: '#3D5A6C',
  },
  cocoa: {
    id: 'cocoa',
    title: 'Kraft',
    subtitle: 'Brown paper',
    skyTop: '#EFE6DA',
    skyBottom: '#E0D2C0',
    butter: '#C4A484',
    mint: '#D0BBA3',
    lavender: '#D6C4B0',
    bubble: '#E9DFD1',
    accent: '#7A5230',
  },
};

export const COLORS = {
  ink: '#2A2926',
  inkSoft: '#6A6560',
  card: 'rgba(255,252,247,0.94)',
  cardSolid: '#FFFCF7',
  rule: 'rgba(42,41,38,0.08)',
  paper: '#F4EFE6',
};

export const RADII = {
  card: 14,
  chip: 8,
  tab: 16,
};
