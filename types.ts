export type RootStackParamList = {
  Tabs: undefined;
  DetalheCurso: { id: string };
  DetalheMentoria: { id: string };
  Checkout: { type: 'course' | 'mentorship'; id: string };
};

export type TabsParamList = {
  Início: undefined;
  Loja: undefined;
  Eventos: undefined;
  Social: undefined;
  'Pré-inscrição': undefined;
  Carrinho: { add?: { type: 'course' | 'mentorship'; id: string } } | undefined;
  Perfil: undefined;
  Dashboard: undefined;
  Admin: undefined;
};
