import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { LockSetupModal } from '../components/LockSetupModal';
import { SettingsRow } from '../components/SettingsRow';
import { TAB_CONTENT_PAD } from '../components/TabBar';
import { useApp } from '../context/AppContext';
import { AppSkinId, SKINS, hexAlpha } from '../models/types';
import { COLORS, RADII, SKIN_MAP } from '../theme/skins';

export type SettingsTool = 'search' | 'reminders' | 'memories' | 'export' | 'prompts';

type Props = {
  onLegal: (kind: 'terms' | 'privacy') => void;
  onOpenTool: (tool: SettingsTool) => void;
};

export function SettingsScreen({ onLegal, onOpenTool }: Props) {
  const insets = useSafeAreaInsets();
  const {
    skin,
    setSkin,
    isLockEnabled,
    hasPIN,
    biometricsEnabled,
    biometricsAvailable,
    biometryName,
    setBiometrics,
    clearLock,
  } = useApp();
  const [showPin, setShowPin] = useState(false);

  const disableLock = () => {
    Alert.alert('Turn off passcode?', 'Turn off and clear passcode', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Turn off', style: 'destructive', onPress: () => clearLock() },
    ]);
  };

  const version =
    Constants.expoConfig?.version || Constants.nativeAppVersion || '1.0.3';

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 22,
        paddingBottom: TAB_CONTENT_PAD,
      }}
    >
      <Text style={styles.kicker}>Settings</Text>
      <Text style={styles.title}>More</Text>
      <Text style={styles.sub}>Colors, tools, lock, export</Text>

      <View style={styles.brandRow}>
        <Image source={require('../../assets/brand-logo.png')} style={styles.logo} />
        <View>
          <Text style={styles.brandName}>SoftDiary</Text>
          <Text style={styles.version}>Version {version}</Text>
        </View>
      </View>

      <Text style={styles.section}>Colors</Text>
      <View style={styles.skinGrid}>
        {SKINS.map((id: AppSkinId) => {
          const s = SKIN_MAP[id];
          const on = skin.id === id;
          return (
            <Pressable
              key={id}
              onPress={() => setSkin(id)}
              style={[styles.skinCard, on && { borderColor: s.accent, borderWidth: 2 }]}
            >
              <View style={styles.swatches}>
                {[s.skyTop, s.butter, s.accent, s.skyBottom].map((c, i) => (
                  <View key={i} style={[styles.swatch, { backgroundColor: c }]} />
                ))}
              </View>
              <Text style={styles.skinTitle}>{s.title}</Text>
              <Text style={styles.skinSub}>{s.subtitle}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.section}>Tools</Text>
      <View style={styles.card}>
        <SettingsRow
          title="Search pages"
          subtitle="Find by title, note, or mood"
          onPress={() => onOpenTool('search')}
        />
        <SettingsRow
          title="On this day"
          subtitle="Pages from past years"
          onPress={() => onOpenTool('memories')}
        />
        <SettingsRow
          title="Writing prompts"
          subtitle="Ideas and sticker favorites"
          onPress={() => onOpenTool('prompts')}
        />
        <SettingsRow
          title="Reminders"
          subtitle="Soft daily nudge schedule"
          onPress={() => onOpenTool('reminders')}
        />
        <SettingsRow
          title="Export"
          subtitle="Share as text or markdown"
          onPress={() => onOpenTool('export')}
          last
        />
      </View>

      <Text style={styles.section}>Passcode Lock</Text>
      <View style={styles.card}>
        <SettingsRow
          title="Enable passcode"
          subtitle="Require a passcode after leaving the app"
          value={isLockEnabled && hasPIN ? 'On' : 'Off'}
          onPress={() => (hasPIN ? disableLock() : setShowPin(true))}
          last={!hasPIN}
        />
        {hasPIN && (
          <SettingsRow
            title="Change passcode"
            subtitle="Set a new 4-digit passcode"
            onPress={() => setShowPin(true)}
            last={!biometricsAvailable}
          />
        )}
        {hasPIN && biometricsAvailable && (
          <SettingsRow
            title={`Unlock with ${biometryName}`}
            subtitle="Open your journal more easily"
            value={biometricsEnabled ? 'On' : 'Off'}
            onPress={() => setBiometrics(!biometricsEnabled)}
            last
          />
        )}
      </View>

      <Text style={styles.section}>About</Text>
      <View style={styles.card}>
        <SettingsRow title="Terms of Use" onPress={() => onLegal('terms')} />
        <SettingsRow title="Privacy Policy" onPress={() => onLegal('privacy')} last />
      </View>

      <Modal visible={showPin} animationType="slide" presentationStyle="pageSheet">
        <LockSetupModal onClose={() => setShowPin(false)} />
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kicker: { color: COLORS.inkSoft, fontSize: 12 },
  title: { fontSize: 28, fontFamily: 'Georgia', fontWeight: '600', color: COLORS.ink },
  sub: { color: COLORS.inkSoft, marginTop: 4, marginBottom: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  logo: { width: 52, height: 52, borderRadius: 10 },
  brandName: { fontSize: 18, fontWeight: '600', color: COLORS.ink, fontFamily: 'Georgia' },
  version: { color: COLORS.inkSoft, fontSize: 12 },
  section: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  skinGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  skinCard: {
    width: '47%',
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    backgroundColor: COLORS.card,
    padding: 10,
  },
  swatches: { flexDirection: 'row', height: 18, borderRadius: 6, overflow: 'hidden' },
  swatch: { flex: 1 },
  skinTitle: { marginTop: 8, fontWeight: '600', color: COLORS.ink },
  skinSub: { fontSize: 11, color: COLORS.inkSoft },
  card: {
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    overflow: 'hidden',
  },
});
