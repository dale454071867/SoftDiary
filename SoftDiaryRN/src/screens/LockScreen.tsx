import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CharacterPortrait } from '../components/CharacterPortrait';
import { useApp } from '../context/AppContext';
import { hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';

/** Matches SoftDiary LockScreenView + PinPad. */
export function LockScreen() {
  const insets = useSafeAreaInsets();
  const {
    tryUnlockPIN,
    tryUnlockBiometrics,
    biometricsEnabled,
    biometricsAvailable,
    biometryName,
    skin,
  } = useApp();
  const [pin, setPin] = useState('');
  const [errorTip, setErrorTip] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (biometricsEnabled) tryUnlockBiometrics();
  }, [biometricsEnabled, tryUnlockBiometrics]);

  const runShake = () => {
    Animated.sequence([
      Animated.timing(shake, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const handle = async (next: string) => {
    setPin(next);
    setErrorTip(false);
    if (next.length < 4) return;
    const ok = await tryUnlockPIN(next);
    if (ok) {
      setPin('');
      return;
    }
    setErrorTip(true);
    runShake();
    setTimeout(() => setPin(''), 350);
  };

  const press = (digit: string) => {
    if (pin.length >= 4) return;
    handle(pin + digit);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={[skin.skyTop, hexAlpha(skin.lavender, 0.5), skin.skyBottom]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={{ flex: 1 }} />
        <CharacterPortrait mood="curious" pose="shy" height={150} />
        <Text style={styles.title}>Journal locked</Text>
        <Text style={styles.sub}>Enter your 4-digit passcode</Text>

        <Animated.View style={[styles.dots, { transform: [{ translateX: shake }] }]}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i < pin.length ? skin.accent : 'rgba(255,255,255,0.55)',
                  borderColor: hexAlpha(skin.accent, 0.35),
                },
              ]}
            />
          ))}
        </Animated.View>

        {errorTip ? <Text style={styles.error}>Incorrect passcode</Text> : null}

        {biometricsEnabled && biometricsAvailable ? (
          <Pressable
            onPress={() => tryUnlockBiometrics()}
            style={({ pressed }) => [styles.bio, { backgroundColor: hexAlpha(skin.butter, 0.8) }, pressed && { opacity: 0.72 }]}
          >
            <Text style={styles.bioText}>Use {biometryName}</Text>
          </Pressable>
        ) : null}

        <View style={{ flex: 1 }} />

        <View style={styles.pad}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) => (
            <Pressable
              key={`${key}-${idx}`}
              style={styles.key}
              disabled={!key}
              onPress={() => {
                if (key === '⌫') {
                  setPin((p) => p.slice(0, -1));
                  setErrorTip(false);
                } else if (key) press(key);
              }}
            >
              <Text style={styles.keyText}>{key === '⌫' ? '⌫' : key}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, zIndex: 20 },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.ink,
  },
  sub: { fontSize: 16, color: COLORS.inkSoft, marginTop: -12 },
  dots: { flexDirection: 'row', gap: 14 },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  error: { fontSize: 12, color: '#FF8A80', marginTop: -12 },
  bio: {
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  bioText: { color: COLORS.ink, fontWeight: '600', fontSize: 17, fontFamily: 'Georgia' },
  pad: {
    width: 300,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  key: {
    width: 84,
    height: 58,
    margin: 6,
    borderRadius: RADII.card,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,252,247,0.55)',
  },
  keyText: { fontSize: 24, color: COLORS.ink, fontWeight: '500' },
});
