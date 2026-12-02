import AsyncStorage from '@react-native-async-storage/async-storage';
import { Keys } from './storageKeys';

export interface AppPreferences {
  showDailyPrompt: boolean;
  compactCards: boolean;
  lastPromptId: string | null;
  favoriteStickerIds: string[];
}

export const DEFAULT_PREFS: AppPreferences = {
  showDailyPrompt: true,
  compactCards: false,
  lastPromptId: null,
  favoriteStickerIds: ['star', 'heart'],
};

export async function loadPreferences(): Promise<AppPreferences> {
  try {
    const raw = await AsyncStorage.getItem(Keys.appPrefs);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<AppPreferences>) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export async function savePreferences(prefs: AppPreferences): Promise<void> {
  await AsyncStorage.setItem(Keys.appPrefs, JSON.stringify(prefs));
}
