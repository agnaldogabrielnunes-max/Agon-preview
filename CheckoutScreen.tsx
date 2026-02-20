import React, { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { courses, mentorships } from '../lib/mockData';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { formatBRL } from '../lib/format';
import { setJson } from '../lib/storage';
import { Purchase } from '../lib/models';

const PURCHASES_KEY = 'es_purchases_v1';

type Method = 'Pix' | 'Cartão' | 'Boleto';

function MethodChip({ theme, label, active, onPress }: { theme: AppTheme; label: Method; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? theme.colors.primary : theme.colors.card,
          borderColor: active ? theme.colors.primary : theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <Text style={{ color: active ? theme.colors.primaryText : theme.colors.text, fontWeight: '900' }}>{label}</Text>
    </Pressable>
  );
}

export function CheckoutScreen({ theme, route, navigation }: { theme: AppTheme; route: any; navigation: any }) {
  const type = route.params?.type as 'course' | 'mentorship';
  const id = route.params?.id as string;

  const item = useMemo(() => {
    if (type === 'course') return courses.find((c) => c.id === id);
    return mentorships.find((m) => m.id === id);
  }, [type, id]);

  const [method, setMethod] = useState<Method>('Pix');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!item) {
    return (
      <Screen theme={theme}>
        <Text style={{ color: theme.colors.text, fontWeight: '900' }}>Item não encontrado.</Text>
      </Screen>
    );
  }

  const amount = 'price' in item ? item.price : 0;

  async function confirm() {
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      Alert.alert('Dados incompletos', 'Informe nome e e-mail válidos.');
      return;
    }

    const p: Purchase = {
      id: `p-${Date.now()}`,
      type,
      itemId: id,
      itemTitle: 'title' in item ? item.title : 'Item',
      amount,
      createdAt: Date.now(),
      status: method === 'Boleto' ? 'Pendente' : 'Aprovado',
      method,
      customerName: name.trim(),
      customerEmail: email.trim(),
    };

    const raw = await (await import('../lib/storage')).getJson<Purchase[]>(PURCHASES_KEY, []);
    const next = [p, ...raw];
    await setJson(PURCHASES_KEY, next);

    Alert.alert('Pedido criado', method === 'Pix' ? 'Pagamento via Pix confirmado (simulação).' : method === 'Cartão' ? 'Cartão aprovado (simulação).' : 'Boleto gerado (simulação).');
    navigation.navigate('Perfil');
  }

  return (
    <Screen theme={theme}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Card
          theme={theme}
          title="Checkout"
          subtitle={type === 'course' ? 'Compra de curso' : 'Compra de mentoria'}
          right={<Ionicons name="card" size={18} color={theme.colors.primary} />}
        >
          <View style={styles.rowBetween}>
            <Text style={{ color: theme.colors.muted, fontWeight: '800' }}>{'title' in item ? item.title : ''}</Text>
            <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 16 }}>{formatBRL(amount)}</Text>
          </View>

          <View style={{ height: 12 }} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Forma de pagamento</Text>
          <View style={styles.methodRow}>
            <MethodChip theme={theme} label="Pix" active={method === 'Pix'} onPress={() => setMethod('Pix')} />
            <MethodChip theme={theme} label="Cartão" active={method === 'Cartão'} onPress={() => setMethod('Cartão')} />
            <MethodChip theme={theme} label="Boleto" active={method === 'Boleto'} onPress={() => setMethod('Boleto')} />
          </View>

          <View style={{ height: 12 }} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Seus dados</Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nome completo"
            placeholderTextColor={theme.colors.muted}
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            returnKeyType="next"
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="E-mail"
            placeholderTextColor={theme.colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            returnKeyType="done"
          />

          <View style={{ height: 10 }} />
          <PrimaryButton theme={theme} label="Confirmar compra" onPress={confirm} />

          <View style={{ height: 8 }} />
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 16 }}>
            Observação: este checkout é uma simulação para demonstração. Para integrar gateways reais (Mercado Pago / Stripe), basta conectar a uma API.
          </Text>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '900', marginBottom: 8 },
  methodRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  chip: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontWeight: '700', marginBottom: 10 },
});
