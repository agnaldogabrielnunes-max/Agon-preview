import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Event } from '../lib/models';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';
import { PrimaryButton } from '../components/PrimaryButton';
import { formatBRL } from '../lib/format';
import { getJson } from '../lib/storage';
import { initialEvents } from '../lib/mockData';

const EVENTS_KEY = 'es_events_v1';

function formatEventDate(dateStr: string): string {
  if (!dateStr) return 'Data a definir';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

function statusColor(status: Event['status'], theme: AppTheme): string {
  switch (status) {
    case 'Aberto': return theme.colors.success;
    case 'Em breve': return theme.colors.warning;
    case 'Encerrado': return theme.colors.danger;
  }
}

export function EventsScreen({ theme, navigation }: { theme: AppTheme; navigation: any }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    const data = await getJson<Event[]>(EVENTS_KEY, initialEvents);
    setEvents(data);
  }

  useEffect(() => { load(); }, []);

  return (
    <Screen theme={theme}>
      <FlatList
        data={events}
        keyExtractor={(it) => it.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().then(() => setRefreshing(false)); }} tintColor={theme.colors.primary} />
        }
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <Text style={[styles.h1, { color: theme.colors.text }]}>Eventos Presenciais</Text>
            <Text style={[styles.h2, { color: theme.colors.muted }]}>Encontros ao vivo para transformar sua rotina com mais conexão e presença.</Text>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={{ paddingTop: 26 }}>
            <Text style={{ color: theme.colors.muted, textAlign: 'center', fontWeight: '700' }}>Nenhum evento disponível no momento.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Card
            theme={theme}
            title={item.title}
            subtitle={item.subtitle}
            right={
              <View style={[styles.statusBadge, { backgroundColor: statusColor(item.status, theme) + '22', borderColor: statusColor(item.status, theme) }]}>
                <Text style={[styles.statusText, { color: statusColor(item.status, theme) }]}>{item.status}</Text>
              </View>
            }
          >
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={14} color={theme.colors.muted} />
              <Text style={[styles.infoText, { color: theme.colors.muted }]}>{formatEventDate(item.date)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color={theme.colors.muted} />
              <Text style={[styles.infoText, { color: theme.colors.muted }]}>{item.location} — {item.city}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="people-outline" size={14} color={theme.colors.muted} />
              <Text style={[styles.infoText, { color: theme.colors.muted }]}>Vagas: {item.capacity}</Text>
            </View>

            <View style={styles.tagsRow}>
              {item.tags.slice(0, 4).map((t) => <Tag key={t} theme={theme} label={t} />)}
            </View>

            <Text style={[styles.description, { color: theme.colors.text }]}>{item.description}</Text>

            <View style={{ height: 12 }} />
            {item.status !== 'Encerrado' && (
              <PrimaryButton
                theme={theme}
                label={item.freeEntry ? 'Garantir minha vaga (grátis)' : `Inscrever-se — ${formatBRL(item.price)}`}
                onPress={() => {}}
                style={item.freeEntry ? { backgroundColor: theme.colors.success } : undefined}
              />
            )}
            {item.status === 'Encerrado' && (
              <View style={[styles.encerrado, { borderColor: theme.colors.border }]}>
                <Ionicons name="close-circle-outline" size={16} color={theme.colors.muted} />
                <Text style={{ color: theme.colors.muted, fontWeight: '800', fontSize: 13 }}>Inscrições encerradas</Text>
              </View>
            )}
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
  statusBadge: { borderRadius: 999, borderWidth: 1, paddingVertical: 4, paddingHorizontal: 10 },
  statusText: { fontSize: 11, fontWeight: '900' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  infoText: { fontSize: 13, fontWeight: '700', flex: 1 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  description: { marginTop: 10, fontSize: 13, lineHeight: 18, fontWeight: '600' },
  encerrado: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1 },
});
