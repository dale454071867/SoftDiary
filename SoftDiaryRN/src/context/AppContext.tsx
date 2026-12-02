import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import {
  AppSkinId,
  DiaryEntry,
  DiaryTag,
  Mood,
} from '../models/types';
import {
  currentStreak,
  filterEntries,
  loadEntries,
  removeEntry,
  saveEntries,
  sortEntries,
} from '../services/diaryStore';
import {
  biometryLabel,
  canUseBiometrics,
  clearPIN,
  loadLockState,
  setBiometricsEnabled as persistBiometrics,
  setPIN as persistPIN,
  unlockWithBiometrics,
  verifyPIN,
} from '../services/lockStore';
import { Keys } from '../services/storageKeys';
import { AppSkin, SKIN_MAP } from '../theme/skins';

type AppContextValue = {
  ready: boolean;
  entries: DiaryEntry[];
  sortedEntries: DiaryEntry[];
  streak: number;
  skin: AppSkin;
  setSkin: (id: AppSkinId) => void;
  isLockEnabled: boolean;
  biometricsEnabled: boolean;
  hasPIN: boolean;
  isUnlocked: boolean;
  biometryName: string;
  biometricsAvailable: boolean;
  addEntry: (entry: DiaryEntry) => Promise<void>;
  updateEntry: (entry: DiaryEntry) => Promise<void>;
  toggleFavorite: (entry: DiaryEntry) => Promise<void>;
  deleteEntry: (entry: DiaryEntry) => Promise<void>;
  filtered: (opts: {
    query: string;
    mood?: Mood | null;
    tag?: DiaryTag | null;
    favoritesOnly: boolean;
  }) => DiaryEntry[];
  setPIN: (pin: string) => Promise<void>;
  clearLock: () => Promise<void>;
  setBiometrics: (enabled: boolean) => Promise<void>;
  tryUnlockPIN: (pin: string) => Promise<boolean>;
  tryUnlockBiometrics: () => Promise<boolean>;
  lockIfNeeded: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [skinId, setSkinId] = useState<AppSkinId>('sunny');
  const [isLockEnabled, setIsLockEnabled] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [hasPIN, setHasPIN] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [pinHash, setPinHash] = useState<string | null>(null);
  const [biometryName, setBiometryName] = useState('Biometrics');
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);

  useEffect(() => {
    (async () => {
      const [loaded, lock, skinRaw, canBio, label] = await Promise.all([
        loadEntries(),
        loadLockState(),
        AsyncStorage.getItem(Keys.appSkin),
        canUseBiometrics(),
        biometryLabel(),
      ]);
      setEntries(loaded);
      setIsLockEnabled(lock.isLockEnabled);
      setBiometricsEnabled(lock.biometricsEnabled);
      setHasPIN(lock.hasPIN);
      setIsUnlocked(lock.isUnlocked);
      setPinHash(lock.pinHash);
      if (skinRaw && skinRaw in SKIN_MAP) setSkinId(skinRaw as AppSkinId);
      setBiometricsAvailable(canBio);
      setBiometryName(label);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' && isLockEnabled && hasPIN) {
        setIsUnlocked(false);
      }
    });
    return () => sub.remove();
  }, [isLockEnabled, hasPIN]);

  const persist = useCallback(async (next: DiaryEntry[]) => {
    setEntries(next);
    await saveEntries(next);
  }, []);

  const value = useMemo<AppContextValue>(() => {
    const skin = SKIN_MAP[skinId];
    return {
      ready,
      entries,
      sortedEntries: sortEntries(entries),
      streak: currentStreak(entries),
      skin,
      setSkin: (id) => {
        setSkinId(id);
        AsyncStorage.setItem(Keys.appSkin, id);
      },
      isLockEnabled,
      biometricsEnabled,
      hasPIN,
      isUnlocked,
      biometryName,
      biometricsAvailable,
      addEntry: async (entry) => {
        await persist([entry, ...entries]);
      },
      updateEntry: async (entry) => {
        await persist(entries.map((e) => (e.id === entry.id ? entry : e)));
      },
      toggleFavorite: async (entry) => {
        await persist(
          entries.map((e) =>
            e.id === entry.id ? { ...e, isFavorite: !e.isFavorite } : e
          )
        );
      },
      deleteEntry: async (entry) => {
        const next = await removeEntry(entries, entry);
        await persist(next);
      },
      filtered: (opts) => filterEntries(entries, opts),
      setPIN: async (pin) => {
        const hash = await persistPIN(pin);
        setPinHash(hash);
        setHasPIN(true);
        setIsLockEnabled(true);
        setIsUnlocked(true);
      },
      clearLock: async () => {
        await clearPIN();
        setPinHash(null);
        setHasPIN(false);
        setIsLockEnabled(false);
        setBiometricsEnabled(false);
        setIsUnlocked(true);
      },
      setBiometrics: async (enabled) => {
        await persistBiometrics(enabled);
        setBiometricsEnabled(enabled);
      },
      tryUnlockPIN: async (pin) => {
        const ok = await verifyPIN(pin, pinHash);
        if (ok) setIsUnlocked(true);
        return ok;
      },
      tryUnlockBiometrics: async () => {
        if (!biometricsEnabled) return false;
        const ok = await unlockWithBiometrics();
        if (ok) setIsUnlocked(true);
        return ok;
      },
      lockIfNeeded: () => {
        if (isLockEnabled && hasPIN) setIsUnlocked(false);
      },
    };
  }, [
    ready,
    entries,
    skinId,
    isLockEnabled,
    biometricsEnabled,
    hasPIN,
    isUnlocked,
    biometryName,
    biometricsAvailable,
    pinHash,
    persist,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside provider');
  return ctx;
}
