import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Post } from '../lib/models';
import { formatDateBR } from '../lib/format';
import { getJson, setJson } from '../lib/storage';
import { initialPosts } from '../lib/mockData';

const FEED_KEY = 'es_feed_v1';

function categoryIcon(cat: Post['category']): keyof typeof Ionicons.glyphMap {
  switch (cat) {
    case 'Família':
      return 'home-outline';
    case 'Carreira':
      return 'briefcase-outline';
    case 'Rotina':
      return 'time-outline';
    default:
      return 'heart-outline';
  }
}

export function SocialFeedScreen({ theme }: { theme: AppTheme }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const stored = await getJson<Post[]>(FEED_KEY, []);
    if (stored.length === 0) {
      await setJson(FEED_KEY, initialPosts);
      setPosts(initialPosts);
    } else {
      setPosts(stored);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const sorted = useMemo(() => [...posts].sort((a, b) => b.createdAt - a.createdAt), [posts]);

  async function toggleLike(id: string) {
    const next = posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p));
    setPosts(next);
    await setJson(FEED_KEY, next);
  }

  async function toggleSave(id: string) {
    const next = posts.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p));
    setPosts(next);
    await setJson(FEED_KEY, next);
  }

  if (!loading && sorted.length === 0) {
    return (
      <Screen theme={theme}>
        <EmptyState theme={theme} title="Sem posts" message="Seu feed vai aparecer aqui." icon="newspaper-outline" />
      </Screen>
    );
  }

  return (
    <Screen theme={theme}>
      <FlatList
        data={sorted}
        keyExtractor={(it) => it.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setTimeout(() => {
                setRefreshing(false);
                load();
              }, 500);
            }}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <Text style={[styles.h1, { color: theme.colors.text }]}>Social</Text>
            <Text style={[styles.h2, { color: theme.colors.muted }]}>Conteúdo rápido para equilibrar sonhos, família e carreira.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Card
            theme={theme}
            title={item.authorName}
            subtitle={`${item.authorRole} • ${formatDateBR(item.createdAt)} • ${item.category}`}
            right={<Ionicons name={categoryIcon(item.category)} size={18} color={theme.colors.primary} />}
          >
            <Text style={[styles.body, { color: theme.colors.text }]}>{item.content}</Text>
            <View style={styles.actions}>
              <Pressable onPress={() => toggleLike(item.id)} style={({ pressed }) => [styles.actBtn, { opacity: pressed ? 0.85 : 1 }]}> 
                <Ionicons name="heart" size={18} color={theme.colors.danger} />
                <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>{item.likes}</Text>
              </Pressable>
              <View style={styles.actBtn}>
                <Ionicons name="chatbubble-ellipses" size={18} color={theme.colors.muted} />
                <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>{item.comments}</Text>
              </View>
              <Pressable onPress={() => toggleSave(item.id)} style={({ pressed }) => [styles.actBtn, { opacity: pressed ? 0.85 : 1 }]}> 
                <Ionicons name={item.saved ? 'bookmark' : 'bookmark-outline'} size={18} color={theme.colors.primary} />
                <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>{item.saved ? 'Salvo' : 'Salvar'}</Text>
              </Pressable>
            </View>
          </Card>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 10 },
  h1: { fontSize: 22, fontWeight: '900' },
  h2: { marginTop: 4, fontSize: 13, lineHeight: 18 },
  body: { marginTop: 12, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 14, marginTop: 14, alignItems: 'center', flexWrap: 'wrap' },
  actBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
