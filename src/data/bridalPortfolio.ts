export type BrideStoryId = 'todas' | 'lethycia' | 'thamires' | 'helena';

export interface BridalPhotoItem {
  id: string;
  brideId: Exclude<BrideStoryId, 'todas'>;
  brideName: string;
  styleTag: string;
  title: string;
  detail: string;
  src: string;
  layout: 'tall' | 'wide' | 'classic';
  bw?: boolean;
}

export interface BrideStoryTab {
  id: BrideStoryId;
  label: string;
  subtitle: string;
}

export const BRIDE_STORIES: BrideStoryTab[] = [
  { id: 'todas', label: 'Todas as noivas', subtitle: 'Casamentos produzidos no estúdio' },
  { id: 'lethycia', label: 'Lethycia', subtitle: 'Semipreso clássico com ondas e véu longo' },
  { id: 'thamires', label: 'Thamires', subtitle: 'Coque cacheado e véu com pérolas' },
  { id: 'helena', label: 'Helena Costa', subtitle: 'Ondas soltas, olhos em bronze e lírios brancos' },
];

/**
 * 12 curated real bridal photographs from @aurabeautyconcept_
 * (4 per bride — natural Brazilian Portuguese captions, zero fabricated dates).
 */
export const REAL_BRIDAL_PORTFOLIO: BridalPhotoItem[] = [
  {
    id: 'lethycia-car-bouquet',
    brideId: 'lethycia',
    brideName: 'Lethycia',
    styleTag: 'Semipreso clássico',
    title: 'Chegada à cerimônia',
    detail: 'Pele leve e resistente sob luz natural no carro da noiva, com ondas soltas e buquê de copos-de-leite.',
    src: '/images/curated/lethycia-car-bouquet.jpg',
    layout: 'tall',
  },
  {
    id: 'lethycia-tiara-bw',
    brideId: 'lethycia',
    brideName: 'Lethycia',
    styleTag: 'Grinalda e penteado',
    title: 'Colocação da grinalda',
    detail: 'Finalização do semipreso com grinalda de pérolas e cristais minutos antes da saída.',
    src: '/images/curated/lethycia-tiara-bw.jpg',
    layout: 'wide',
    bw: true,
  },
  {
    id: 'lethycia-portrait-bw',
    brideId: 'lethycia',
    brideName: 'Lethycia',
    styleTag: 'Véu longo',
    title: 'Retrato com véu',
    detail: 'Acabamento pensado para ficar natural pessoalmente e bonito nas fotos em cor ou preto e branco.',
    src: '/images/curated/lethycia-portrait-bw.jpg',
    layout: 'wide',
    bw: true,
  },
  {
    id: 'lethycia-car',
    brideId: 'lethycia',
    brideName: 'Lethycia',
    styleTag: 'Caminho da igreja',
    title: 'Instantes antes do altar',
    detail: 'Maquiagem confortável, pele uniforme e batom nude suave intactos na chegada.',
    src: '/images/curated/lethycia-car.jpg',
    layout: 'wide',
  },
  {
    id: 'thamires-studio',
    brideId: 'thamires',
    brideName: 'Thamires',
    styleTag: 'Coque cacheado',
    title: 'Véu de pérolas no estúdio',
    detail: 'Coque respeitando a curvatura natural dos cachos, pele iluminada e véu com aplicações de pérola.',
    src: '/images/curated/thamires-studio.jpg',
    layout: 'tall',
  },
  {
    id: 'thamires-window-bw',
    brideId: 'thamires',
    brideName: 'Thamires',
    styleTag: 'Luz natural',
    title: 'Perfil junto à janela',
    detail: 'Contraste suave de olhos, sobrancelhas e penteado sob luz natural antes da cerimônia.',
    src: '/images/curated/thamires-window-bw.jpg',
    layout: 'tall',
    bw: true,
  },
  {
    id: 'thamires-rosary',
    brideId: 'thamires',
    brideName: 'Thamires',
    styleTag: 'Olhos champagne',
    title: 'Detalhes de maquiagem',
    detail: 'Sombra champagne cintilante, cílios delicados e boca em tom rosado natural.',
    src: '/images/curated/thamires-rosary.jpg',
    layout: 'tall',
  },
  {
    id: 'samya-at-work-bw',
    brideId: 'thamires',
    brideName: 'Thamires',
    styleTag: 'Bastidores',
    title: 'Últimos ajustes com Samya',
    detail: 'Aplicação final de iluminador antes de colocar o vestido e o véu.',
    src: '/images/curated/samya-at-work-bw.jpg',
    layout: 'tall',
    bw: true,
  },
  {
    id: 'helena-closeup',
    brideId: 'helena',
    brideName: 'Helena Costa',
    styleTag: 'Esfumado bronze',
    title: 'Detalhe de olhos e acessório',
    detail: 'Esfumado quente em tons de cobre e champagne, combinado com adorno em madrepérola.',
    src: '/images/curated/helena-closeup.jpg',
    layout: 'tall',
  },
  {
    id: 'helena-atelier',
    brideId: 'helena',
    brideName: 'Helena Costa',
    styleTag: 'Ondas soltas',
    title: 'No estúdio antes da saída',
    detail: 'Cabelo com ondas largas polidas e pele com viço suave para durar toda a festa.',
    src: '/images/curated/helena-atelier.jpg',
    layout: 'tall',
  },
  {
    id: 'helena-bouquet',
    brideId: 'helena',
    brideName: 'Helena Costa',
    styleTag: 'Lírios brancos',
    title: 'Retrato com buquê',
    detail: 'Produção completa no estúdio em Campina Grande com acabamento resistente ao calor e lágrimas.',
    src: '/images/curated/helena-bouquet.jpg',
    layout: 'tall',
  },
  {
    id: 'helena-smile',
    brideId: 'helena',
    brideName: 'Helena Costa',
    styleTag: 'Pele iluminada',
    title: 'Pronta para a cerimônia',
    detail: 'Harmonia leve entre maquiagem, penteado e vestido antes do encontro no altar.',
    src: '/images/curated/helena-smile.jpg',
    layout: 'tall',
  },
];

export interface BridalContractTier {
  id: 'essencia' | 'maison' | 'couture';
  name: string;
  tagline: string;
  price: number;
  durationMinutes: number;
  featured?: boolean;
  includes: string[];
}

export const BRIDAL_CONTRACT_TIERS: BridalContractTier[] = [
  {
    id: 'essencia',
    name: 'Noiva Clássica',
    tagline: 'Para quem deseja produção completa no dia do casamento com data reservada em contrato.',
    price: 1850,
    durationMinutes: 180,
    includes: [
      'Contrato formal com bloqueio da sua data e horário',
      'Maquiagem de noiva resistente a lágrimas e calor',
      'Penteado completo e colocação de véu e grinalda',
      'Preparação de pele hidratada com produtos importados',
      'Kit de retoque para levar à festa',
    ],
  },
  {
    id: 'maison',
    name: 'Dia da Noiva Completo',
    tagline: 'Nosso pacote mais escolhido, com prévia de maquiagem e penteado e espaço reservado no estúdio.',
    price: 2650,
    durationMinutes: 240,
    featured: true,
    includes: [
      'Tudo o que está incluso em Noiva Clássica',
      'Prévia completa de maquiagem e penteado antes do casamento',
      'Alinhamento de paleta, vestido, acessórios e cuidados com a pele',
      'Sala reservada no estúdio para fotos do making of',
      'Auxílio ao vestir e espumante para brindar o momento',
    ],
  },
  {
    id: 'couture',
    name: 'Noiva Exclusiva + Retoque',
    tagline: 'Acompanhamento de Samya até a festa, troca de acabamento e produção para mãe ou madrinha.',
    price: 3900,
    durationMinutes: 360,
    includes: [
      'Tudo o que está incluso no Dia da Noiva Completo',
      'Presença de Samya após a cerimônia para retoques na festa (até 3h)',
      'Opção de segunda proposta de cabelo ou batom para a recepção',
      'Maquiagem e penteado inclusos para 1 acompanhante (mãe ou madrinha)',
      'Prioridade de agenda para madrinhas extras no mesmo dia',
    ],
  },
];

export const EXTRA_COMPANION_PRICE = 480;

export interface BridalFaqItem {
  question: string;
  answer: string;
}

export const BRIDAL_FAQ_ITEMS: BridalFaqItem[] = [
  {
    question: 'Com quanta antecedência devo reservar minha data?',
    answer:
      'Como atendemos poucas noivas por final de semana para manter tranquilidade no estúdio, recomendamos reservar entre 6 e 12 meses antes do casamento. Datas mais próximas também podem ser consultadas diretamente no formulário ou WhatsApp.',
  },
  {
    question: 'Como funciona a prévia de maquiagem e penteado?',
    answer:
      'A prévia acontece de 30 a 45 dias antes do casamento, no estúdio em Campina Grande. Testamos a maquiagem e o penteado sob luz natural e flash, ajustando cada detalhe com o seu vestido, véu e acessórios.',
  },
  {
    question: 'Mãe da noiva e madrinhas podem se arrumar juntas no estúdio?',
    answer:
      'Sim. Organizamos o cronograma de horários para que mãe, sogra e madrinhas fiquem prontas sem correria e no horário certo das fotos. Você pode simular a quantidade de acompanhantes acima.',
  },
  {
    question: 'Como funciona o pagamento e a garantia da data?',
    answer:
      'Após alinharmos os detalhes do seu casamento pelo WhatsApp, emitimos o contrato oficial. A data fica bloqueada exclusivamente para você com o sinal de 30%, e o restante pode ser quitado até a semana do evento.',
  },
];
