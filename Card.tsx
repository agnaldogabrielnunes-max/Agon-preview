import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppTheme } from '../lib/theme';

export function Card({
  theme,
  title,
  subtitle,
  right,
  onPress,
  children,
  style,
}: {
  theme: AppTheme;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  children?: React.ReactNode;
  style?: ViewStyle;
}) {
  const Comp: any = onPress ? Pressable : View;
  return (
    <Comp
      onPress={onPress}
      style={({ pressed }: any) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      {(title || subtitle || right) && (
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            {!!title && <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>}
            {!!subtitle && (
              <Text style={[styles.subtitle, { color: theme.colors.muted }]} numberOfLines={2}>
                {subtitle}
              </Text>
            )}
          </View>
          {right ? <View style={{ marginLeft: 12 }}>{right}</View> : null}
        </View>
      )}
      {children}
    </Comp>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '800', letterSpacing: 0.2 },
  subtitle: { marginTop: 4, fontSize: 13, lineHeight: 18 },
});
