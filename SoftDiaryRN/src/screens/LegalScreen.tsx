import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { legalBody, legalTitle, LegalKind } from '../legal/legalDocuments';
import { COLORS } from '../theme/skins';

type Props = {
  kind: LegalKind;
  onClose: () => void;
};

export function LegalScreen({ kind, onClose }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{legalTitle(kind)}</Text>
        <Pressable onPress={onClose} hitSlop={8}>
          <Text style={styles.close}>Close</Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 28 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.text}>{legalBody(kind)}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.paper },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(42,41,38,0.12)',
  },
  title: { fontSize: 17, fontWeight: '600', color: COLORS.ink, fontFamily: 'Georgia' },
  close: { color: COLORS.inkSoft, fontWeight: '600' },
  body: { paddingHorizontal: 20, paddingTop: 18 },
  text: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.inkSoft,
  },
});
