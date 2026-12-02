import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { hexAlpha } from '../models/types';

const { height, width } = Dimensions.get('window');

/** Matches SoftDiary CartoonBackground + PaperGrain. */
export function PaperBackground() {
  const { skin } = useApp();
  const lines = useMemo(() => {
    const out: number[] = [];
    for (let y = 72; y < height; y += 28) out.push(y);
    return out;
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: skin.skyTop }]} />
      <LinearGradient
        colors={[skin.skyTop, hexAlpha(skin.skyBottom, 0.85)]}
        style={StyleSheet.absoluteFill}
      />
      {lines.map((y) => (
        <View
          key={y}
          style={{
            position: 'absolute',
            left: 28,
            width: Math.max(width - 48, 0),
            top: y,
            height: 1,
            backgroundColor: 'rgba(42,41,38,0.045)',
          }}
        />
      ))}
      <View
        style={{
          position: 'absolute',
          left: 22,
          top: 40,
          bottom: 40,
          width: 1.5,
          backgroundColor: hexAlpha(skin.accent, 0.18),
        }}
      />
    </View>
  );
}
