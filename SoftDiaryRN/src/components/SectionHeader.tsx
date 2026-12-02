import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/skins';

type Props = {
  kicker?: string;
  title: string;
  subtitle?: string;
};

export function SectionHeader({ kicker, title, subtitle }: Props) {
  return (
    <View style={styles.wrap}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  kicker: { color: COLORS.inkSoft, fontSize: 12 },
  title: { fontSize: 28, fontFamily: 'Georgia', fontWeight: '600', color: COLORS.ink },
  sub: { color: COLORS.inkSoft, marginTop: 4 },
});
