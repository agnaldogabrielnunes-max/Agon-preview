import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../lib/theme';

export function Tag({ theme, label }: { theme: AppTheme; label: string }) {
  return (
    <View style={[styles.tag, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
      <Text style={[styles.text, { color: theme.colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  text: { fontSize: 12, fontWeight: '700' },
});
