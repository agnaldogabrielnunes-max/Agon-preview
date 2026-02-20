import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';

function SocialButton({
  theme,
  icon,
  label,
  url,
}: {
  theme: AppTheme;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  url: string;
}) {
  return (
    <Pressable
      onPress={() => Linking.openURL(url)}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={18} color={theme.colors.primary} />
      <Text style={[styles.label, { color: theme.colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function SocialRow({
  theme,
  socials,
}: {
  theme: AppTheme;
  socials: { instagram: string; youtube: string; tiktok: string; whatsapp: string };
}) {
  return (
    <View style={styles.row}>
      <SocialButton theme={theme} icon="logo-instagram" label="Instagram" url={socials.instagram} />
      <SocialButton theme={theme} icon="logo-youtube" label="YouTube" url={socials.youtube} />
      <SocialButton theme={theme} icon="logo-tiktok" label="TikTok" url={socials.tiktok} />
      <SocialButton theme={theme} icon="logo-whatsapp" label="WhatsApp" url={socials.whatsapp} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  label: { fontWeight: '800', fontSize: 13 },
});
