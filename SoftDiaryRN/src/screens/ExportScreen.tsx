import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionHeader } from '../components/SectionHeader';
import { useApp } from '../context/AppContext';
import { hexAlpha } from '../models/types';
import {
  ExportFormat,
  exportSummary,
  shareExport,
} from '../services/exportStore';
import { COLORS, RADII } from '../theme/skins';

type Props = { onClose: () => void };

export function ExportScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { entries, skin } = useApp();
  const [format, setFormat] = useState<ExportFormat>('txt');
  const [note, setNote] = useState('');

  const run = async () => {
    const result = await shareExport(entries, format);
    setNote(result.note);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.paper }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 22,
        paddingBottom: insets.bottom + 28,
      }}
    >
      <SectionHeader
        kicker="Backup"
        title="Export"
        subtitle={exportSummary(entries)}
      />

      <Text style={styles.section}>Format</Text>
      <View style={styles.row}>
        {(['txt', 'markdown'] as ExportFormat[]).map((f) => {
          const on = format === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFormat(f)}
              style={[
                styles.chip,
                {
                  backgroundColor: on ? hexAlpha(skin.butter, 0.85) : COLORS.card,
                  borderColor: on ? hexAlpha(skin.accent, 0.4) : hexAlpha(COLORS.ink, 0.1),
                },
              ]}
            >
              <Text style={styles.chipText}>{f === 'txt' ? 'Plain text' : 'Markdown'}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={run}
        style={[styles.primary, { backgroundColor: hexAlpha(skin.butter, 0.9) }]}
      >
        <Text style={styles.primaryText}>Share export file</Text>
      </Pressable>
      {!!note && <Text style={styles.note}>{note}</Text>}

      <Pressable onPress={onClose} style={styles.done}>
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink,
    fontFamily: 'Georgia',
  },
  row: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  chip: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipText: { color: COLORS.ink, fontWeight: '600' },
  primary: {
    borderRadius: RADII.card,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: { color: COLORS.ink, fontWeight: '700' },
  note: { marginTop: 12, color: COLORS.inkSoft, fontSize: 12 },
  done: { marginTop: 24, alignSelf: 'center', padding: 10 },
  doneText: { color: COLORS.inkSoft, fontWeight: '600' },
});
