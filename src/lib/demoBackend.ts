import {
  ApiError,
  getStoredToken,
  type Appointment,
  type AppointmentStatus,
  type AuthUser,
  type ClientProfile,
  type DashboardOverview,
  type FinanceSummary,
  type InventoryItem,
  type InventorySummary,
  type ServiceItem,
  type Transaction,
} from './api';
import { assetUrl } from './assets';

const DEMO_STORAGE_KEY = 'aura_beauty_ghpages_demo_v1';
const DEMO_TOKEN = 'aura-demo-owner-session';

const DEMO_OWNER: AuthUser = {
  id: 1,
  name: 'Samya Wanderley',
  email: 'samya@aurabeautyconcept.com.br',
  role: 'CEO & Diretora Criativa',
};

const SHORT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

interface StoredClient {
  id: number;
  name: string;
  phone: string;
  email: string;
  instagram: string;
  skin_profile: string;
  notes: string;
  created_at: string;
}

interface DemoState {
  nextIds: {
    appointment: number;
    transaction: number;
    inventory: number;
    client: number;
  };
  monthlyGoal: number;
  services: ServiceItem[];
  clients: StoredClient[];
  appointments: Appointment[];
  transactions: Transaction[];
  inventory: InventoryItem[];
}

function toIsoLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function offsetDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toIsoLocal(d);
}

function offsetMonths(months: number, dayOfMonth = 15): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(dayOfMonth, lastDay));
  return toIsoLocal(target);
}

function createInitialState(): DemoState {
  const nowIso = new Date().toISOString();

  const services: ServiceItem[] = [
    {
      id: 1,
      slug: 'dia-da-noiva',
      name: 'Dia da Noiva Completo',
      category: 'Noivas',
      duration_minutes: 240,
      price: 2650,
      description:
        'Produção completa em contrato: prévia de maquiagem e penteado, sala reservada em Campina Grande, colocação do véu e auxílio ao vestir.',
      highlights: ['Data garantida em contrato', 'Prévia inclusa', 'Sala reservada para making of'],
      image_url: assetUrl('/images/curated/thamires-rosary.jpg'),
    },
    {
      id: 2,
      slug: 'maquiagem-editorial',
      name: 'Maquiagem Social',
      category: 'Maquiagem',
      duration_minutes: 90,
      price: 360,
      description:
        'Pele bem preparada, leve e duradoura para casamentos, formaturas e ensaios, com acabamento que fotografa bonito sob flash ou luz natural.',
      highlights: ['Preparação de pele completa', 'Cílios postiços inclusos', 'Longa duração'],
      image_url: assetUrl('/images/curated/editorial-edilleny.jpg'),
    },
    {
      id: 3,
      slug: 'penteado-escultural',
      name: 'Penteado para Festas e Noivas',
      category: 'Penteados',
      duration_minutes: 90,
      price: 290,
      description:
        'Coques polidos, semipresos ou ondas soltas com movimento natural e fixação firme para aguentar toda a cerimônia e a festa.',
      highlights: ['Proteção térmica', 'Fixação confortável', 'Acabamento limpo'],
      image_url: assetUrl('/images/curated/social-karina.jpg'),
    },
    {
      id: 4,
      slug: 'extensao-cilios',
      name: 'Extensão de Cílios',
      category: 'Cílios',
      duration_minutes: 120,
      price: 260,
      description:
        'Aplicação fio a fio leve e personalizada para destacar o olhar no dia a dia ou em eventos, respeitando a saúde dos fios naturais.',
      highlights: ['Desenho sob medida', 'Fios ultraleves', 'Higienização prévia'],
      image_url: assetUrl('/images/curated/cilios-macro.jpg'),
    },
    {
      id: 5,
      slug: 'brow-architecture',
      name: 'Design de Sobrancelhas e Brow Lamination',
      category: 'Sobrancelhas',
      duration_minutes: 60,
      price: 175,
      description:
        'Alinhamento e design que respeitam o desenho natural do rosto, com hidratação dos fios para um acabamento limpo e harmônico.',
      highlights: ['Design personalizado', 'Hidratação dos fios', 'Acabamento natural'],
      image_url: assetUrl('/images/curated/editorial-edilleny-2.jpg'),
    },
    {
      id: 6,
      slug: 'producao-gala',
      name: 'Produção Completa (Make + Penteado)',
      category: 'Maquiagem',
      duration_minutes: 150,
      price: 590,
      description:
        'Combo integrado de maquiagem social e penteado no mesmo horário, pensado para madrinhas, mães de noivos e formandas.',
      highlights: ['Maquiagem + penteado', 'Teste de tom de pele', 'Batom de retoque'],
      image_url: assetUrl('/images/curated/social-ste.jpg'),
    },
  ];

  const clients: StoredClient[] = [
    {
      id: 1,
      name: 'Beatriz Cavalcanti',
      phone: '(83) 99812-4410',
      email: 'beatriz.cavalcanti@email.com',
      instagram: '@biacavalcanti',
      skin_profile: 'Pele mista · Subtom neutro dourado',
      notes: 'Noiva — casamento no Garden Hotel. Prefere iluminado suave e coque baixo polido.',
      created_at: nowIso,
    },
    {
      id: 2,
      name: 'Mariana Nóbrega',
      phone: '(83) 99640-2198',
      email: 'mariana.nobrega@email.com',
      instagram: '@mariananobrega',
      skin_profile: 'Pele seca · Subtom quente',
      notes: 'Cliente recorrente de maquiagem social e brow lamination.',
      created_at: nowIso,
    },
    {
      id: 3,
      name: 'Camila Agra',
      phone: '(83) 99104-8821',
      email: 'camila.agra@email.com',
      instagram: '@camilaagra',
      skin_profile: 'Pele oleosa · Subtom oliva',
      notes: 'Madrinha de casamento. Gosta de olhos esfumados em marrom espresso e gloss nude.',
      created_at: nowIso,
    },
    {
      id: 4,
      name: 'Fernanda Lacerda',
      phone: '(83) 99923-1705',
      email: 'fernanda.lacerda@email.com',
      instagram: '@ferlacerda',
      skin_profile: 'Pele normal · Subtom neutro',
      notes: 'Manutenção quinzenal de extensão de cílios efeito Fox Eyes suave.',
      created_at: nowIso,
    },
    {
      id: 5,
      name: 'Juliana Medeiros',
      phone: '(83) 99877-5312',
      email: 'juliana.medeiros@email.com',
      instagram: '@jumedeiros_',
      skin_profile: 'Pele sensível · Subtom frio rosado',
      notes: 'Noiva com prévia aprovada. Evitar fragrâncias fortes no skincare.',
      created_at: nowIso,
    },
    {
      id: 6,
      name: 'Letícia Vasconcelos',
      phone: '(83) 99418-6090',
      email: 'leticia.v@email.com',
      instagram: '@leticiavasconcelos',
      skin_profile: 'Pele mista · Subtom quente',
      notes: 'Formatura de Medicina — produção completa (Make + Penteado ondas).',
      created_at: nowIso,
    },
    {
      id: 7,
      name: 'Rafaela Queiroz',
      phone: '(83) 99312-7740',
      email: 'rafaela.queiroz@email.com',
      instagram: '@rafaqueiroz',
      skin_profile: 'Pele normal · Subtom dourado',
      notes: 'Ensaio corporativo no estúdio.',
      created_at: nowIso,
    },
    {
      id: 8,
      name: 'Helena Monteiro',
      phone: '(83) 99685-3019',
      email: 'helena.monteiro@email.com',
      instagram: '@helenamonteiro',
      skin_profile: 'Pele mista · Subtom neutro',
      notes: 'Solicitou consulta de data pelo site para Dia da Noiva Completo.',
      created_at: nowIso,
    },
  ];

  const appointments: Appointment[] = [
    {
      id: 1,
      client_id: 1,
      client_name: 'Beatriz Cavalcanti',
      client_phone: '(83) 99812-4410',
      service_id: 1,
      service_name: 'Dia da Noiva Completo',
      category: 'Noivas',
      date: offsetDays(0),
      time: '09:30',
      duration_minutes: 240,
      price: 2650,
      status: 'confirmado',
      payment_method: 'PIX',
      source: 'WhatsApp',
      notes: 'Prévia oficial + contrato fechado. Trazer véu e grinalda.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 2,
      client_id: 4,
      client_name: 'Fernanda Lacerda',
      client_phone: '(83) 99923-1705',
      service_id: 4,
      service_name: 'Extensão de Cílios',
      category: 'Cílios',
      date: offsetDays(0),
      time: '14:30',
      duration_minutes: 120,
      price: 260,
      status: 'confirmado',
      payment_method: 'Cartão Crédito',
      source: 'Ateliê',
      notes: 'Manutenção efeito Fox Eyes suave curvatura C.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 3,
      client_id: 3,
      client_name: 'Camila Agra',
      client_phone: '(83) 99104-8821',
      service_id: 6,
      service_name: 'Produção Completa (Make + Penteado)',
      category: 'Maquiagem',
      date: offsetDays(0),
      time: '17:00',
      duration_minutes: 150,
      price: 590,
      status: 'pendente',
      payment_method: 'PIX',
      source: 'Site',
      notes: 'Solicitação recebida pelo site — acabamento natural.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 4,
      client_id: 6,
      client_name: 'Letícia Vasconcelos',
      client_phone: '(83) 99418-6090',
      service_id: 6,
      service_name: 'Produção Completa (Make + Penteado)',
      category: 'Maquiagem',
      date: offsetDays(1),
      time: '15:00',
      duration_minutes: 150,
      price: 590,
      status: 'confirmado',
      payment_method: 'PIX',
      source: 'WhatsApp',
      notes: 'Baile de formatura — ondas soltas + glow dourado.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 5,
      client_id: 8,
      client_name: 'Helena Monteiro',
      client_phone: '(83) 99685-3019',
      service_id: 1,
      service_name: 'Dia da Noiva Completo',
      category: 'Noivas',
      date: offsetDays(2),
      time: '10:00',
      duration_minutes: 240,
      price: 3730,
      status: 'pendente',
      payment_method: 'Transferência',
      source: 'Contrato Noiva',
      notes: 'Cerimônia: Religioso na Igreja | Acompanhantes extras: 2 (+R$ 1.080,00)',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 6,
      client_id: 2,
      client_name: 'Mariana Nóbrega',
      client_phone: '(83) 99640-2198',
      service_id: 5,
      service_name: 'Design de Sobrancelhas e Brow Lamination',
      category: 'Sobrancelhas',
      date: offsetDays(3),
      time: '11:00',
      duration_minutes: 60,
      price: 175,
      status: 'confirmado',
      payment_method: 'Cartão Débito',
      source: 'Ateliê',
      notes: 'Alinhamento mensal e nutrição dos fios.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 7,
      client_id: 5,
      client_name: 'Juliana Medeiros',
      client_phone: '(83) 99877-5312',
      service_id: 1,
      service_name: 'Dia da Noiva Completo',
      category: 'Noivas',
      date: offsetDays(5),
      time: '08:30',
      duration_minutes: 240,
      price: 2650,
      status: 'confirmado',
      payment_method: 'PIX',
      source: 'Contrato Noiva',
      notes: 'Dia oficial do casamento — sala reservada no estúdio.',
      transaction_id: null,
      created_at: nowIso,
    },
    {
      id: 8,
      client_id: 7,
      client_name: 'Rafaela Queiroz',
      client_phone: '(83) 99312-7740',
      service_id: 2,
      service_name: 'Maquiagem Social',
      category: 'Maquiagem',
      date: offsetDays(-2),
      time: '10:00',
      duration_minutes: 90,
      price: 360,
      status: 'concluido',
      payment_method: 'PIX',
      source: 'Ateliê',
      notes: 'Ensaio corporativo — pele iluminada natural.',
      transaction_id: 3,
      created_at: nowIso,
    },
    {
      id: 9,
      client_id: 2,
      client_name: 'Mariana Nóbrega',
      client_phone: '(83) 99640-2198',
      service_id: 2,
      service_name: 'Maquiagem Social',
      category: 'Maquiagem',
      date: offsetDays(-4),
      time: '16:30',
      duration_minutes: 90,
      price: 360,
      status: 'concluido',
      payment_method: 'Cartão Crédito',
      source: 'WhatsApp',
      notes: 'Evento noturno em Campina Grande.',
      transaction_id: 4,
      created_at: nowIso,
    },
    {
      id: 10,
      client_id: 1,
      client_name: 'Beatriz Cavalcanti',
      client_phone: '(83) 99812-4410',
      service_id: 3,
      service_name: 'Penteado para Festas e Noivas',
      category: 'Penteados',
      date: offsetDays(38),
      time: '14:00',
      duration_minutes: 90,
      price: 290,
      status: 'confirmado',
      payment_method: 'PIX',
      source: 'WhatsApp',
      notes: 'Ensaio pré-wedding no próximo mês.',
      transaction_id: null,
      created_at: nowIso,
    },
  ];

  const today = new Date();
  const safeCurrentDay = Math.max(1, Math.min(today.getDate(), 25));
  const curMonthDate = (day: number) =>
    toIsoLocal(new Date(today.getFullYear(), today.getMonth(), Math.max(1, Math.min(day, safeCurrentDay))));

  const transactions: Transaction[] = [
    {
      id: 1,
      type: 'entrada',
      category: 'Noivas',
      description: 'Sinal 30% — Dia da Noiva (Juliana Medeiros)',
      amount: 1225,
      date: curMonthDate(2),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Juliana Medeiros',
      notes: 'Reserva de data confirmada',
    },
    {
      id: 2,
      type: 'entrada',
      category: 'Noivas',
      description: 'Dia da Noiva Completo — Beatriz Cavalcanti (Sinal)',
      amount: 1450,
      date: curMonthDate(3),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Beatriz Cavalcanti',
      notes: 'Primeira parcela do pacote',
    },
    {
      id: 3,
      type: 'entrada',
      category: 'Maquiagem',
      description: 'Maquiagem Social — Rafaela Queiroz',
      amount: 360,
      date: curMonthDate(4),
      payment_method: 'PIX',
      appointment_id: 8,
      client_name: 'Rafaela Queiroz',
      notes: 'Atendimento estúdio',
    },
    {
      id: 4,
      type: 'entrada',
      category: 'Maquiagem',
      description: 'Maquiagem Social — Mariana Nóbrega',
      amount: 360,
      date: curMonthDate(5),
      payment_method: 'Cartão Crédito',
      appointment_id: 9,
      client_name: 'Mariana Nóbrega',
      notes: 'Pagamento integral',
    },
    {
      id: 5,
      type: 'entrada',
      category: 'Noivas',
      description: 'Dia da Noiva Completo — Clara Albuquerque',
      amount: 2650,
      date: curMonthDate(1),
      payment_method: 'Transferência',
      appointment_id: null,
      client_name: 'Clara Albuquerque',
      notes: 'Pacote completo quitado',
    },
    {
      id: 6,
      type: 'entrada',
      category: 'Maquiagem',
      description: 'Produção Grupo 4 Madrinhas (Casamento Clara)',
      amount: 2360,
      date: curMonthDate(1),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Grupo Madrinhas',
      notes: 'Atendimento conjunto no estúdio',
    },
    {
      id: 7,
      type: 'entrada',
      category: 'Cílios',
      description: 'Extensões de Cílios & Manutenções',
      amount: 1560,
      date: curMonthDate(4),
      payment_method: 'Cartão Crédito',
      appointment_id: null,
      client_name: 'Agenda Cílios',
      notes: '6 atendimentos semanais',
    },
    {
      id: 8,
      type: 'entrada',
      category: 'Penteados',
      description: 'Penteado para Festas — Pré-wedding',
      amount: 290,
      date: curMonthDate(3),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Beatriz Cavalcanti',
      notes: 'Atendimento estúdio',
    },
    {
      id: 9,
      type: 'saida',
      category: 'Produtos & Insumos',
      description: 'Reposição Dior Backstage + Charlotte Tilbury',
      amount: 1840,
      date: curMonthDate(2),
      payment_method: 'Cartão Crédito',
      appointment_id: null,
      client_name: 'Importadora Oficial',
      notes: 'Bases e pós translúcidos',
    },
    {
      id: 10,
      type: 'saida',
      category: 'Estrutura',
      description: 'Manutenção climatização e iluminação estúdio',
      amount: 620,
      date: curMonthDate(4),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Estúdio Campina Grande',
      notes: 'Revisão mensal',
    },
    {
      id: 11,
      type: 'entrada',
      category: 'Noivas',
      description: 'Faturamento Noivas & Sociais — Mês anterior',
      amount: 24800,
      date: offsetMonths(-1, 18),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Fechamento mensal',
      notes: 'Noivas + produções sociais',
    },
    {
      id: 12,
      type: 'saida',
      category: 'Produtos & Insumos',
      description: 'Insumos importados e estrutura',
      amount: 4520,
      date: offsetMonths(-1, 22),
      payment_method: 'Cartão Crédito',
      appointment_id: null,
      client_name: 'Fornecedores',
      notes: 'Custos operacionais',
    },
    {
      id: 13,
      type: 'entrada',
      category: 'Noivas',
      description: 'Faturamento Noivas & Sociais — Alta temporada',
      amount: 22850,
      date: offsetMonths(-2, 16),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Fechamento mensal',
      notes: 'Temporada de casamentos',
    },
    {
      id: 14,
      type: 'saida',
      category: 'Produtos & Insumos',
      description: 'Reposição estoque & marketing',
      amount: 4680,
      date: offsetMonths(-2, 20),
      payment_method: 'Transferência',
      appointment_id: null,
      client_name: 'Fornecedores',
      notes: 'Custos operacionais',
    },
    {
      id: 15,
      type: 'entrada',
      category: 'Maquiagem',
      description: 'Faturamento Estúdio — Formaturas e eventos',
      amount: 17600,
      date: offsetMonths(-3, 15),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Fechamento mensal',
      notes: 'Formaturas e eventos sociais',
    },
    {
      id: 16,
      type: 'saida',
      category: 'Estrutura',
      description: 'Operação e insumos mensais',
      amount: 3850,
      date: offsetMonths(-3, 21),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Fornecedores',
      notes: 'Custos mensais',
    },
    {
      id: 17,
      type: 'entrada',
      category: 'Noivas',
      description: 'Faturamento Estúdio — Mês -4',
      amount: 16200,
      date: offsetMonths(-4, 14),
      payment_method: 'PIX',
      appointment_id: null,
      client_name: 'Fechamento mensal',
      notes: 'Atendimentos regulares',
    },
    {
      id: 18,
      type: 'saida',
      category: 'Produtos & Insumos',
      description: 'Reposição skincare & cílios',
      amount: 3490,
      date: offsetMonths(-4, 19),
      payment_method: 'Cartão Crédito',
      appointment_id: null,
      client_name: 'Fornecedores',
      notes: 'Custos mensais',
    },
  ];

  const inventory: InventoryItem[] = [
    {
      id: 1,
      name: 'Base Backstage Face & Body (Tons 2W/3W)',
      brand: 'Dior',
      category: 'Pele',
      sku: 'DIOR-FB-23W',
      quantity: 5,
      min_quantity: 3,
      unit: 'frascos',
      unit_cost: 295,
      expiry_date: '2027-08-30',
      notes: 'Best-seller para pele luminosa de longa duração',
      updated_at: nowIso,
    },
    {
      id: 2,
      name: 'Pó Compacto Airbrush Flawless Finish',
      brand: 'Charlotte Tilbury',
      category: 'Pele',
      sku: 'CT-AF-02',
      quantity: 2,
      min_quantity: 3,
      unit: 'un',
      unit_cost: 310,
      expiry_date: '2027-05-15',
      notes: 'Reposição urgente — alta saída em noivas',
      updated_at: nowIso,
    },
    {
      id: 3,
      name: 'Corretivo Radiant Creamy (Custard / Ginger)',
      brand: 'NARS',
      category: 'Pele',
      sku: 'NARS-RC-CG',
      quantity: 4,
      min_quantity: 2,
      unit: 'un',
      unit_cost: 225,
      expiry_date: '2027-09-20',
      notes: 'Acabamento fotográfico sem acumular',
      updated_at: nowIso,
    },
    {
      id: 4,
      name: 'Bruma Fixadora Prep + Prime Fix+',
      brand: 'MAC Cosmetics',
      category: 'Pele',
      sku: 'MAC-FP-100',
      quantity: 1,
      min_quantity: 3,
      unit: 'frascos',
      unit_cost: 189,
      expiry_date: '2027-04-10',
      notes: 'Estoque crítico — solicitar pedido',
      updated_at: nowIso,
    },
    {
      id: 5,
      name: 'Pó Solto Translúcido Setting Powder',
      brand: 'Laura Mercier',
      category: 'Pele',
      sku: 'LM-TP-01',
      quantity: 3,
      min_quantity: 2,
      unit: 'potes',
      unit_cost: 280,
      expiry_date: '2027-11-01',
      notes: 'Selagem sob luz de flash sem estourar',
      updated_at: nowIso,
    },
    {
      id: 6,
      name: 'Sérum Hidratante Pré-Make',
      brand: 'Embryolisse',
      category: 'Skincare',
      sku: 'EMB-LC-75',
      quantity: 6,
      min_quantity: 3,
      unit: 'bisnagas',
      unit_cost: 148,
      expiry_date: '2027-10-12',
      notes: 'Preparação essencial para peles secas e noivas',
      updated_at: nowIso,
    },
    {
      id: 7,
      name: 'Bandeja Fios 5D Curvatura C',
      brand: 'Nagaraku Luxury',
      category: 'Cílios',
      sku: 'NAG-5D-C',
      quantity: 9,
      min_quantity: 4,
      unit: 'caixas',
      unit_cost: 54,
      expiry_date: '2028-01-30',
      notes: 'Mix 8mm a 13mm — ultra leveza',
      updated_at: nowIso,
    },
    {
      id: 8,
      name: 'Adesivo Profissional Retenção HS-10',
      brand: 'Elite Lash',
      category: 'Cílios',
      sku: 'ELT-HS10',
      quantity: 1,
      min_quantity: 2,
      unit: 'frascos',
      unit_cost: 128,
      expiry_date: '2027-02-28',
      notes: 'Controlar umidade; comprar lote novo',
      updated_at: nowIso,
    },
    {
      id: 9,
      name: 'Kit Brow Lamination Nutri-Keratin',
      brand: 'RefectoCil',
      category: 'Sobrancelhas',
      sku: 'REF-BL-01',
      quantity: 3,
      min_quantity: 2,
      unit: 'kits',
      unit_cost: 215,
      expiry_date: '2027-07-18',
      notes: 'Rendimento médio de 18 atendimentos por kit',
      updated_at: nowIso,
    },
    {
      id: 10,
      name: 'Spray Fixador Seco Shaper Fierce',
      brand: 'Sebastian',
      category: 'Cabelos',
      sku: 'SEB-SF-400',
      quantity: 4,
      min_quantity: 2,
      unit: 'frascos',
      unit_cost: 178,
      expiry_date: '2028-03-01',
      notes: 'Fixação invisível para coques e ondas',
      updated_at: nowIso,
    },
    {
      id: 11,
      name: 'Gloss Labial Lip Maximizer 001 / 012',
      brand: 'Dior',
      category: 'Lábios',
      sku: 'DIOR-LM-01',
      quantity: 4,
      min_quantity: 2,
      unit: 'un',
      unit_cost: 245,
      expiry_date: '2027-06-25',
      notes: 'Uso com aplicador descartável individual',
      updated_at: nowIso,
    },
    {
      id: 12,
      name: 'Aplicadores Descartáveis Labiais & Cílios (Pack 100)',
      brand: 'Aura Supply',
      category: 'Descartáveis',
      sku: 'AURA-DS-100',
      quantity: 8,
      min_quantity: 4,
      unit: 'pacotes',
      unit_cost: 32,
      expiry_date: '2029-12-31',
      notes: 'Biossegurança individual por cliente',
      updated_at: nowIso,
    },
  ];

  return {
    nextIds: { appointment: 11, transaction: 19, inventory: 13, client: 9 },
    monthlyGoal: 26000,
    services,
    clients,
    appointments,
    transactions,
    inventory,
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && Array.isArray(parsed.services) && Array.isArray(parsed.appointments)) {
        // Ensure service image URLs always match current BASE_URL
        parsed.services = parsed.services.map((s) => ({
          ...s,
          image_url: assetUrl(s.image_url.replace(/^\/aura-beauty-concept\//, '/')),
        }));
        return parsed;
      }
    }
  } catch {
    // Fallback to clean initial state
  }
  const initial = createInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: DemoState): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore restricted storage mode
  }
}

function requireAuth(): void {
  const token = getStoredToken();
  if (token !== DEMO_TOKEN) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Sessão necessária para acessar o CRM.');
  }
}

function getHourBucket(time: string): string {
  return (time || '09:00').slice(0, 2);
}

function assertSlotAvailable(
  state: DemoState,
  date: string,
  time: string,
  excludeId?: number,
): void {
  const targetHour = getHourBucket(time);
  const conflict = state.appointments.find(
    (a) =>
      a.status !== 'cancelado' &&
      a.id !== excludeId &&
      a.date === date &&
      getHourBucket(a.time) === targetHour,
  );
  if (conflict) {
    const [, m, d] = date.split('-');
    throw new ApiError(
      409,
      'TIME_SLOT_CONFLICT',
      `Horário já reservado para ${conflict.client_name} (${conflict.time} em ${d}/${m}). Escolha outro horário livre.`,
    );
  }
}

function ensureClient(state: DemoState, name: string, phone: string): number {
  const cleanName = name.trim();
  const cleanPhone = phone.trim();
  const existing = state.clients.find(
    (c) =>
      (cleanPhone && c.phone === cleanPhone) ||
      c.name.toLowerCase() === cleanName.toLowerCase(),
  );
  if (existing) return existing.id;

  const id = state.nextIds.client++;
  state.clients.push({
    id,
    name: cleanName,
    phone: cleanPhone,
    email: '',
    instagram: '',
    skin_profile: '',
    notes: '',
    created_at: new Date().toISOString(),
  });
  return id;
}

function computeFinanceSummary(state: DemoState): FinanceSummary {
  const currentMonthKey = toIsoLocal(new Date()).slice(0, 7);
  let totalRevenue = 0;
  let totalExpenses = 0;
  let currentMonthRevenue = 0;

  for (const tx of state.transactions) {
    if (tx.type === 'entrada') {
      totalRevenue += tx.amount;
      if (tx.date.startsWith(currentMonthKey)) currentMonthRevenue += tx.amount;
    } else {
      totalExpenses += tx.amount;
    }
  }

  return {
    totalRevenue,
    totalExpenses,
    netProfit: totalRevenue - totalExpenses,
    monthlyGoal: state.monthlyGoal,
    currentMonthRevenue,
  };
}

function computeInventorySummary(items: InventoryItem[]): InventorySummary {
  return {
    totalSkus: items.length,
    totalUnits: items.reduce((acc, i) => acc + i.quantity, 0),
    lowStockCount: items.filter((i) => i.quantity <= i.min_quantity).length,
    totalValuation: items.reduce((acc, i) => acc + i.quantity * i.unit_cost, 0),
  };
}

function buildClientProfiles(state: DemoState): ClientProfile[] {
  return state.clients
    .map((c) => {
      const appts = state.appointments.filter(
        (a) =>
          a.status !== 'cancelado' &&
          (a.client_id === c.id || a.client_name.toLowerCase() === c.name.toLowerCase()),
      );
      const completed = appts.filter((a) => a.status === 'concluido');
      const totalSpent = completed.reduce((acc, a) => acc + a.price, 0);
      const sortedDates = appts.map((a) => a.date).sort();
      return {
        ...c,
        visits_count: appts.length,
        total_spent: totalSpent,
        last_visit: sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function buildDashboard(state: DemoState): DashboardOverview {
  const todayIso = toIsoLocal(new Date());
  const currentMonthKey = todayIso.slice(0, 7);

  let monthRevenue = 0;
  let monthExpenses = 0;
  const catMap = new Map<string, number>();

  for (const tx of state.transactions) {
    if (tx.type === 'entrada') {
      catMap.set(tx.category, (catMap.get(tx.category) ?? 0) + tx.amount);
      if (tx.date.startsWith(currentMonthKey)) monthRevenue += tx.amount;
    } else if (tx.date.startsWith(currentMonthKey)) {
      monthExpenses += tx.amount;
    }
  }

  const upcomingAppointments = state.appointments
    .filter((a) => a.status !== 'cancelado' && a.status !== 'concluido' && a.date >= todayIso)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  const onlineRequestsCount = state.appointments.filter(
    (a) => (a.source === 'Site' || a.source === 'Contrato Noiva') && a.status === 'pendente',
  ).length;

  const billedAppts = state.appointments.filter((a) => a.status !== 'cancelado');
  const averageTicket =
    billedAppts.length > 0
      ? Math.round(billedAppts.reduce((acc, a) => acc + a.price, 0) / billedAppts.length)
      : 0;

  const now = new Date();
  const monthlySeries = Array.from({ length: 5 }, (_, idx) => {
    const dt = new Date(now.getFullYear(), now.getMonth() - (4 - idx), 1);
    const monthKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    let revenue = 0;
    let expenses = 0;
    for (const tx of state.transactions) {
      if (!tx.date.startsWith(monthKey)) continue;
      if (tx.type === 'entrada') revenue += tx.amount;
      else expenses += tx.amount;
    }
    return {
      monthKey,
      label: SHORT_MONTHS[dt.getMonth()],
      revenue,
      expenses,
    };
  });

  const categoryBreakdown = Array.from(catMap.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  const lowStockItems = state.inventory.filter((i) => i.quantity <= i.min_quantity);

  return {
    todayIso,
    kpis: {
      monthRevenue,
      monthExpenses,
      monthNetProfit: monthRevenue - monthExpenses,
      monthlyGoal: state.monthlyGoal,
      averageTicket,
      upcomingCount: upcomingAppointments.length,
      onlineRequestsCount,
      lowStockCount: lowStockItems.length,
      totalClients: state.clients.length,
    },
    monthlySeries,
    categoryBreakdown,
    upcomingAppointments: upcomingAppointments.slice(0, 8),
    lowStockItems,
  };
}

export async function handleDemoRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const [pathname, queryStr = ''] = path.split('?');
  const params = new URLSearchParams(queryStr);
  const body =
    typeof options.body === 'string' && options.body.trim().length > 0
      ? (JSON.parse(options.body) as Record<string, unknown>)
      : {};

  const state = loadState();

  // Public endpoints
  if (method === 'GET' && pathname === '/public/services') {
    return { services: state.services } as T;
  }

  if (method === 'POST' && pathname === '/public/bookings') {
    const clientName = String(body.client_name ?? '').trim();
    const clientPhone = String(body.client_phone ?? '').trim();
    const serviceName = String(body.service_name ?? '').trim();
    const category = String(body.category ?? 'Maquiagem').trim();
    const date = String(body.date ?? offsetDays(1)).trim();
    const time = String(body.time ?? '14:00').trim();
    const price = Number(body.price ?? 0);
    const durationMinutes = Number(body.duration_minutes ?? 90);
    const source = body.source === 'Contrato Noiva' ? 'Contrato Noiva' : 'Site';
    const notes = String(body.notes ?? '').trim();

    if (clientName.length < 2) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Informe seu nome completo.');
    }
    assertSlotAvailable(state, date, time);

    const clientId = ensureClient(state, clientName, clientPhone);
    const appt: Appointment = {
      id: state.nextIds.appointment++,
      client_id: clientId,
      client_name: clientName,
      client_phone: clientPhone,
      service_id: typeof body.service_id === 'number' ? body.service_id : null,
      service_name: serviceName,
      category,
      date,
      time,
      duration_minutes: durationMinutes,
      price,
      status: 'pendente',
      payment_method: 'PIX',
      source,
      notes,
      transaction_id: null,
      created_at: new Date().toISOString(),
    };
    state.appointments.unshift(appt);
    saveState(state);
    return { appointment: appt, message: 'Solicitação registrada com sucesso.' } as T;
  }

  // Auth endpoints
  if (method === 'POST' && pathname === '/auth/login') {
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    if (email !== DEMO_OWNER.email || password !== 'Aura@2026') {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha inválidos.');
    }
    return { token: DEMO_TOKEN, user: DEMO_OWNER } as T;
  }

  if (method === 'GET' && pathname === '/auth/me') {
    requireAuth();
    return { user: DEMO_OWNER } as T;
  }

  // All remaining routes require authenticated session
  requireAuth();

  if (method === 'GET' && pathname === '/dashboard') {
    return buildDashboard(state) as T;
  }

  // Appointments
  if (method === 'GET' && pathname === '/appointments') {
    const status = params.get('status');
    const search = (params.get('search') ?? '').trim().toLowerCase();
    let list = [...state.appointments];
    if (status && status !== 'todos') {
      list = list.filter((a) => a.status === status);
    }
    if (search) {
      list = list.filter(
        (a) =>
          a.client_name.toLowerCase().includes(search) ||
          a.service_name.toLowerCase().includes(search) ||
          a.notes.toLowerCase().includes(search),
      );
    }
    list.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    return { appointments: list } as T;
  }

  if (method === 'POST' && pathname === '/appointments') {
    const clientName = String(body.client_name ?? '').trim();
    const clientPhone = String(body.client_phone ?? '').trim();
    const date = String(body.date ?? offsetDays(0)).trim();
    const time = String(body.time ?? '10:00').trim();
    const status = (body.status as AppointmentStatus) ?? 'confirmado';

    if (status !== 'cancelado') {
      assertSlotAvailable(state, date, time);
    }

    const clientId = ensureClient(state, clientName, clientPhone);
    const appt: Appointment = {
      id: state.nextIds.appointment++,
      client_id: clientId,
      client_name: clientName,
      client_phone: clientPhone,
      service_id: typeof body.service_id === 'number' ? body.service_id : null,
      service_name: String(body.service_name ?? 'Maquiagem Social'),
      category: String(body.category ?? 'Maquiagem'),
      date,
      time,
      duration_minutes: Number(body.duration_minutes ?? 90),
      price: Number(body.price ?? 0),
      status,
      payment_method: String(body.payment_method ?? 'PIX'),
      source: String(body.source ?? 'Ateliê'),
      notes: String(body.notes ?? ''),
      transaction_id: null,
      created_at: new Date().toISOString(),
    };
    state.appointments.unshift(appt);
    saveState(state);
    return { appointment: appt } as T;
  }

  const completeMatch = pathname.match(/^\/appointments\/(\d+)\/complete$/);
  if (method === 'POST' && completeMatch) {
    const id = Number(completeMatch[1]);
    const appt = state.appointments.find((a) => a.id === id);
    if (!appt) throw new ApiError(404, 'NOT_FOUND', 'Agendamento não encontrado.');

    const paymentMethod = String(body.payment_method ?? appt.payment_method ?? 'PIX');
    const amount = Number(body.amount ?? appt.price);
    appt.status = 'concluido';
    appt.payment_method = paymentMethod;

    let transactionId = appt.transaction_id;
    if (!transactionId) {
      const tx: Transaction = {
        id: state.nextIds.transaction++,
        type: 'entrada',
        category: appt.category,
        description: `${appt.service_name} — ${appt.client_name}`,
        amount,
        date: appt.date,
        payment_method: paymentMethod,
        appointment_id: appt.id,
        client_name: appt.client_name,
        notes: appt.notes || 'Lançado automaticamente ao concluir atendimento',
      };
      state.transactions.unshift(tx);
      transactionId = tx.id;
      appt.transaction_id = tx.id;
    }

    saveState(state);
    return { appointment: appt, transactionId } as T;
  }

  const apptIdMatch = pathname.match(/^\/appointments\/(\d+)$/);
  if (apptIdMatch) {
    const id = Number(apptIdMatch[1]);
    const idx = state.appointments.findIndex((a) => a.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Agendamento não encontrado.');

    if (method === 'PATCH') {
      const current = state.appointments[idx];
      const nextDate = typeof body.date === 'string' ? body.date : current.date;
      const nextTime = typeof body.time === 'string' ? body.time : current.time;
      const nextStatus = (body.status as AppointmentStatus | undefined) ?? current.status;

      if (nextStatus !== 'cancelado') {
        assertSlotAvailable(state, nextDate, nextTime, current.id);
      }

      const updated: Appointment = {
        ...current,
        client_name: typeof body.client_name === 'string' ? body.client_name : current.client_name,
        client_phone:
          typeof body.client_phone === 'string' ? body.client_phone : current.client_phone,
        service_name:
          typeof body.service_name === 'string' ? body.service_name : current.service_name,
        category: typeof body.category === 'string' ? body.category : current.category,
        date: nextDate,
        time: nextTime,
        duration_minutes:
          typeof body.duration_minutes === 'number'
            ? body.duration_minutes
            : current.duration_minutes,
        price: typeof body.price === 'number' ? body.price : current.price,
        status: nextStatus,
        payment_method:
          typeof body.payment_method === 'string' ? body.payment_method : current.payment_method,
        source: typeof body.source === 'string' ? body.source : current.source,
        notes: typeof body.notes === 'string' ? body.notes : current.notes,
      };
      state.appointments[idx] = updated;
      saveState(state);
      return { appointment: updated } as T;
    }

    if (method === 'DELETE') {
      state.appointments.splice(idx, 1);
      saveState(state);
      return { deleted: true } as T;
    }
  }

  // Finance / Transactions
  if (method === 'GET' && pathname === '/transactions') {
    const type = params.get('type');
    const category = params.get('category');
    let items = [...state.transactions];
    if (type && type !== 'todos') items = items.filter((t) => t.type === type);
    if (category && category !== 'todas') items = items.filter((t) => t.category === category);
    items.sort((a, b) => b.date.localeCompare(a.date));
    return { items, summary: computeFinanceSummary(state) } as T;
  }

  if (method === 'POST' && pathname === '/transactions') {
    const tx: Transaction = {
      id: state.nextIds.transaction++,
      type: body.type === 'saida' ? 'saida' : 'entrada',
      category: String(body.category ?? 'Maquiagem'),
      description: String(body.description ?? ''),
      amount: Number(body.amount ?? 0),
      date: String(body.date ?? offsetDays(0)),
      payment_method: String(body.payment_method ?? 'PIX'),
      appointment_id: null,
      client_name: String(body.client_name ?? ''),
      notes: String(body.notes ?? ''),
    };
    state.transactions.unshift(tx);
    saveState(state);
    return { transaction: tx } as T;
  }

  const txIdMatch = pathname.match(/^\/transactions\/(\d+)$/);
  if (method === 'DELETE' && txIdMatch) {
    const id = Number(txIdMatch[1]);
    state.transactions = state.transactions.filter((t) => t.id !== id);
    saveState(state);
    return { deleted: true } as T;
  }

  if (method === 'PATCH' && pathname === '/settings/monthly-goal') {
    const goal = Number(body.goal ?? 26000);
    if (!Number.isFinite(goal) || goal < 1000) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Informe uma meta mensal válida.');
    }
    state.monthlyGoal = goal;
    saveState(state);
    return { monthlyGoal: goal } as T;
  }

  // Inventory
  if (method === 'GET' && pathname === '/inventory') {
    const category = params.get('category');
    const lowStock = params.get('lowStock') === 'true';
    const search = (params.get('search') ?? '').trim().toLowerCase();
    let items = [...state.inventory];
    if (category && category !== 'todas') items = items.filter((i) => i.category === category);
    if (lowStock) items = items.filter((i) => i.quantity <= i.min_quantity);
    if (search) {
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(search) ||
          i.brand.toLowerCase().includes(search) ||
          i.sku.toLowerCase().includes(search),
      );
    }
    return { items, summary: computeInventorySummary(state.inventory) } as T;
  }

  if (method === 'POST' && pathname === '/inventory') {
    const item: InventoryItem = {
      id: state.nextIds.inventory++,
      name: String(body.name ?? ''),
      brand: String(body.brand ?? ''),
      category: String(body.category ?? 'Pele'),
      sku: String(body.sku ?? ''),
      quantity: Math.max(0, Number(body.quantity ?? 0)),
      min_quantity: Math.max(0, Number(body.min_quantity ?? 2)),
      unit: String(body.unit ?? 'un'),
      unit_cost: Math.max(0, Number(body.unit_cost ?? 0)),
      expiry_date: String(body.expiry_date ?? ''),
      notes: String(body.notes ?? ''),
      updated_at: new Date().toISOString(),
    };
    state.inventory.unshift(item);
    saveState(state);
    return { item } as T;
  }

  const invAdjustMatch = pathname.match(/^\/inventory\/(\d+)\/adjust$/);
  if (method === 'POST' && invAdjustMatch) {
    const id = Number(invAdjustMatch[1]);
    const item = state.inventory.find((i) => i.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Produto não encontrado.');
    const delta = Number(body.delta ?? 0);
    if (item.quantity + delta < 0) {
      throw new ApiError(400, 'INSUFFICIENT_STOCK', 'O estoque não pode ficar negativo.');
    }
    item.quantity += delta;
    item.updated_at = new Date().toISOString();
    saveState(state);
    return { item } as T;
  }

  const invIdMatch = pathname.match(/^\/inventory\/(\d+)$/);
  if (invIdMatch) {
    const id = Number(invIdMatch[1]);
    const idx = state.inventory.findIndex((i) => i.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Produto não encontrado.');

    if (method === 'PATCH') {
      const current = state.inventory[idx];
      const updated: InventoryItem = {
        ...current,
        name: typeof body.name === 'string' ? body.name : current.name,
        brand: typeof body.brand === 'string' ? body.brand : current.brand,
        category: typeof body.category === 'string' ? body.category : current.category,
        sku: typeof body.sku === 'string' ? body.sku : current.sku,
        quantity: typeof body.quantity === 'number' ? Math.max(0, body.quantity) : current.quantity,
        min_quantity:
          typeof body.min_quantity === 'number'
            ? Math.max(0, body.min_quantity)
            : current.min_quantity,
        unit: typeof body.unit === 'string' ? body.unit : current.unit,
        unit_cost:
          typeof body.unit_cost === 'number' ? Math.max(0, body.unit_cost) : current.unit_cost,
        expiry_date: typeof body.expiry_date === 'string' ? body.expiry_date : current.expiry_date,
        notes: typeof body.notes === 'string' ? body.notes : current.notes,
        updated_at: new Date().toISOString(),
      };
      state.inventory[idx] = updated;
      saveState(state);
      return { item: updated } as T;
    }

    if (method === 'DELETE') {
      state.inventory.splice(idx, 1);
      saveState(state);
      return { deleted: true } as T;
    }
  }

  // Clients
  if (method === 'GET' && pathname === '/clients') {
    const search = (params.get('search') ?? '').trim().toLowerCase();
    let clients = buildClientProfiles(state);
    if (search) {
      clients = clients.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.phone.toLowerCase().includes(search) ||
          c.instagram.toLowerCase().includes(search),
      );
    }
    return { clients } as T;
  }

  if (method === 'POST' && pathname === '/clients') {
    const client: StoredClient = {
      id: state.nextIds.client++,
      name: String(body.name ?? '').trim(),
      phone: String(body.phone ?? '').trim(),
      email: String(body.email ?? '').trim(),
      instagram: String(body.instagram ?? '').trim(),
      skin_profile: String(body.skin_profile ?? '').trim(),
      notes: String(body.notes ?? '').trim(),
      created_at: new Date().toISOString(),
    };
    state.clients.push(client);
    saveState(state);
    return {
      client: { ...client, visits_count: 0, total_spent: 0, last_visit: null },
    } as T;
  }

  const clientIdMatch = pathname.match(/^\/clients\/(\d+)$/);
  if (clientIdMatch) {
    const id = Number(clientIdMatch[1]);
    const idx = state.clients.findIndex((c) => c.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Cliente não encontrada.');

    if (method === 'PATCH') {
      const current = state.clients[idx];
      state.clients[idx] = {
        ...current,
        name: typeof body.name === 'string' ? body.name : current.name,
        phone: typeof body.phone === 'string' ? body.phone : current.phone,
        email: typeof body.email === 'string' ? body.email : current.email,
        instagram: typeof body.instagram === 'string' ? body.instagram : current.instagram,
        skin_profile:
          typeof body.skin_profile === 'string' ? body.skin_profile : current.skin_profile,
        notes: typeof body.notes === 'string' ? body.notes : current.notes,
      };
      saveState(state);
      const profile = buildClientProfiles(state).find((c) => c.id === id)!;
      return { client: profile } as T;
    }

    if (method === 'DELETE') {
      state.clients.splice(idx, 1);
      saveState(state);
      return { deleted: true } as T;
    }
  }

  throw new ApiError(404, 'NOT_FOUND', 'Endpoint não encontrado.');
}
