import { Course, Event, Mentorship, Post } from './models';

export const COMPANY_DEFAULTS = {
  name: 'Equalizando Sonhos',
  tagline: 'Desenvolvimento pessoal com foco profissional e familiar',
  website: 'https://equalizandosonhos.vercel.app',
  socials: {
    instagram: 'https://instagram.com/equalizandosonhos',
    youtube: 'https://youtube.com/@equalizandosonhos',
    tiktok: 'https://tiktok.com/@equalizandosonhos',
    whatsapp: 'https://wa.me/5500000000000',
  },
};

// Mantido para compatibilidade — use getCompany() nas telas para pegar dados editáveis
export const COMPANY = COMPANY_DEFAULTS;

export const courses: Course[] = [
  {
    id: 'c1',
    title: 'Equilíbrio na Prática',
    subtitle: 'Rotina, foco e bem-estar para quem vive no modo corrida',
    price: 297,
    tags: ['hábitos', 'saúde mental', 'produtividade'],
    durationHours: 8,
    level: 'Iniciante',
    cover: 'equilibrio',
    description:
      'Um curso direto ao ponto para construir uma rotina leve e sustentável. Você vai aprender a organizar prioridades, reduzir ansiedade e manter consistência sem culpa.',
    curriculum: [
      'Mapa de vida: áreas e prioridades',
      'Rotina mínima viável (RMV)',
      'Foco: como dizer não sem se sentir mal',
      'Energia e sono: o básico que muda tudo',
      'Plano de 21 dias com check-ins',
    ],
  },
  {
    id: 'c2',
    title: 'Carreira com Propósito',
    subtitle: 'Clareza, posicionamento e plano de ação',
    price: 497,
    tags: ['carreira', 'metas', 'liderança'],
    durationHours: 12,
    level: 'Intermediário',
    cover: 'carreira',
    description:
      'Para quem quer crescer sem perder a essência. Defina metas, fortaleça habilidades e construa um plano prático para evoluir no trabalho — e em casa.',
    curriculum: [
      'Diagnóstico de competências',
      'Definição de metas (SMART + valores)',
      'Comunicação e posicionamento',
      'Plano de 90 dias',
      'Anti-procrastinação: execução com leveza',
    ],
  },
  {
    id: 'c3',
    title: 'Família & Conexão',
    subtitle: 'Comunicação, limites e presença real',
    price: 347,
    tags: ['família', 'comunicação', 'relacionamentos'],
    durationHours: 9,
    level: 'Iniciante',
    cover: 'familia',
    description:
      'Aprenda ferramentas simples e profundas para melhorar diálogos, criar acordos e construir uma rotina familiar com mais presença e menos conflito.',
    curriculum: [
      'Escuta ativa e conversas difíceis',
      'Limites saudáveis e acordos',
      'Rituais de conexão',
      'Gestão de telas e atenção',
      'Planos semanais em família',
    ],
  },
  {
    id: 'c4',
    title: 'Hábitos que Sustentam',
    subtitle: 'Consistência, disciplina gentil e mentalidade',
    price: 197,
    tags: ['hábitos', 'disciplina', 'mentalidade'],
    durationHours: 6,
    level: 'Iniciante',
    cover: 'habitos',
    description:
      'Construa hábitos sem depender de motivação. Com micro-ações e um sistema visual de progresso, você mantém consistência no que importa.',
    curriculum: [
      'Sistemas x metas',
      'Micro-hábitos e gatilhos',
      'Ambiente e atrito',
      'Recompensas e identidade',
      'Revisão semanal',
    ],
  },
];

export const mentorships: Mentorship[] = [
  {
    id: 'm1',
    title: 'Mentoria 1:1 — Equilíbrio Total',
    price: 1490,
    cadence: 'Semanal',
    sessions: 6,
    focus: ['rotina', 'foco', 'ansiedade', 'prioridades'],
    description:
      'Acompanhamento individual com plano de ação, exercícios personalizados e ajuste fino da sua rotina. Ideal para quem precisa de direção e constância.',
  },
  {
    id: 'm2',
    title: 'Mentoria Profissional — Carreira & Performance',
    price: 1790,
    cadence: 'Quinzenal',
    sessions: 6,
    focus: ['carreira', 'posicionamento', 'plano 90 dias'],
    description:
      'Mentoria para evolução profissional com foco em clareza, comunicação e execução. Perfeita para transição, promoção ou recomeço.',
  },
  {
    id: 'm3',
    title: 'Mentoria Familiar — Relações & Rotina',
    price: 1290,
    cadence: 'Semanal',
    sessions: 4,
    focus: ['família', 'comunicação', 'limites', 'presença'],
    description:
      'Melhore a dinâmica familiar com acordos práticos e rituais de conexão. A mentoria traz exercícios simples para uma rotina mais leve em casa.',
  },
];

export const initialEvents: Event[] = [
  {
    id: 'e1',
    title: 'Workshop Equilíbrio Total',
    subtitle: 'Um dia inteiro para transformar sua rotina',
    description:
      'Um workshop presencial intensivo onde você vai mapear seus desequilíbrios, criar um plano de vida e sair com ferramentas práticas para o dia seguinte.',
    date: '2025-09-20T09:00:00',
    location: 'Centro de Eventos Ibirapuera',
    city: 'São Paulo - SP',
    price: 450,
    freeEntry: false,
    capacity: 80,
    tags: ['hábitos', 'rotina', 'presencial'],
    status: 'Aberto',
  },
  {
    id: 'e2',
    title: 'Encontro Família & Propósito',
    subtitle: 'Tarde de conexão para casais e famílias',
    description:
      'Um encontro leve e prático para famílias que querem criar mais conexão, rituais e presença no dia a dia. Atividades guiadas e troca entre participantes.',
    date: '2025-10-05T14:00:00',
    location: 'Espaço Conexão',
    city: 'Campinas - SP',
    price: 0,
    freeEntry: true,
    capacity: 40,
    tags: ['família', 'relacionamentos', 'gratuito'],
    status: 'Em breve',
  },
];

export const initialPosts: Post[] = [
  {
    id: 'p1',
    authorName: 'Equipe Equalizando Sonhos',
    authorRole: 'Mentoria & Cursos',
    createdAt: Date.now() - 1000 * 60 * 90,
    content:
      'Uma vida equilibrada não é uma vida perfeita. É uma vida com prioridades claras. Hoje, escolha 1 coisa essencial e faça o mínimo possível para avançar.',
    likes: 128,
    comments: 24,
    saved: false,
    category: 'Desenvolvimento Pessoal',
  },
  {
    id: 'p2',
    authorName: 'Equipe Equalizando Sonhos',
    authorRole: 'Desenvolvimento Pessoal',
    createdAt: Date.now() - 1000 * 60 * 240,
    content:
      'Família é rotina. O segredo está nos pequenos rituais: 10 minutos de conversa sem telas por dia muda o clima da casa em uma semana.',
    likes: 96,
    comments: 11,
    saved: false,
    category: 'Família',
  },
  {
    id: 'p3',
    authorName: 'Equipe Equalizando Sonhos',
    authorRole: 'Carreira',
    createdAt: Date.now() - 1000 * 60 * 600,
    content:
      'Carreira com propósito é quando seu trabalho sustenta sua vida — e não o contrário. Faça uma lista: o que você quer sustentar nos próximos 12 meses?',
    likes: 142,
    comments: 31,
    saved: true,
    category: 'Carreira',
  },
];
