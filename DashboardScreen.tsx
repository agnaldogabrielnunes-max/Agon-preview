import React, { useEffect, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LineChart } from 'react-native-chart-kit';
import { AppTheme } from '../lib/theme';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { Purchase } from '../lib/models';
import { getJson } from '../lib/storage';
import { formatBRL } from '../lib/format';

const PURCHASES_KEY = 'es_purchases_v1';

function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function DashboardScreen({ theme }: { theme: AppTheme }) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    (async () => {
      const data = await getJson<Purchase[]>(PURCHASES_KEY, []);
      setPurchases(data);
    })();
  }, []);

  const metrics = useMemo(() => {
    const last7Days = Array.from({ length: 7 }).map((_, idx) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - idx));
      day.setHours(0, 0, 0, 0);
      return day.getTime();
    });

    const byDay = last7Days.map((dayTs) => {
      const sum = purchases
        .filter((p) => startOfDay(p.createdAt) === dayTs && p.status !== 'Falhou')
        .reduce((acc, p) => acc + p.amount, 0);
      return sum;
    });

    const total = purchases.filter((p) => p.status !== 'Falhou').reduce((acc, p) => acc + p.amount, 0);
    const approved = purchases.filter((p) => p.status === 'Aprovado').length;
    const pending = purchases.filter((p) => p.status === 'Pendente').length;

    return { last7Days, byDay, total, approved, pending };
  }, [purchases]);

  const labels = metrics.last7Days.map((ts) => {
    const d = new Date(ts);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const width = Dimensions.get('window').width - 16 * 2 - 14 * 2;

  return (
    <Screen theme={theme}>
      <Card
        theme={theme}
        title="Dashboard"
        subtitle="Visão rápida do desempenho (local)"
        right={<Ionicons name="analytics" size={18} color={theme.colors.primary} />}
      >
        <View style={styles.kpis}>
          <View style={[styles.kpi, { borderColor: theme.colors.border }]}>
            <Text style={[styles.kpiLabel, { color: theme.colors.muted }]}>Total</Text>
            <Text style={[styles.kpiValue, { color: theme.colors.text }]}>{formatBRL(metrics.total)}</Text>
          </View>
          <View style={[styles.kpi, { borderColor: theme.colors.border }]}>
            <Text style={[styles.kpiLabel, { color: theme.colors.muted }]}>Aprovados</Text>
            <Text style={[styles.kpiValue, { color: theme.colors.text }]}>{metrics.approved}</Text>
          </View>
          <View style={[styles.kpi, { borderColor: theme.colors.border }]}>
            <Text style={[styles.kpiLabel, { color: theme.colors.muted }]}>Pendentes</Text>
            <Text style={[styles.kpiValue, { color: theme.colors.text }]}>{metrics.pending}</Text>
          </View>
        </View>

        <View style={{ height: 12 }} />
        <Text style={{ color: theme.colors.muted, fontWeight: '800', marginBottom: 8 }}>Receita — últimos 7 dias</Text>
        <LineChart
          data={{ labels, datasets: [{ data: metrics.byDay.length ? metrics.byDay : [0, 0, 0, 0, 0, 0, 0] }] }}
          width={Math.max(320, width)}
          height={190}
          chartConfig={{
            backgroundColor: theme.colors.card,
            backgroundGradientFrom: theme.colors.card,
            backgroundGradientTo: theme.colors.card,
            color: () => theme.colors.primary,
            labelColor: () => theme.colors.muted,
            decimalPlaces: 0,
            propsForDots: { r: '4' },
          }}
          bezier
          style={{ borderRadius: theme.radius.lg }}
        />
      </Card>

      <Card
        theme={theme}
        title="Dica"
        subtitle="Uma rotina que vende bem é uma rotina que cuida"
        right={<Ionicons name="bulb" size={18} color={theme.colors.primary} />}
      >
        <Text style={{ color: theme.colors.text, marginTop: 8, lineHeight: 20, fontWeight: '600' }}>
          Use o conteúdo do Social para nutrir relacionamento e convide para a Pré-inscrição. No checkout, ofereça Pix e cartão como padrão.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpis: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 10 },
  kpi: { flex: 1, minWidth: 110, borderWidth: 1, borderRadius: 16, padding: 12 },
  kpiLabel: { fontWeight: '900', fontSize: 12 },
  kpiValue: { marginTop: 6, fontWeight: '900', fontSize: 16 },
});
