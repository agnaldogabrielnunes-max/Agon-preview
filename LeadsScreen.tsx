import React, { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Lead } from '../lib/models';
import { getJson, setJson } from '../lib/storage';

const LEADS_KEY = 'es_leads_v1';

export function LeadsScreen({ theme }: { theme: AppTheme }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');

  async function load() {
    setLoading(true);
    const data = await getJson<Lead[]>(LEADS_KEY, []);
    setLeads(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const count = useMemo(() => leads.length, [leads]);

  async function submit() {
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      Alert.alert('Dados incompletos', 'Informe nome e e-mail válidos.');
      return;
    }
    const lead: Lead = {
      id: `l-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      goal: goal.trim() || 'Quero evoluir no profissional e no familiar',
      createdAt: Date.now(),
    };
    const next = [lead, ...leads];
    setLeads(next);
    await setJson(LEADS_KEY, next);
    setName('');
    setEmail('');
    setPhone('');
    setGoal('');
    Alert.alert('Recebido', 'Cadastro enviado. Em breve entraremos em contato.');
  }

  return (
    <Screen theme={theme}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Card theme={theme} title="Pré-inscrição" subtitle="Receba um plano de orientação gratuito" right={<Ionicons name="mail" size={18} color={theme.colors.primary} />}>
          <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 18, marginTop: 10 }}>
            Deixe seus dados e objetivo. A equipe da Equalizando Sonhos envia uma orientação inicial (simulação) e recomenda o melhor caminho: curso ou mentoria.
          </Text>
          <View style={{ height: 12 }} />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nome"
            placeholderTextColor={theme.colors.muted}
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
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
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="WhatsApp (opcional)"
            placeholderTextColor={theme.colors.muted}
            keyboardType="phone-pad"
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          />
          <TextInput
            value={goal}
            onChangeText={setGoal}
            placeholder="Seu objetivo (ex: mais foco, rotina familiar, carreira)"
            placeholderTextColor={theme.colors.muted}
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            multiline
          />

          <PrimaryButton theme={theme} label="Enviar" onPress={submit} />
          <View style={{ height: 10 }} />
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Leads cadastrados nesta instalação: {loading ? '...' : String(count)}</Text>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontWeight: '700', marginBottom: 10 },
});
