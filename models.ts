export type Course = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  tags: string[];
  durationHours: number;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  cover: string;
  description: string;
  curriculum: string[];
};

export type Mentorship = {
  id: string;
  title: string;
  price: number;
  cadence: 'Semanal' | 'Quinzenal' | 'Mensal';
  sessions: number;
  focus: string[];
  description: string;
};

export type Event = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;         // ISO string, ex: "2025-09-20T09:00:00"
  location: string;     // endereço ou nome do local
  city: string;
  price: number;
  freeEntry: boolean;
  capacity: number;
  tags: string[];
  status: 'Aberto' | 'Encerrado' | 'Em breve';
};

export type Post = {
  id: string;
  authorName: string;
  authorRole: string;
  createdAt: number;
  content: string;
  likes: number;
  comments: number;
  saved: boolean;
  category: 'Desenvolvimento Pessoal' | 'Família' | 'Carreira' | 'Rotina';
};

export type Purchase = {
  id: string;
  type: 'course' | 'mentorship';
  itemId: string;
  itemTitle: string;
  amount: number;
  createdAt: number;
  status: 'Aprovado' | 'Pendente' | 'Falhou';
  method: 'Pix' | 'Cartão' | 'Boleto';
  customerName: string;
  customerEmail: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  goal: string;
  createdAt: number;
};

export type AdminConfig = {
  instagram: string;
  youtube: string;
  tiktok: string;
  whatsapp: string;
  website: string;
  companyName: string;
  tagline: string;
};
