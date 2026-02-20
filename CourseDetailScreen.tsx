import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Course } from '../lib/models';
import { courses as defaultCourses } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Tag } from '../components/Tag';
import { formatBRL } from '../lib/format';
import { getJson } from '../lib/storage';

const COURSES_KEY = 'es_courses_v1';

export function CourseDetailScreen({
  theme,
  route,
  navigation,
}: {
  theme: AppTheme;
  route: any;
  navigation: any;
}) {
  const courseId = route.params?.id as string;
  const [courses, setCourses] = useState<Course[]>(defaultCourses);

  useEffect(() => {
    getJson<Course[]>(COURSES_KEY, defaultCourses).then(setCourses);
  }, []);

  const course = useMemo(() => courses.find((c) => c.id === courseId), [courseId, courses]);

  if (!course) {
    return (
      <Screen theme={theme}>
        <Text style={{ color: theme.colors.text, fontWeight: '900' }}>Curso não encontrado.</Text>
      </Screen>
    );
  }

  return (
    <Screen theme={theme}>
      <Card
        theme={theme}
        title={course.title}
        subtitle={course.subtitle}
        right={<Ionicons name="school" size={18} color={theme.colors.primary} />}
      >
        <View style={{ height: 10 }} />
        <View style={styles.metaRow}>
          <View style={[styles.badge, { borderColor: theme.colors.border }]}>
            <Text style={{ color: theme.colors.muted, fontWeight: '800', fontSize: 12 }}>{course.level}</Text>
          </View>
          <View style={[styles.badge, { borderColor: theme.colors.border }]}>
            <Text style={{ color: theme.colors.muted, fontWeight: '800', fontSize: 12 }}>{course.durationHours}h</Text>
          </View>
          <View style={{ flex: 1 }} />
          <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 18 }}>{formatBRL(course.price)}</Text>
        </View>

        <Text style={[styles.desc, { color: theme.colors.muted }]}>{course.description}</Text>

        <View style={styles.tagsRow}>
          {course.tags.map((t) => (
            <Tag key={t} theme={theme} label={t} />
          ))}
        </View>

        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Comprar agora"
          onPress={() => navigation.navigate('Checkout', { type: 'course', id: course.id })}
        />
        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Adicionar ao carrinho"
          onPress={() => {
            navigation.getParent()?.navigate('Carrinho', { add: { type: 'course', id: course.id } });
            Alert.alert('Adicionado', 'Curso adicionado ao carrinho.');
          }}
          style={{ backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border }}
        />
      </Card>

      <Card theme={theme} title="Conteúdo" subtitle="O que você vai aprender" right={<Ionicons name="list" size={18} color={theme.colors.primary} />}>
        <FlatList
          data={course.curriculum}
          keyExtractor={(it, idx) => `${idx}-${it}`}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
              <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
              <Text style={{ color: theme.colors.text, flex: 1, fontWeight: '700' }}>{item}</Text>
            </View>
          )}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { borderWidth: 1, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  desc: { marginTop: 10, fontSize: 13, lineHeight: 18 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
});
