import React, { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { mentorships } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Tag } from '../components/Tag';
import { formatBRL } from '../lib/format';

export function MentorshipDetailScreen({ theme, route, navigation }: { theme: AppTheme; route: any; navigation: any }) {
  const id = route.params?.id as string;
  const m = useMemo(() => mentorships.find((x) => x.id === id), [id]);

  if (!m) {
    return (
      <Screen theme={theme}>
        <Text style={{ color: theme.colors.text, fontWeight: '900' }}>Mentoria não encontrada.</Text>
      </Screen>
    );
  }

  return (
    <Screen theme={theme}>
      <Card theme={theme} title={m.title} subtitle={`${m.cadence} • ${m.sessions} sessões`} right={<Ionicons name="people" size={18} color={theme.colors.primary} />}>
        <View style={{ height: 10 }} />
        <View style={styles.metaRow}>
          <View style={{ flex: 1 }} />
          <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 18 }}>{formatBRL(m.price)}</Text>
        </View>

        <Text style={[styles.desc, { color: theme.colors.muted }]}>{m.description}</Text>

        <View style={styles.tagsRow}>
          {m.focus.map((t) => (
            <Tag key={t} theme={theme} label={t} />
          ))}
        </View>

        <View style={{ height: 10 }} />
        <PrimaryButton theme={theme} label="Comprar mentoria" onPress={() => navigation.navigate('Checkout', { type: 'mentorship', id: m.id })} />
        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Adicionar ao carrinho"
          onPress={() => {
            navigation.getParent()?.navigate('Carrinho', { add: { type: 'mentorship', id: m.id } });
            Alert.alert('Adicionado', 'Mentoria adicionada ao carrinho.');
          }}
          style={{ backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border }}
        />
      </Card>

      <Card theme={theme} title="Como funciona" subtitle="Fluxo simples e humano" right={<Ionicons name="chatbubbles" size={18} color={theme.colors.primary} />}>
        <View style={styles.bullets}>
          {[
            'Diagnóstico inicial (formulário + conversa)',
            'Plano prático com metas realistas',
            'Sessões online com acompanhamento',
            'Tarefas leves entre encontros',
          ].map((t) => (
            <View key={t} style={styles.itemRow}>
              <Ionicons name="checkmark" size={18} color={theme.colors.success} />
              <Text style={{ color: theme.colors.text, flex: 1, fontWeight: '700' }}>{t}</Text>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  desc: { marginTop: 10, fontSize: 13, lineHeight: 18 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  bullets: { marginTop: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
});
