import React from 'react';
import { Platform, SafeAreaView, StatusBar, StyleSheet, View, ViewStyle } from 'react-native';
import { AppTheme } from '../lib/theme';

export function Screen({
  theme,
  children,
  style,
}: {
  theme: AppTheme;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.bg }]}> 
      <SafeAreaView style={styles.safe}>
        <View style={[styles.inner, style]}>{children}</View>
      </SafeAreaView>
      <StatusBar barStyle={theme.scheme === 'dark' ? 'light-content' : 'dark-content'} />
      {Platform.OS === 'android' ? (
        <View style={{ height: 0 }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 16, paddingTop: 10 },
});
