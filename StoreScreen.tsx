import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Course } from '../lib/models';
import { courses as defaultCourses, mentorships } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';
import { formatBRL } from '../lib/format';
import { getJson } from '../lib/storage';

const COURSES_KEY = 'es_courses_v1';

type StoreItem =
  | { type: 'course'; id: string; title: string; subtitle: string; price: number; tags: string[] }
  | { type: 'mentorship'; id: string; title: string; subtitle: string; price: number; tags: string[] };

export function StoreScreen({ theme, navigation }: { theme: AppTheme; navigation: any }) {
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [courses, setCourses] = useState<Course[]>(defaultCourses);

  async function load() {
    const c = await getJson<Course[]>(COURSES_KEY, defaultCourses);
    setCourses(c);
  }

  useEffect(() => { load(); }, []);

  const data = useMemo<StoreItem[]>(() => {
    const courseItems: StoreItem[] = courses.map((c) => ({
      type: 'course',
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      price: c.price,
      tags: c.tags,
    }));
    const mentorshipItems: StoreItem[] = mentorships.map((m) => ({
      type: 'mentorship',
      id: m.id,
      title: m.title,
      subtitle: `${m.cadence} • ${m.sessions} sessões`,
      price: m.price,
      tags: m.focus,
    }));

    const all = [...courseItems, ...mentorshipItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((it) =>
      it.title.toLowerCase().includes(q) ||
      it.subtitle.toLowerCase().includes(q) ||
      it.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, courses]);

  function openItem(it: StoreItem) {
    if (it.type === 'course') navigation.navigate('DetalheCurso', { id: it.id });
    else navigation.navigate('DetalheMentoria', { id: it.id });
  }

  return (
    <Screen theme={theme}>
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1 },
        ]}
      >
        <Ionicons name="search" size={18} color={theme.colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar cursos, mentorias, tags..."
          placeholderTextColor={theme.colors.muted}
          style={[styles.search, { color: theme.colors.text }]}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={data}
        keyExtractor={(it) => `${it.type}-${it.id}`}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load().then(() => setRefreshing(false));
            }}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={() => (
          <View style={{ paddingTop: 26 }}>
            <Text style={{ color: theme.colors.muted, textAlign: 'center' }}>Nada encontrado.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Card
            theme={theme}
            title={item.title}
            subtitle={item.subtitle}
            right={
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: theme.colors.text, fontWeight: '900' }}>{formatBRL(item.price)}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 12, marginTop: 2 }}>
                  {item.type === 'course' ? 'Curso' : 'Mentoria'}
                </Text>
              </View>
            }
            onPress={() => openItem(item)}
          >
            <View style={styles.tagsRow}>
              {item.tags.slice(0, 4).map((t) => (
                <Tag key={t} theme={theme} label={t} />
              ))}
            </View>
          </Card>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 12,
  },
  search: { flex: 1, fontSize: 14, fontWeight: '700' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
});
