import React, { useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Course, Mentorship } from '../lib/models';
import { COMPANY_DEFAULTS, courses as defaultCourses, mentorships as defaultMentorships } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { formatBRL } from '../lib/format';
import { SocialRow } from '../components/SocialRow';
import { getAdminConfig } from '../lib/adminConfig';
import { getJson } from '../lib/storage';

const COURSES_KEY = 'es_courses_v1';

export function HomeScreen({
  theme,
  navigation,
}: {
  theme: AppTheme;
  navigation: any;
}) {
  const [courses, setCourses] = useState<Course[]>(defaultCourses);
  const [config, setConfig] = useState({
    companyName: COMPANY_DEFAULTS.name,
    tagline: COMPANY_DEFAULTS.tagline,
    instagram: COMPANY_DEFAULTS.socials.instagram,
    youtube: COMPANY_DEFAULTS.socials.youtube,
    tiktok: COMPANY_DEFAULTS.socials.tiktok,
    whatsapp: COMPANY_DEFAULTS.socials.whatsapp,
    website: COMPANY_DEFAULTS.website,
  });

  useEffect(() => {
    (async () => {
      const cfg = await getAdminConfig();
      setConfig({
        companyName: cfg.companyName || COMPANY_DEFAULTS.name,
        tagline: cfg.tagline || COMPANY_DEFAULTS.tagline,
        instagram: cfg.instagram || COMPANY_DEFAULTS.socials.instagram,
        youtube: cfg.youtube || COMPANY_DEFAULTS.socials.youtube,
        tiktok: cfg.tiktok || COMPANY_DEFAULTS.socials.tiktok,
        whatsapp: cfg.whatsapp || COMPANY_DEFAULTS.socials.whatsapp,
        website: cfg.website || COMPANY_DEFAULTS.website,
      });
      const c = await getJson<Course[]>(COURSES_KEY, defaultCourses);
      setCourses(c);
    })();
  }, []);

  const stats = useMemo(() => ({
    courses: courses.length,
    mentorships: defaultMentorships.length,
    from: courses.length > 0 ? Math.min(...courses.map((c) => c.price)) : 0,
  }), [courses]);

  return (
    <Screen theme={theme}>
      <View style={styles.hero}>
        <View style={[styles.logo, { backgroundColor: theme.colors.primary }]}>
          <Ionicons name="sparkles" size={20} color={theme.colors.primaryText} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>{config.companyName}</Text>
          <Text style={[styles.tagline, { color: theme.colors.muted }]}>{config.tagline}</Text>
        </View>
      </View>

      <Card
        theme={theme}
        title="Comece por aqui"
        subtitle={`Acesso imediato a ${stats.courses} cursos e ${stats.mentorships} mentorias. Cursos a partir de ${formatBRL(stats.from)}.`}
        right={<Ionicons name="rocket" size={18} color={theme.colors.primary} />}
      >
        <View style={{ height: 12 }} />
        <PrimaryButton
          theme={theme}
          label="Ver cursos e mentorias"
          onPress={() => navigation.navigate('Loja')}
        />
        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Eventos presenciais"
          onPress={() => navigation.navigate('Eventos')}
          style={{ backgroundColor: theme.colors.warning }}
        />
        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Falar no WhatsApp"
          onPress={() => Linking.openURL(config.whatsapp)}
          style={{ backgroundColor: theme.colors.success }}
        />
      </Card>

      <Card
        theme={theme}
        title="Redes sociais"
        subtitle="Conteúdos semanais sobre hábitos, carreira e família"
        right={<Ionicons name="share-social" size={18} color={theme.colors.primary} />}
      >
        <View style={{ height: 12 }} />
        <SocialRow theme={theme} socials={config} />
      </Card>

      <Card
        theme={theme}
        title="Site integrado"
        subtitle="Abra nossa landing page (PWA) para conhecer mais e finalizar pelo navegador, se desejar."
        right={<Ionicons name="globe-outline" size={18} color={theme.colors.primary} />}
        onPress={() => Linking.openURL(config.website)}
      >
        <View style={{ height: 10 }} />
        <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 18 }}>
          {config.website}
        </Text>
      </Card>

      <View style={{ height: 8 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  logo: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', letterSpacing: 0.2 },
  tagline: { marginTop: 2, fontSize: 13, lineHeight: 18 },
});
