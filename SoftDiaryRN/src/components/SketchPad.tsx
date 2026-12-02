import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, RADII } from '../theme/skins';
import { hexAlpha } from '../models/types';

const PALETTE = ['#2A2926', '#8B6914', '#9A5B56', '#3F6B52', '#3D5A6C', '#A05A52', '#FFFCF7'];

type Props = {
  value?: string | null;
  onChange: (data: string | null) => void;
  height?: number;
};

export function SketchPad({ value, onChange, height = 220 }: Props) {
  const [paths, setPaths] = useState<{ d: string; color: string; width: number }[]>(() => {
    if (!value) return [];
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  });
  const [color, setColor] = useState(PALETTE[0]);
  const [width, setWidth] = useState(8);
  const current = useRef('');

  const persist = (next: typeof paths) => {
    setPaths(next);
    onChange(next.length ? JSON.stringify(next) : null);
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const { locationX, locationY } = e.nativeEvent;
          current.current = `M${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
        },
        onPanResponderMove: (e) => {
          const { locationX, locationY } = e.nativeEvent;
          current.current += ` L${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          setPaths((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last && last.d.startsWith(current.current.slice(0, 8)) === false) {
              // keep live stroke as last item while drawing
            }
            if (copy.length && copy[copy.length - 1].color === color && copy[copy.length - 1].d.startsWith('M') && !copy[copy.length - 1].d.includes('DONE')) {
              copy[copy.length - 1] = { d: current.current, color, width };
            } else {
              copy.push({ d: current.current, color, width });
            }
            return copy;
          });
        },
        onPanResponderRelease: () => {
          setPaths((prev) => {
            onChange(prev.length ? JSON.stringify(prev) : null);
            return prev;
          });
          current.current = '';
        },
      }),
    [color, width, onChange]
  );

  return (
    <View>
      <View style={[styles.canvas, { height }]} {...pan.panHandlers}>
        <Svg style={StyleSheet.absoluteFill}>
          {paths.map((p, i) => (
            <Path
              key={i}
              d={p.d}
              stroke={p.color}
              strokeWidth={p.width}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      </View>
      <View style={styles.tools}>
        {PALETTE.map((c) => (
          <Pressable
            key={c}
            onPress={() => setColor(c)}
            style={[
              styles.swatch,
              { backgroundColor: c, borderColor: color === c ? COLORS.ink : hexAlpha(COLORS.ink, 0.15) },
            ]}
          />
        ))}
        {[4, 8, 14].map((w) => (
          <Pressable key={w} onPress={() => setWidth(w)} style={[styles.widthChip, width === w && styles.widthOn]}>
            <Text style={styles.widthText}>{w}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => persist([])} style={styles.clear}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    borderRadius: RADII.card,
    backgroundColor: COLORS.cardSolid,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    overflow: 'hidden',
  },
  tools: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 10 },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  widthChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: hexAlpha(COLORS.ink, 0.06),
  },
  widthOn: { backgroundColor: hexAlpha(COLORS.ink, 0.16) },
  widthText: { fontSize: 12, color: COLORS.ink },
  clear: { marginLeft: 'auto' },
  clearText: { color: COLORS.inkSoft, fontWeight: '600' },
});
