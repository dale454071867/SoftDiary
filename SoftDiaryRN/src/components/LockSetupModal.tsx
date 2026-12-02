import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from './CharacterPortrait';
import { PaperBackground } from './PaperBackground';
import { useApp } from '../context/AppContext';
import { COLORS, RADII } from '../theme/skins';

type Props = { onClose: () => void };

/** Matches SoftDiary PINSetupView. */
export function LockSetupModal({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { setPIN, skin } = useApp();
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [tip, setTip] = useState('');

  const onChange = async (value: string) => {
    setPin(value);
    setTip('');
    if (value.length < 4) return;
    if (step === 0) {
      setFirst(value);
      setPin('');
      setStep(1);
      return;
    }
    if (value === first) {
      await setPIN(value);
      onClose();
      return;
    }
    setTip('Passcodes don’t match. Please try again.');
    setStep(0);
    setFirst('');
    setPin('');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <PaperBackground />
      <View style={styles.nav}>
        <Pressable onPress={onClose}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={styles.navTitle}>Passcode Lock</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.body}>
        <CharacterPortrait mood="calm" pose="idle" height={120} />
        <Text style={styles.title}>
          {step === 0 ? 'Set a 4-digit passcode' : 'Enter again to confirm'}
        </Text>
        <View style={styles.dots}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i < pin.length ? skin.accent : 'rgba(255,255,255,0.55)',
                },
              ]}
            />
          ))}
        </View>
        {!!tip && <Text style={styles.tip}>{tip}</Text>}
        <View style={{ flex: 1 }} />
        <View style={styles.pad}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) => (
            <Pressable
              key={`${key}-${idx}`}
              style={[styles.key, !key && { backgroundColor: 'transparent' }]}
              disabled={!key}
              onPress={() => {
                if (key === '⌫') onChange(pin.slice(0, -1));
                else if (key && pin.length < 4) onChange(pin + key);
              }}
            >
              {!!key && <Text style={styles.keyText}>{key}</Text>}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.paper },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancel: { color: COLORS.inkSoft, fontWeight: '600', width: 60 },
  navTitle: { fontWeight: '600', color: COLORS.ink },
  body: { flex: 1, alignItems: 'center', paddingTop: 20, gap: 20 },
  title: {
    fontSize: 22,
    fontWeight: '600',
    fontFamily: 'Georgia',
    color: COLORS.ink,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  dots: { flexDirection: 'row', gap: 14 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  tip: { color: '#FF8A80', fontSize: 12 },
  pad: {
    width: '100%',
    paddingHorizontal: 24,
    paddingBottom: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  key: {
    width: '31%',
    height: 56,
    marginBottom: 12,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  keyText: { fontSize: 24, fontWeight: '700', color: COLORS.ink },
});
