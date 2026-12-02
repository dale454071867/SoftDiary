import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { hexAlpha } from '../models/types';
import { COLORS, RADII } from '../theme/skins';

type Props = {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
};

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search pages…',
  autoFocus,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="search" size={18} color={COLORS.inkSoft} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={hexAlpha(COLORS.ink, 0.35)}
        style={styles.input}
        autoFocus={autoFocus}
        autoCorrect={false}
        clearButtonMode="never"
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChange('')} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={COLORS.inkSoft} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: hexAlpha(COLORS.ink, 0.1),
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: COLORS.ink,
    fontSize: 16,
    padding: 0,
  },
});
