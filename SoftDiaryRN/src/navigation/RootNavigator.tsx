import React, { useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { PaperBackground } from '../components/PaperBackground';
import { TabBar } from '../components/TabBar';
import { useApp } from '../context/AppContext';
import {
  AppTab,
  CharacterPose,
  DiaryEntry,
  Mood,
} from '../models/types';
import { COLORS } from '../theme/skins';
import { CalendarScreen } from '../screens/CalendarScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { ExportScreen } from '../screens/ExportScreen';
import { GalleryScreen } from '../screens/GalleryScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LegalScreen } from '../screens/LegalScreen';
import { LockScreen } from '../screens/LockScreen';
import { MemoriesScreen } from '../screens/MemoriesScreen';
import { PromptsScreen } from '../screens/PromptsScreen';
import { RemindersScreen } from '../screens/RemindersScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { WriteScreen } from '../screens/WriteScreen';

type ExtraSheet =
  | 'search'
  | 'reminders'
  | 'memories'
  | 'export'
  | 'prompts'
  | null;

export function RootNavigator() {
  const { ready, isLockEnabled, hasPIN, isUnlocked } = useApp();
  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState<AppTab>('home');
  const [showWriter, setShowWriter] = useState(false);
  const [pendingMood, setPendingMood] = useState<Mood | null>(null);
  const [pendingPose, setPendingPose] = useState<CharacterPose | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [detail, setDetail] = useState<DiaryEntry | null>(null);
  const [legal, setLegal] = useState<'terms' | 'privacy' | null>(null);
  const [extra, setExtra] = useState<ExtraSheet>(null);

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={COLORS.ink} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <PaperBackground />

      <View
        style={[styles.main, { opacity: showSplash ? 0 : 1 }]}
        pointerEvents={showSplash || (isLockEnabled && hasPIN && !isUnlocked) ? 'none' : 'auto'}
      >
        {tab === 'home' && (
          <HomeScreen
            onWrite={() => setShowWriter(true)}
            onOpen={setDetail}
            onSearch={() => setExtra('search')}
            onMemories={() => setExtra('memories')}
            onPrompts={() => setExtra('prompts')}
          />
        )}
        {tab === 'calendar' && <CalendarScreen onOpen={setDetail} />}
        {tab === 'stats' && <StatsScreen />}
        {tab === 'gallery' && (
          <GalleryScreen
            onWriteWith={(mood, pose) => {
              setPendingMood(mood);
              setPendingPose(pose);
              setShowWriter(true);
            }}
          />
        )}
        {tab === 'settings' && (
          <SettingsScreen
            onLegal={setLegal}
            onOpenTool={setExtra}
          />
        )}
        <TabBar selection={tab} onSelect={setTab} />
      </View>

      {showSplash && (
        <View style={styles.overlay}>
          <SplashScreen
            onOpen={() => setShowSplash(false)}
            onLegal={setLegal}
          />
        </View>
      )}

      {!showSplash && isLockEnabled && hasPIN && !isUnlocked && (
        <View style={styles.overlay}>
          <LockScreen />
        </View>
      )}

      <Modal visible={showWriter} animationType="slide">
        <WriteScreen
          initialMood={pendingMood}
          initialPose={pendingPose}
          initialPrompt={pendingPrompt}
          onClose={() => {
            setShowWriter(false);
            setPendingMood(null);
            setPendingPose(null);
            setPendingPrompt(null);
          }}
        />
      </Modal>

      <Modal visible={!!detail} animationType="slide">
        {detail ? (
          <DetailScreen entryID={detail.id} onClose={() => setDetail(null)} />
        ) : null}
      </Modal>

      <Modal visible={!!legal} animationType="slide">
        {legal ? <LegalScreen kind={legal} onClose={() => setLegal(null)} /> : null}
      </Modal>

      <Modal visible={extra === 'search'} animationType="slide">
        <SearchScreen
          onOpen={(entry) => {
            setExtra(null);
            setDetail(entry);
          }}
          onClose={() => setExtra(null)}
        />
      </Modal>

      <Modal visible={extra === 'reminders'} animationType="slide">
        <RemindersScreen onClose={() => setExtra(null)} />
      </Modal>

      <Modal visible={extra === 'memories'} animationType="slide">
        <MemoriesScreen
          onOpen={(entry) => {
            setExtra(null);
            setDetail(entry);
          }}
          onClose={() => setExtra(null)}
        />
      </Modal>

      <Modal visible={extra === 'export'} animationType="slide">
        <ExportScreen onClose={() => setExtra(null)} />
      </Modal>

      <Modal visible={extra === 'prompts'} animationType="slide">
        <PromptsScreen
          onClose={() => setExtra(null)}
          onWriteWithPrompt={(text) => {
            setPendingPrompt(text);
            setExtra(null);
            setShowWriter(true);
          }}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.paper,
  },
  root: { flex: 1, backgroundColor: COLORS.paper },
  main: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10 },
});
