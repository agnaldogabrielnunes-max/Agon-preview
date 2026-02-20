import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppTheme } from '../lib/theme';
import { Course, Event } from '../lib/models';
import { AdminConfig } from '../lib/models';
import { getAdminConfig, saveAdminConfig, ADMIN_PIN } from '../lib/adminConfig';
import { getJson, setJson } from '../lib/storage';
import { courses as defaultCourses, initialEvents } from '../lib/mockData';
import { formatBRL } from '../lib/format';

const COURSES_KEY = 'es_courses_v1';
const EVENTS_KEY = 'es_events_v1';

// ─── Pequenos helpers de UI ────────────────────────────────────────────
function SectionHeader({ theme, title, icon }: { theme: AppTheme; title: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={[styles.sectionHeader, { borderBottomColor: theme.colors.border }]}>
      <Ionicons name={icon} size={18} color={theme.colors.primary} />
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
    </View>
  );
}

function FieldLabel({ theme, label }: { theme: AppTheme; label: string }) {
  return <Text style={[styles.fieldLabel, { color: theme.colors.muted }]}>{label}</Text>;
}

function Field({
  theme,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  autoCapitalize,
}: {
  theme: AppTheme;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.muted}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize ?? 'sentences'}
      multiline={multiline}
      style={[
        styles.input,
        {
          color: theme.colors.text,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.bg,
          minHeight: multiline ? 72 : undefined,
          textAlignVertical: multiline ? 'top' : undefined,
        },
      ]}
    />
  );
}

function PillButton({
  theme,
  label,
  onPress,
  variant = 'primary',
  icon,
}: {
  theme: AppTheme;
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const bg =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'danger'
      ? theme.colors.danger
      : theme.colors.card;
  const color = variant === 'ghost' ? theme.colors.text : '#fff';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pillBtn,
        { backgroundColor: bg, borderColor: theme.colors.border, opacity: pressed ? 0.88 : 1 },
      ]}
    >
      {icon && <Ionicons name={icon} size={15} color={color} />}
      <Text style={[styles.pillBtnText, { color }]}>{label}</Text>
    </Pressable>
  );
}

// ─── Formulário de Curso ────────────────────────────────────────────────
const emptyCourse = (): Partial<Course> => ({
  id: `c-${Date.now()}`,
  title: '',
  subtitle: '',
  price: 0,
  tags: [],
  durationHours: 0,
  level: 'Iniciante',
  cover: 'default',
  description: '',
  curriculum: [],
});

function CourseForm({
  theme,
  initial,
  onSave,
  onCancel,
}: {
  theme: AppTheme;
  initial?: Course;
  onSave: (c: Course) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [price, setPrice] = useState(String(initial?.price ?? ''));
  const [hours, setHours] = useState(String(initial?.durationHours ?? ''));
  const [level, setLevel] = useState<Course['level']>(initial?.level ?? 'Iniciante');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [tagsRaw, setTagsRaw] = useState((initial?.tags ?? []).join(', '));
  const [curriculumRaw, setCurriculumRaw] = useState((initial?.curriculum ?? []).join('\n'));

  function save() {
    if (!title.trim()) { Alert.alert('Campo obrigatório', 'Informe o título do curso.'); return; }
    const course: Course = {
      id: initial?.id ?? `c-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim(),
      price: parseFloat(price) || 0,
      durationHours: parseInt(hours) || 0,
      level,
      cover: initial?.cover ?? 'default',
      description: description.trim(),
      tags: tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
      curriculum: curriculumRaw.split('\n').map((l) => l.trim()).filter(Boolean),
    };
    onSave(course);
  }

  const levels: Course['level'][] = ['Iniciante', 'Intermediário', 'Avançado'];

  return (
    <View style={[styles.formCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <Text style={[styles.formTitle, { color: theme.colors.text }]}>
        {initial ? '✏️ Editar Curso' : '➕ Novo Curso'}
      </Text>

      <FieldLabel theme={theme} label="Título *" />
      <Field theme={theme} value={title} onChangeText={setTitle} placeholder="Ex: Rotina dos Campeões" />

      <FieldLabel theme={theme} label="Subtítulo" />
      <Field theme={theme} value={subtitle} onChangeText={setSubtitle} placeholder="Uma linha descritiva" />

      <FieldLabel theme={theme} label="Preço (R$)" />
      <Field theme={theme} value={price} onChangeText={setPrice} placeholder="297" keyboardType="decimal-pad" autoCapitalize="none" />

      <FieldLabel theme={theme} label="Duração (horas)" />
      <Field theme={theme} value={hours} onChangeText={setHours} placeholder="8" keyboardType="number-pad" autoCapitalize="none" />

      <FieldLabel theme={theme} label="Nível" />
      <View style={styles.levelRow}>
        {levels.map((l) => (
          <Pressable
            key={l}
            onPress={() => setLevel(l)}
            style={[
              styles.levelBtn,
              {
                backgroundColor: level === l ? theme.colors.primary : theme.colors.bg,
                borderColor: level === l ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <Text style={{ color: level === l ? '#fff' : theme.colors.muted, fontWeight: '800', fontSize: 12 }}>{l}</Text>
          </Pressable>
        ))}
      </View>

      <FieldLabel theme={theme} label="Descrição" />
      <Field theme={theme} value={description} onChangeText={setDescription} multiline placeholder="Descreva o curso..." />

      <FieldLabel theme={theme} label="Tags (separadas por vírgula)" />
      <Field theme={theme} value={tagsRaw} onChangeText={setTagsRaw} placeholder="hábitos, carreira, família" autoCapitalize="none" />

      <FieldLabel theme={theme} label="Conteúdo programático (uma linha por item)" />
      <Field theme={theme} value={curriculumRaw} onChangeText={setCurriculumRaw} multiline placeholder={"Módulo 1\nMódulo 2\nMódulo 3"} />

      <View style={styles.formActions}>
        <PillButton theme={theme} label="Salvar" onPress={save} icon="checkmark" />
        <PillButton theme={theme} label="Cancelar" onPress={onCancel} variant="ghost" />
      </View>
    </View>
  );
}

// ─── Formulário de Evento ───────────────────────────────────────────────
const emptyEvent = (): Event => ({
  id: `e-${Date.now()}`,
  title: '',
  subtitle: '',
  description: '',
  date: '',
  location: '',
  city: '',
  price: 0,
  freeEntry: false,
  capacity: 50,
  tags: [],
  status: 'Em breve',
});

function EventForm({
  theme,
  initial,
  onSave,
  onCancel,
}: {
  theme: AppTheme;
  initial?: Event;
  onSave: (e: Event) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [price, setPrice] = useState(String(initial?.price ?? '0'));
  const [freeEntry, setFreeEntry] = useState(initial?.freeEntry ?? false);
  const [capacity, setCapacity] = useState(String(initial?.capacity ?? '50'));
  const [tagsRaw, setTagsRaw] = useState((initial?.tags ?? []).join(', '));
  const [status, setStatus] = useState<Event['status']>(initial?.status ?? 'Em breve');

  function save() {
    if (!title.trim()) { Alert.alert('Campo obrigatório', 'Informe o título do evento.'); return; }
    const ev: Event = {
      id: initial?.id ?? `e-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      date: date.trim(),
      location: location.trim(),
      city: city.trim(),
      price: freeEntry ? 0 : parseFloat(price) || 0,
      freeEntry,
      capacity: parseInt(capacity) || 50,
      tags: tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
      status,
    };
    onSave(ev);
  }

  const statuses: Event['status'][] = ['Aberto', 'Em breve', 'Encerrado'];

  return (
    <View style={[styles.formCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <Text style={[styles.formTitle, { color: theme.colors.text }]}>
        {initial ? '✏️ Editar Evento' : '➕ Novo Evento Presencial'}
      </Text>

      <FieldLabel theme={theme} label="Título *" />
      <Field theme={theme} value={title} onChangeText={setTitle} placeholder="Ex: Workshop Equilíbrio Total" />

      <FieldLabel theme={theme} label="Subtítulo" />
      <Field theme={theme} value={subtitle} onChangeText={setSubtitle} placeholder="Uma linha descritiva" />

      <FieldLabel theme={theme} label="Descrição" />
      <Field theme={theme} value={description} onChangeText={setDescription} multiline placeholder="Descreva o evento..." />

      <FieldLabel theme={theme} label="Data e hora (ex: 2025-09-20T09:00:00)" />
      <Field theme={theme} value={date} onChangeText={setDate} placeholder="2025-09-20T09:00:00" autoCapitalize="none" />

      <FieldLabel theme={theme} label="Local / Espaço" />
      <Field theme={theme} value={location} onChangeText={setLocation} placeholder="Centro de Eventos X" />

      <FieldLabel theme={theme} label="Cidade" />
      <Field theme={theme} value={city} onChangeText={setCity} placeholder="São Paulo - SP" />

      <FieldLabel theme={theme} label="Entrada gratuita?" />
      <View style={styles.levelRow}>
        <Pressable
          onPress={() => setFreeEntry(true)}
          style={[styles.levelBtn, { backgroundColor: freeEntry ? theme.colors.success : theme.colors.bg, borderColor: freeEntry ? theme.colors.success : theme.colors.border }]}
        >
          <Text style={{ color: freeEntry ? '#fff' : theme.colors.muted, fontWeight: '800', fontSize: 12 }}>Gratuito</Text>
        </Pressable>
        <Pressable
          onPress={() => setFreeEntry(false)}
          style={[styles.levelBtn, { backgroundColor: !freeEntry ? theme.colors.primary : theme.colors.bg, borderColor: !freeEntry ? theme.colors.primary : theme.colors.border }]}
        >
          <Text style={{ color: !freeEntry ? '#fff' : theme.colors.muted, fontWeight: '800', fontSize: 12 }}>Pago</Text>
        </Pressable>
      </View>

      {!freeEntry && (
        <>
          <FieldLabel theme={theme} label="Preço (R$)" />
          <Field theme={theme} value={price} onChangeText={setPrice} placeholder="450" keyboardType="decimal-pad" autoCapitalize="none" />
        </>
      )}

      <FieldLabel theme={theme} label="Vagas (capacidade)" />
      <Field theme={theme} value={capacity} onChangeText={setCapacity} placeholder="80" keyboardType="number-pad" autoCapitalize="none" />

      <FieldLabel theme={theme} label="Status" />
      <View style={styles.levelRow}>
        {statuses.map((s) => (
          <Pressable
            key={s}
            onPress={() => setStatus(s)}
            style={[styles.levelBtn, { backgroundColor: status === s ? theme.colors.primary : theme.colors.bg, borderColor: status === s ? theme.colors.primary : theme.colors.border }]}
          >
            <Text style={{ color: status === s ? '#fff' : theme.colors.muted, fontWeight: '800', fontSize: 12 }}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <FieldLabel theme={theme} label="Tags (separadas por vírgula)" />
      <Field theme={theme} value={tagsRaw} onChangeText={setTagsRaw} placeholder="presencial, gratuito, família" autoCapitalize="none" />

      <View style={styles.formActions}>
        <PillButton theme={theme} label="Salvar" onPress={save} icon="checkmark" />
        <PillButton theme={theme} label="Cancelar" onPress={onCancel} variant="ghost" />
      </View>
    </View>
  );
}

// ─── Tela principal Admin ───────────────────────────────────────────────
type AdminSection = 'courses' | 'events' | 'socials';

export function AdminScreen({ theme }: { theme: AppTheme }) {
  // Auth
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Seções
  const [section, setSection] = useState<AdminSection>('courses');

  // Cursos
  const [courses, setCourses] = useState<Course[]>([]);
  const [editingCourse, setEditingCourse] = useState<Course | null | 'new'>(null);

  // Eventos
  const [events, setEvents] = useState<Event[]>([]);
  const [editingEvent, setEditingEvent] = useState<Event | null | 'new'>(null);

  // Config redes sociais
  const [config, setConfig] = useState<AdminConfig>({
    instagram: '',
    youtube: '',
    tiktok: '',
    whatsapp: '',
    website: '',
    companyName: '',
    tagline: '',
  });

  // ── Load inicial ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!authenticated) return;
    (async () => {
      const c = await getJson<Course[]>(COURSES_KEY, defaultCourses);
      setCourses(c);
      const e = await getJson<Event[]>(EVENTS_KEY, initialEvents);
      setEvents(e);
      const cfg = await getAdminConfig();
      setConfig(cfg);
    })();
  }, [authenticated]);

  // ── Login ────────────────────────────────────────────────────────────
  function tryLogin() {
    if (pin === ADMIN_PIN) {
      setAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  }

  if (!authenticated) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={[styles.loginWrap, { backgroundColor: theme.colors.bg }]}>
          <View style={[styles.loginCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View style={[styles.loginIcon, { backgroundColor: theme.colors.primary }]}>
              <Ionicons name="lock-closed" size={22} color="#fff" />
            </View>
            <Text style={[styles.loginTitle, { color: theme.colors.text }]}>Painel Admin</Text>
            <Text style={[styles.loginSub, { color: theme.colors.muted }]}>Digite o PIN para acessar</Text>

            <TextInput
              value={pin}
              onChangeText={(v) => { setPin(v); setPinError(false); }}
              placeholder="● ● ● ●"
              placeholderTextColor={theme.colors.muted}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={8}
              style={[
                styles.pinInput,
                {
                  color: theme.colors.text,
                  borderColor: pinError ? theme.colors.danger : theme.colors.border,
                  backgroundColor: theme.colors.bg,
                },
              ]}
              onSubmitEditing={tryLogin}
              returnKeyType="done"
            />
            {pinError && (
              <Text style={[styles.pinError, { color: theme.colors.danger }]}>PIN incorreto. Tente novamente.</Text>
            )}
            <Pressable
              onPress={tryLogin}
              style={({ pressed }) => [styles.loginBtn, { backgroundColor: theme.colors.primary, opacity: pressed ? 0.88 : 1 }]}
            >
              <Text style={styles.loginBtnText}>Entrar</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // ── Cursos ───────────────────────────────────────────────────────────
  async function saveCourse(course: Course) {
    const next = editingCourse === 'new'
      ? [course, ...courses]
      : courses.map((c) => (c.id === course.id ? course : c));
    setCourses(next);
    await setJson(COURSES_KEY, next);
    setEditingCourse(null);
    Alert.alert('Salvo!', `Curso "${course.title}" salvo com sucesso.`);
  }

  async function deleteCourse(id: string) {
    Alert.alert('Excluir curso', 'Tem certeza? Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const next = courses.filter((c) => c.id !== id);
          setCourses(next);
          await setJson(COURSES_KEY, next);
        },
      },
    ]);
  }

  // ── Eventos ──────────────────────────────────────────────────────────
  async function saveEvent(ev: Event) {
    const next = editingEvent === 'new'
      ? [ev, ...events]
      : events.map((e) => (e.id === ev.id ? ev : e));
    setEvents(next);
    await setJson(EVENTS_KEY, next);
    setEditingEvent(null);
    Alert.alert('Salvo!', `Evento "${ev.title}" salvo com sucesso.`);
  }

  async function deleteEvent(id: string) {
    Alert.alert('Excluir evento', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const next = events.filter((e) => e.id !== id);
          setEvents(next);
          await setJson(EVENTS_KEY, next);
        },
      },
    ]);
  }

  // ── Redes sociais ─────────────────────────────────────────────────────
  async function saveSocials() {
    await saveAdminConfig(config);
    Alert.alert('Salvo!', 'Configurações atualizadas.');
  }

  // ── Render ───────────────────────────────────────────────────────────
  const tabs: { key: AdminSection; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'courses', label: 'Cursos', icon: 'school' },
    { key: 'events', label: 'Eventos', icon: 'calendar' },
    { key: 'socials', label: 'Redes', icon: 'share-social' },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.adminHeader}>
        <View style={[styles.adminIcon, { backgroundColor: theme.colors.primary }]}>
          <Ionicons name="construct" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.adminTitle, { color: theme.colors.text }]}>Painel Admin</Text>
          <Text style={[styles.adminSub, { color: theme.colors.muted }]}>Gerencie cursos, eventos e redes sociais</Text>
        </View>
        <Pressable onPress={() => setAuthenticated(false)}>
          <Ionicons name="log-out-outline" size={22} color={theme.colors.muted} />
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        {tabs.map((t) => (
          <Pressable
            key={t.key}
            onPress={() => { setSection(t.key); setEditingCourse(null); setEditingEvent(null); }}
            style={[
              styles.tabBtn,
              section === t.key && { borderBottomColor: theme.colors.primary, borderBottomWidth: 2 },
            ]}
          >
            <Ionicons name={t.icon} size={16} color={section === t.key ? theme.colors.primary : theme.colors.muted} />
            <Text style={{ color: section === t.key ? theme.colors.primary : theme.colors.muted, fontWeight: '800', fontSize: 12, marginTop: 2 }}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ── CURSOS ── */}
      {section === 'courses' && (
        <View>
          <SectionHeader theme={theme} title="Cursos" icon="school-outline" />

          {editingCourse ? (
            <CourseForm
              theme={theme}
              initial={editingCourse === 'new' ? undefined : editingCourse}
              onSave={saveCourse}
              onCancel={() => setEditingCourse(null)}
            />
          ) : (
            <>
              <PillButton theme={theme} label="Adicionar novo curso" icon="add-circle" onPress={() => setEditingCourse('new')} />
              <View style={{ height: 12 }} />
              {courses.map((c) => (
                <View key={c.id} style={[styles.listCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.listTitle, { color: theme.colors.text }]}>{c.title}</Text>
                    <Text style={[styles.listSub, { color: theme.colors.muted }]}>{c.level} • {c.durationHours}h • {formatBRL(c.price)}</Text>
                  </View>
                  <View style={styles.listActions}>
                    <Pressable onPress={() => setEditingCourse(c)} style={styles.iconBtn}>
                      <Ionicons name="pencil" size={18} color={theme.colors.primary} />
                    </Pressable>
                    <Pressable onPress={() => deleteCourse(c.id)} style={styles.iconBtn}>
                      <Ionicons name="trash" size={18} color={theme.colors.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {/* ── EVENTOS ── */}
      {section === 'events' && (
        <View>
          <SectionHeader theme={theme} title="Eventos Presenciais" icon="calendar-outline" />

          {editingEvent ? (
            <EventForm
              theme={theme}
              initial={editingEvent === 'new' ? undefined : editingEvent}
              onSave={saveEvent}
              onCancel={() => setEditingEvent(null)}
            />
          ) : (
            <>
              <PillButton theme={theme} label="Adicionar novo evento" icon="add-circle" onPress={() => setEditingEvent('new')} />
              <View style={{ height: 12 }} />
              {events.length === 0 && (
                <Text style={[styles.emptyText, { color: theme.colors.muted }]}>Nenhum evento cadastrado ainda.</Text>
              )}
              {events.map((e) => (
                <View key={e.id} style={[styles.listCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.listTitle, { color: theme.colors.text }]}>{e.title}</Text>
                    <Text style={[styles.listSub, { color: theme.colors.muted }]}>
                      {e.city} • {e.freeEntry ? 'Gratuito' : formatBRL(e.price)} • {e.status}
                    </Text>
                  </View>
                  <View style={styles.listActions}>
                    <Pressable onPress={() => setEditingEvent(e)} style={styles.iconBtn}>
                      <Ionicons name="pencil" size={18} color={theme.colors.primary} />
                    </Pressable>
                    <Pressable onPress={() => deleteEvent(e.id)} style={styles.iconBtn}>
                      <Ionicons name="trash" size={18} color={theme.colors.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {/* ── REDES SOCIAIS ── */}
      {section === 'socials' && (
        <View>
          <SectionHeader theme={theme} title="Redes Sociais & Info" icon="share-social-outline" />

          <View style={[styles.formCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <FieldLabel theme={theme} label="Nome da empresa" />
            <Field theme={theme} value={config.companyName} onChangeText={(v) => setConfig((c) => ({ ...c, companyName: v }))} placeholder="Equalizando Sonhos" />

            <FieldLabel theme={theme} label="Tagline" />
            <Field theme={theme} value={config.tagline} onChangeText={(v) => setConfig((c) => ({ ...c, tagline: v }))} placeholder="Desenvolvimento pessoal..." />

            <FieldLabel theme={theme} label="Instagram (URL completa)" />
            <Field theme={theme} value={config.instagram} onChangeText={(v) => setConfig((c) => ({ ...c, instagram: v }))} placeholder="https://instagram.com/seuperfil" autoCapitalize="none" />

            <FieldLabel theme={theme} label="YouTube (URL completa)" />
            <Field theme={theme} value={config.youtube} onChangeText={(v) => setConfig((c) => ({ ...c, youtube: v }))} placeholder="https://youtube.com/@seucanal" autoCapitalize="none" />

            <FieldLabel theme={theme} label="TikTok (URL completa)" />
            <Field theme={theme} value={config.tiktok} onChangeText={(v) => setConfig((c) => ({ ...c, tiktok: v }))} placeholder="https://tiktok.com/@seuperfil" autoCapitalize="none" />

            <FieldLabel theme={theme} label="WhatsApp (wa.me)" />
            <Field theme={theme} value={config.whatsapp} onChangeText={(v) => setConfig((c) => ({ ...c, whatsapp: v }))} placeholder="https://wa.me/5511999999999" autoCapitalize="none" />

            <FieldLabel theme={theme} label="Site" />
            <Field theme={theme} value={config.website} onChangeText={(v) => setConfig((c) => ({ ...c, website: v }))} placeholder="https://seusite.com.br" autoCapitalize="none" />

            <View style={{ height: 8 }} />
            <PillButton theme={theme} label="Salvar configurações" onPress={saveSocials} icon="save" />
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16 },

  // Login
  loginWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loginCard: { width: '100%', maxWidth: 360, borderRadius: 24, borderWidth: 1, padding: 28, alignItems: 'center' },
  loginIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  loginTitle: { fontSize: 22, fontWeight: '900', marginBottom: 4 },
  loginSub: { fontSize: 13, marginBottom: 20 },
  pinInput: { width: '100%', borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 22, fontWeight: '900', textAlign: 'center', letterSpacing: 8, marginBottom: 8 },
  pinError: { fontSize: 12, fontWeight: '700', marginBottom: 12 },
  loginBtn: { width: '100%', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  loginBtnText: { color: '#fff', fontWeight: '900', fontSize: 16 },

  // Admin
  adminHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  adminIcon: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  adminTitle: { fontSize: 20, fontWeight: '900' },
  adminSub: { fontSize: 12, marginTop: 2 },

  tabBar: { flexDirection: 'row', borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 12, marginBottom: 12, borderBottomWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '900' },

  // Form
  formCard: { borderRadius: 20, borderWidth: 1, padding: 16, marginBottom: 12 },
  formTitle: { fontSize: 16, fontWeight: '900', marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '800', marginBottom: 4, marginTop: 8 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontWeight: '700', fontSize: 14, marginBottom: 4 },
  levelRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 4 },
  levelBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 14 },

  // List
  listCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10 },
  listTitle: { fontWeight: '900', fontSize: 14 },
  listSub: { fontWeight: '700', fontSize: 12, marginTop: 3 },
  listActions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8, borderRadius: 12 },

  // Misc
  pillBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, alignSelf: 'flex-start' },
  pillBtnText: { fontWeight: '800', fontSize: 13 },
  emptyText: { textAlign: 'center', fontWeight: '700', paddingVertical: 20 },
});
