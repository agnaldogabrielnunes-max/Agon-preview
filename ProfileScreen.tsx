import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { COMPANY } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyState } from '../components/EmptyState';
import { Purchase } from '../lib/models';
import { formatBRL, formatDateBR } from '../lib/format';
import { getJson, setJson } from '../lib/storage';

const PURCHASES_KEY = 'es_purchases_v1';

export function ProfileScreen({ theme, navigation }: { theme: AppTheme; navigation: any }) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getJson<Purchase[]>(PURCHASES_KEY, []);
    setPurchases(data);
    setLoading(false);
  }

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const total = useMemo(() => purchases.reduce((acc, p) => acc + p.amount, 0), [purchases]);

  async function resetDemo() {
    Alert.alert('Resetar', 'Deseja limpar compras e voltar ao estado inicial?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          await setJson(PURCHASES_KEY, []);
          setPurchases([]);
        },
      },
    ]);
  }

  return (
    <Screen theme={theme}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
        >
          <Ionicons name="person" size={18} color={theme.colors.primaryText} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Área do aluno</Text>
          <Text style={[styles.h2, { color: theme.colors.muted }]}>Acompanhe suas compras e fale com a equipe.</Text>
        </View>
      </View>

      <Card
        theme={theme}
        title="Contato"
        subtitle="Atendimento humano e acolhedor"
        right={<Ionicons name="chatbox" size={18} color={theme.colors.primary} />}
      >
        <View style={styles.contactRow}>
          <PrimaryButton theme={theme} label="WhatsApp" onPress={() => Linking.openURL(COMPANY.socials.whatsapp)} style={{ backgroundColor: theme.colors.success }} />
          <PrimaryButton theme={theme} label="Abrir site" onPress={() => Linking.openURL(COMPANY.website)} />
        </View>
        <View style={{ height: 10 }} />
        <Pressable
          onPress={resetDemo}
          style={({ pressed }) => [styles.reset, { borderColor: theme.colors.border, opacity: pressed ? 0.9 : 1 }]}
        >
          <Ionicons name="refresh" size={16} color={theme.colors.muted} />
          <Text style={{ color: theme.colors.muted, fontWeight: '900' }}>Resetar demo</Text>
        </Pressable>
      </Card>

      <Card
        theme={theme}
        title="Compras"
        subtitle={purchases.length ? `${purchases.length} pedido(s) • Total ${formatBRL(total)}` : 'Nenhuma compra ainda'}
        right={<Ionicons name="bag" size={18} color={theme.colors.primary} />}
      >
        {(!loading && purchases.length === 0) ? (
          <EmptyState
            theme={theme}
            title="Sem compras"
            message="Faça uma compra na aba Loja para ver seu histórico aqui."
            icon="bag-handle-outline"
          />
        ) : (
          <View>
            {purchases.slice(0, 6).map((p) => (
              <View key={p.id} style={[styles.purchaseRow, { borderColor: theme.colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.colors.text, fontWeight: '900' }}>{p.itemTitle}</Text>
                  <Text style={{ color: theme.colors.muted, marginTop: 2, fontWeight: '700', fontSize: 12 }}>
                    {formatDateBR(p.createdAt)} • {p.method} • {p.status}
                  </Text>
                </View>
                <Text style={{ color: theme.colors.text, fontWeight: '900' }}>{formatBRL(p.amount)}</Text>
              </View>
            ))}
            {purchases.length > 6 ? (
              <Text style={{ color: theme.colors.muted, marginTop: 10, fontWeight: '700' }}>
                Mostrando 6 de {purchases.length}.
              </Text>
            ) : null}
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '900' },
  h2: { marginTop: 2, fontSize: 13, lineHeight: 18 },
  contactRow: { flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap' },
  reset: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1 },
  purchaseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderTopWidth: 1, marginTop: 6 },
});
