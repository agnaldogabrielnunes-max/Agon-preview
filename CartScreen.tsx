import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { courses, mentorships } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyState } from '../components/EmptyState';
import { formatBRL } from '../lib/format';
import { getJson, setJson } from '../lib/storage';

const CART_KEY = 'es_cart_v1';

type CartItem = { type: 'course' | 'mentorship'; id: string; qty: number };

type Enriched = {
  key: string;
  type: 'course' | 'mentorship';
  id: string;
  qty: number;
  title: string;
  price: number;
  subtitle: string;
};

export function CartScreen({ theme, navigation, route }: { theme: AppTheme; navigation: any; route: any }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const c = await getJson<CartItem[]>(CART_KEY, []);
    setCart(c);
    setLoading(false);
  }

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  useEffect(() => {
    const add = route.params?.add as CartItem | undefined;
    if (!add) return;
    (async () => {
      const current = await getJson<CartItem[]>(CART_KEY, []);
      const idx = current.findIndex((x) => x.type === add.type && x.id === add.id);
      let next = current;
      if (idx >= 0) {
        next = current.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
      } else {
        next = [{ ...add, qty: 1 }, ...current];
      }
      await setJson(CART_KEY, next);
      navigation.setParams({ add: undefined });
      setCart(next);
    })();
  }, [route.params?.add]);

  const enriched = useMemo<Enriched[]>(() => {
    return cart
      .map((it) => {
        const data = it.type === 'course' ? courses.find((c) => c.id === it.id) : mentorships.find((m) => m.id === it.id);
        if (!data) return null;
        const title = (data as any).title as string;
        const price = (data as any).price as number;
        const subtitle = it.type === 'course' ? (data as any).subtitle : `${(data as any).cadence} • ${(data as any).sessions} sessões`;
        return { key: `${it.type}-${it.id}`, ...it, title, price, subtitle };
      })
      .filter(Boolean) as Enriched[];
  }, [cart]);

  const total = enriched.reduce((acc, x) => acc + x.price * x.qty, 0);

  async function remove(key: string) {
    const next = cart.filter((x) => `${x.type}-${x.id}` !== key);
    await setJson(CART_KEY, next);
    setCart(next);
  }

  async function clear() {
    await setJson(CART_KEY, []);
    setCart([]);
  }

  if (!loading && enriched.length === 0) {
    return (
      <Screen theme={theme}>
        <EmptyState theme={theme} title="Seu carrinho está vazio" message="Adicione cursos e mentorias para finalizar." icon="cart-outline" />
        <PrimaryButton theme={theme} label="Explorar loja" onPress={() => navigation.navigate('Loja')} />
      </Screen>
    );
  }

  return (
    <Screen theme={theme}>
      <Card
        theme={theme}
        title="Resumo"
        subtitle={`${enriched.length} item(s) no carrinho`}
        right={<Ionicons name="receipt" size={18} color={theme.colors.primary} />}
      >
        <View style={styles.rowBetween}>
          <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>Total</Text>
          <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 18 }}>{formatBRL(total)}</Text>
        </View>
        <View style={{ height: 12 }} />
        <PrimaryButton
          theme={theme}
          label="Finalizar (Pix)"
          onPress={() => {
            const first = enriched[0];
            if (!first) return;
            navigation.navigate('Checkout', { type: first.type, id: first.id });
            Alert.alert('Checkout', 'Para demonstração, o checkout abre com o 1º item do carrinho.');
          }}
        />
        <View style={{ height: 10 }} />
        <PrimaryButton
          theme={theme}
          label="Limpar carrinho"
          onPress={clear}
          style={{ backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border }}
        />
      </Card>

      <FlatList
        data={enriched}
        keyExtractor={(it) => it.key}
        renderItem={({ item }) => (
          <Card
            theme={theme}
            title={item.title}
            subtitle={item.subtitle}
            right={<Text style={{ color: theme.colors.text, fontWeight: '900' }}>{formatBRL(item.price)}</Text>}
          >
            <View style={styles.itemBottom}>
              <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>Qtd: {item.qty}</Text>
              <Pressable
                onPress={() => remove(item.key)}
                style={({ pressed }) => [styles.removeBtn, { opacity: pressed ? 0.85 : 1, borderColor: theme.colors.border }]}
              >
                <Ionicons name="trash" size={16} color={theme.colors.danger} />
                <Text style={{ color: theme.colors.danger, fontWeight: '900' }}>Remover</Text>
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
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
});
