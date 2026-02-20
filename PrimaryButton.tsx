import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppTheme } from '../lib/theme';

export function PrimaryButton({
  theme,
  label,
  onPress,
  disabled,
  style,
}: {
  theme: AppTheme;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: disabled ? theme.colors.border : theme.colors.primary,
          opacity: pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.primaryText }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '800', fontSize: 15 },
});
