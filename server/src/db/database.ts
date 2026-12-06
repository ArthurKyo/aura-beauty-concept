import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { AppConfig } from '../config/env.js';
import { hashPassword } from '../utils/crypto.js';

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function offsetDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatIsoDate(d);
}

function offsetMonths(months: number, dayOfMonth = 12): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dayOfMonth, maxDay));
  return formatIsoDate(d);
}

export function createDatabase(config: AppConfig): DatabaseSync {
  if (config.databasePath !== ':memory:') {
    fs.mkdirSync(path.dirname(config.databasePath), { recursive: true });
  }

  const db = new DatabaseSync(config.databasePath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (config.databasePath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  initSchema(db);
  seedInitialData(db, config);
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'owner',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL,
      highlights_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      instagram TEXT NOT NULL DEFAULT '',
      skin_profile TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
      client_name TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
      service_name TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 90,
      price REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pendente',
      payment_method TEXT NOT NULL DEFAULT 'PIX',
      source TEXT NOT NULL DEFAULT 'Ateliê',
      notes TEXT NOT NULL DEFAULT '',
      transaction_id INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('entrada', 'saida')),
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL CHECK(amount >= 0),
      date TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'PIX',
      appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
      client_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      sku TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 0,
      min_quantity INTEGER NOT NULL DEFAULT 2,
      unit TEXT NOT NULL DEFAULT 'un',
      unit_cost REAL NOT NULL DEFAULT 0,
      expiry_date TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
    CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory_items(category);
  `);
}

function seedInitialData(db: DatabaseSync, config: AppConfig): void {
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  if (userCount === 0) {
    db.prepare(
      'INSERT INTO users (name, email, role, password_hash) VALUES (?, ?, ?, ?)',
    ).run(config.ownerName, config.ownerEmail, 'CEO & Diretora Criativa', hashPassword(config.ownerPassword));
  }

  db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
  ).run('monthly_revenue_goal', '26000');

  const serviceCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (serviceCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (slug, name, category, duration_minutes, price, description, highlights_json, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const services = [
      [
        'dia-da-noiva',
        'Dia da Noiva Completo',
        'Noivas',
        240,
        2650,
        'Produção completa em contrato: prévia de maquiagem e penteado, sala reservada em Campina Grande, colocação do véu e auxílio ao vestir.',
        JSON.stringify(['Data garantida em contrato', 'Prévia inclusa', 'Sala reservada para making of']),
        '/images/curated/thamires-rosary.jpg',
      ],
      [
        'maquiagem-editorial',
        'Maquiagem Social',
        'Maquiagem',
        90,
        360,
        'Pele bem preparada, leve e duradoura para casamentos, formaturas e ensaios, com acabamento que fotografa bonito sob flash ou luz natural.',
        JSON.stringify(['Preparação de pele completa', 'Cílios postiços inclusos', 'Longa duração']),
        '/images/curated/editorial-edilleny.jpg',
      ],
      [
        'penteado-escultural',
        'Penteado para Festas e Noivas',
        'Penteados',
        90,
        290,
        'Coques polidos, semipresos ou ondas soltas com movimento natural e fixação firme para aguentar toda a cerimônia e a festa.',
        JSON.stringify(['Proteção térmica', 'Fixação confortável', 'Acabamento limpo']),
        '/images/curated/social-karina.jpg',
      ],
      [
        'extensao-cilios',
        'Extensão de Cílios',
        'Cílios',
        120,
        260,
        'Aplicação fio a fio leve e personalizada para destacar o olhar no dia a dia ou em eventos, respeitando a saúde dos fios naturais.',
        JSON.stringify(['Desenho sob medida', 'Fios ultraleves', 'Higienização prévia']),
        '/images/curated/cilios-macro.jpg',
      ],
      [
        'brow-architecture',
        'Design de Sobrancelhas e Brow Lamination',
        'Sobrancelhas',
        60,
        175,
        'Alinhamento e design que respeitam o desenho natural do rosto, com hidratação dos fios para um acabamento limpo e harmônico.',
        JSON.stringify(['Design personalizado', 'Hidratação dos fios', 'Acabamento natural']),
        '/images/curated/editorial-edilleny-2.jpg',
      ],
      [
        'producao-gala',
        'Produção Completa (Make + Penteado)',
        'Maquiagem',
        150,
        590,
        'Combo integrado de maquiagem social e penteado no mesmo horário, pensado para madrinhas, mães de noivos e formandas.',
        JSON.stringify(['Maquiagem + penteado', 'Teste de tom de pele', 'Batom de retoque']),
        '/images/curated/social-ste.jpg',
      ],
    ];

    for (const s of services) {
      insertService.run(...s);
    }
  } else {
    // Keep existing local SQLite databases updated with refined natural copy & non-duplicated imagery
    const updates: Array<[string, string, string, string, string]> = [
      [
        'dia-da-noiva',
        'Dia da Noiva Completo',
        'Produção completa em contrato: prévia de maquiagem e penteado, sala reservada em Campina Grande, colocação do véu e auxílio ao vestir.',
        JSON.stringify(['Data garantida em contrato', 'Prévia inclusa', 'Sala reservada para making of']),
        '/images/curated/thamires-rosary.jpg',
      ],
      [
        'maquiagem-editorial',
        'Maquiagem Social',
        'Pele bem preparada, leve e duradoura para casamentos, formaturas e ensaios, com acabamento que fotografa bonito sob flash ou luz natural.',
        JSON.stringify(['Preparação de pele completa', 'Cílios postiços inclusos', 'Longa duração']),
        '/images/curated/editorial-edilleny.jpg',
      ],
      [
        'penteado-escultural',
        'Penteado para Festas e Noivas',
        'Coques polidos, semipresos ou ondas soltas com movimento natural e fixação firme para aguentar toda a cerimônia e a festa.',
        JSON.stringify(['Proteção térmica', 'Fixação confortável', 'Acabamento limpo']),
        '/images/curated/social-karina.jpg',
      ],
      [
        'extensao-cilios',
        'Extensão de Cílios',
        'Aplicação fio a fio leve e personalizada para destacar o olhar no dia a dia ou em eventos, respeitando a saúde dos fios naturais.',
        JSON.stringify(['Desenho sob medida', 'Fios ultraleves', 'Higienização prévia']),
        '/images/curated/cilios-macro.jpg',
      ],
      [
        'brow-architecture',
        'Design de Sobrancelhas e Brow Lamination',
        'Alinhamento e design que respeitam o desenho natural do rosto, com hidratação dos fios para um acabamento limpo e harmônico.',
        JSON.stringify(['Design personalizado', 'Hidratação dos fios', 'Acabamento natural']),
        '/images/curated/editorial-edilleny-2.jpg',
      ],
      [
        'producao-gala',
        'Produção Completa (Make + Penteado)',
        'Combo integrado de maquiagem social e penteado no mesmo horário, pensado para madrinhas, mães de noivos e formandas.',
        JSON.stringify(['Maquiagem + penteado', 'Teste de tom de pele', 'Batom de retoque']),
        '/images/curated/social-ste.jpg',
      ],
    ];
    const updateSvc = db.prepare(
      'UPDATE services SET name = ?, description = ?, highlights_json = ?, image_url = ? WHERE slug = ?',
    );
    for (const [slug, name, desc, highlights, img] of updates) {
      updateSvc.run(name, desc, highlights, img, slug);
    }
  }

  const clientCount = (db.prepare('SELECT COUNT(*) as c FROM clients').get() as { c: number }).c;
  if (clientCount === 0) {
    const insertClient = db.prepare(`
      INSERT INTO clients (name, phone, email, instagram, skin_profile, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const clients = [
      ['Beatriz Cavalcanti', '(83) 99812-4410', 'beatriz.cavalcanti@email.com', '@biacavalcanti', 'Pele mista · Subtom neutro dourado', 'Noiva — casamento no Garden Hotel. Prefere iluminado sofisticado e coque baixo polido.'],
      ['Mariana Nóbrega', '(83) 99640-2198', 'mariana.nobrega@email.com', '@mariananobrega', 'Pele seca · Subtom quente', 'Cliente recorrente de maquiagem editorial e brow lamination.'],
      ['Camila Agra', '(83) 99104-8821', 'camila.agra@email.com', '@camilaagra', 'Pele oleosa · Subtom oliva', 'Madrinha de casamento. Gosta de olhos esfumados em marrom espresso e boca gloss nude.'],
      ['Fernanda Lacerda', '(83) 99923-1705', 'fernanda.lacerda@email.com', '@ferlacerda', 'Pele normal · Subtom neutro', 'Manutenção quinzenal de extensão de cílios tecnológica (efeito Fox Eyes suave).'],
      ['Juliana Medeiros', '(83) 99877-5312', 'juliana.medeiros@email.com', '@jumedeiros_', 'Pele sensível · Subtom frio rosado', 'Noiva de dezembro — já aprovou prévia. Evitar fragrâncias fortes no skincare.'],
      ['Letícia Vasconcelos', '(83) 99418-6090', 'leticia.v@email.com', '@leticiavasconcelos', 'Pele mista · Subtom quente', 'Formatura de Medicina — produção completa (Make + Penteado ondas).'],
      ['Rafaela Queiroz', '(83) 99312-7740', 'rafaela.queiroz@email.com', '@rafaqueiroz', 'Pele normal · Subtom dourado', 'Ensaio editorial de marca pessoal.'],
      ['Helena Monteiro', '(83) 99685-3019', 'helena.monteiro@email.com', '@helenamonteiro', 'Pele mista · Subtom neutro', 'Solicitou reserva pelo site para Dia da Noiva.'],
    ];

    for (const c of clients) {
      insertClient.run(...c);
    }
  }

  const apptCount = (db.prepare('SELECT COUNT(*) as c FROM appointments').get() as { c: number }).c;
  if (apptCount === 0) {
    const insertAppt = db.prepare(`
      INSERT INTO appointments
        (client_id, client_name, client_phone, service_id, service_name, category, date, time, duration_minutes, price, status, payment_method, source, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const appointments = [
      [1, 'Beatriz Cavalcanti', '(83) 99812-4410', 1, 'Dia da Noiva Privativo', 'Noivas', offsetDays(0), '09:30', 240, 2450, 'confirmado', 'PIX', 'WhatsApp', 'Prévia oficial + contrato fechado. Trazer véu e grinalda.'],
      [4, 'Fernanda Lacerda', '(83) 99923-1705', 4, 'Extensão de Cílios Tecnológica', 'Cílios', offsetDays(0), '14:30', 120, 260, 'confirmado', 'Cartão Crédito', 'Ateliê', 'Manutenção efeito Fox Eyes suave curvatura C.'],
      [3, 'Camila Agra', '(83) 99104-8821', 6, 'Produção Completa Madrinha & Gala', 'Maquiagem', offsetDays(0), '17:00', 150, 590, 'pendente', 'PIX', 'Site', 'Reserva recebida pelo configurador digital — pele velvet soft-matte.'],
      [8, 'Helena Monteiro', '(83) 99685-3019', 1, 'Contrato Noiva — Maison Privativo', 'Noivas', offsetDays(2), '10:00', 240, 2650, 'pendente', 'Transferência', 'Contrato Noiva', 'Pré-contrato enviado pelo site | Cerimônia Religiosa | +2 madrinhas previstas.'],
      [6, 'Letícia Vasconcelos', '(83) 99418-6090', 6, 'Produção Completa Madrinha & Gala', 'Maquiagem', offsetDays(1), '15:00', 150, 590, 'confirmado', 'PIX', 'WhatsApp', 'Baile de formatura — ondas acetinadas + glow dourado.'],
      [2, 'Mariana Nóbrega', '(83) 99640-2198', 5, 'Arquitetura de Sobrancelhas & Brow Lamination', 'Sobrancelhas', offsetDays(3), '11:00', 60, 175, 'confirmado', 'Cartão Débito', 'Ateliê', 'Alinhamento mensal e nutrição de queratina.'],
      [5, 'Juliana Medeiros', '(83) 99877-5312', 1, 'Dia da Noiva Privativo', 'Noivas', offsetDays(5), '08:30', 240, 2450, 'confirmado', 'PIX', 'WhatsApp', 'Dia oficial do casamento — equipe completa reservada.'],
      [7, 'Rafaela Queiroz', '(83) 99312-7740', 2, 'Maquiagem Social & Editorial', 'Maquiagem', offsetDays(-2), '10:00', 90, 360, 'concluido', 'PIX', 'Ateliê', 'Ensaio corporativo no estúdio — pele glass skin.'],
      [2, 'Mariana Nóbrega', '(83) 99640-2198', 2, 'Maquiagem Social & Editorial', 'Maquiagem', offsetDays(-4), '16:30', 90, 360, 'concluido', 'Cartão Crédito', 'WhatsApp', 'Evento noturno Campina Grande.'],
      [1, 'Beatriz Cavalcanti', '(83) 99812-4410', 3, 'Penteado Escultural & Noivas', 'Penteados', offsetDays(-7), '14:00', 90, 290, 'concluido', 'PIX', 'Ateliê', 'Ensaio pré-wedding.'],
    ];

    for (const a of appointments) {
      insertAppt.run(...a);
    }
  }

  const txCount = (db.prepare('SELECT COUNT(*) as c FROM transactions').get() as { c: number }).c;
  if (txCount === 0) {
    const insertTx = db.prepare(`
      INSERT INTO transactions (type, category, description, amount, date, payment_method, client_name, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transactions = [
      // Mês atual
      ['entrada', 'Noivas', 'Sinal 50% — Dia da Noiva (Juliana Medeiros)', 1225, offsetDays(-10), 'PIX', 'Juliana Medeiros', 'Reserva de data confirmada'],
      ['entrada', 'Noivas', 'Dia da Noiva Privativo — Beatriz Cavalcanti (Sinal)', 1450, offsetDays(-6), 'PIX', 'Beatriz Cavalcanti', 'Primeira parcela do pacote'],
      ['entrada', 'Maquiagem', 'Maquiagem Social & Editorial — Rafaela Queiroz', 360, offsetDays(-2), 'PIX', 'Rafaela Queiroz', 'Atendimento estúdio'],
      ['entrada', 'Maquiagem', 'Maquiagem Social & Editorial — Mariana Nóbrega', 360, offsetDays(-4), 'Cartão Crédito', 'Mariana Nóbrega', 'Pagamento integral'],
      ['entrada', 'Penteados', 'Penteado Escultural — Beatriz Cavalcanti', 290, offsetDays(-7), 'PIX', 'Beatriz Cavalcanti', 'Pré-wedding'],
      ['entrada', 'Noivas', 'Dia da Noiva Privativo — Clara Albuquerque', 2450, offsetDays(-9), 'Transferência', 'Clara Albuquerque', 'Pacote completo quitado'],
      ['entrada', 'Maquiagem', 'Produção Grupo 4 Madrinhas (Casamento Clara)', 2360, offsetDays(-9), 'PIX', 'Grupo Madrinhas', 'Atendimento conjunto no ateliê'],
      ['entrada', 'Cílios', 'Extensões Tecnológicas & Manutenções (Semana)', 1560, offsetDays(-5), 'Cartão Crédito', 'Agenda Cílios', '6 atendimentos semanais'],
      ['saida', 'Produtos & Insumos', 'Reposição Dior Backstage + Charlotte Tilbury', 1840, offsetDays(-8), 'Cartão Crédito', 'Importadora Oficial', 'Bases e pós translúcidos'],
      ['saida', 'Estrutura', 'Manutenção climatização e iluminação estúdio', 620, offsetDays(-3), 'PIX', 'Ateliê Campina Grande', 'Revisão mensal'],
      // Meses anteriores (para série histórica real no gráfico do CRM)
      ['entrada', 'Noivas', 'Faturamento Noivas & Sociais — Mês -1', 19400, offsetMonths(-1, 18), 'PIX', 'Fechamento mensal', '8 noivas + produções sociais'],
      ['saida', 'Produtos & Insumos', 'Insumos importados e estrutura — Mês -1', 4120, offsetMonths(-1, 22), 'Cartão Crédito', 'Fornecedores', 'Custos operacionais'],
      ['entrada', 'Noivas', 'Faturamento Noivas & Sociais — Mês -2', 22850, offsetMonths(-2, 16), 'PIX', 'Fechamento mensal', 'Alta temporada de casamentos'],
      ['saida', 'Produtos & Insumos', 'Reposição estoque & marketing — Mês -2', 4680, offsetMonths(-2, 20), 'Transferência', 'Fornecedores', 'Custos operacionais'],
      ['entrada', 'Maquiagem', 'Faturamento Ateliê — Mês -3', 17600, offsetMonths(-3, 15), 'PIX', 'Fechamento mensal', 'Formaturas e eventos sociais'],
      ['saida', 'Estrutura', 'Operação e insumos — Mês -3', 3850, offsetMonths(-3, 21), 'PIX', 'Fornecedores', 'Custos mensais'],
      ['entrada', 'Noivas', 'Faturamento Ateliê — Mês -4', 16200, offsetMonths(-4, 14), 'PIX', 'Fechamento mensal', 'Atendimentos regulares'],
      ['saida', 'Produtos & Insumos', 'Reposição skincare & cílios — Mês -4', 3490, offsetMonths(-4, 19), 'Cartão Crédito', 'Fornecedores', 'Custos mensais'],
    ];

    for (const tx of transactions) {
      insertTx.run(...tx);
    }
  }

  const invCount = (db.prepare('SELECT COUNT(*) as c FROM inventory_items').get() as { c: number }).c;
  if (invCount === 0) {
    const insertInv = db.prepare(`
      INSERT INTO inventory_items (name, brand, category, sku, quantity, min_quantity, unit, unit_cost, expiry_date, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const items = [
      ['Base Backstage Face & Body (Tons 2W/3W)', 'Dior', 'Pele', 'DIOR-FB-23W', 5, 3, 'frascos', 295, '2027-08-30', 'Best-seller para pele blindada luminosa'],
      ['Pó Compacto Airbrush Flawless Finish', 'Charlotte Tilbury', 'Pele', 'CT-AF-02', 2, 3, 'un', 310, '2027-05-15', 'Reposição urgente — alta saída em noivas'],
      ['Corretivo Radiant Creamy (Custard / Ginger)', 'NARS', 'Pele', 'NARS-RC-CG', 4, 2, 'un', 225, '2027-09-20', 'Acabamento fotográfico sem acumular'],
      ['Bruma Fixadora Prep + Prime Fix+', 'MAC Cosmetics', 'Pele', 'MAC-FP-100', 1, 3, 'frascos', 189, '2027-04-10', 'Estoque crítico — solicitar pedido'],
      ['Pó Solto Translúcido Setting Powder', 'Laura Mercier', 'Pele', 'LM-TP-01', 3, 2, 'potes', 280, '2027-11-01', 'Ideal para selagem sob luz de flash'],
      ['Sérum Hidratante Pré-Make Rose Glow', 'Embryolisse', 'Skincare', 'EMB-LC-75', 6, 3, 'bisnagas', 148, '2027-10-12', 'Preparação essencial para peles secas e noivas'],
      ['Bandeja Fios Tecnológicos 5D Curvatura C', 'Nagaraku Luxury', 'Cílios', 'NAG-5D-C', 9, 4, 'caixas', 54, '2028-01-30', 'Mix 8mm a 13mm — ultra leveza'],
      ['Adesivo Profissional Retenção HS-10', 'Elite Lash', 'Cílios', 'ELT-HS10', 1, 2, 'frascos', 128, '2027-02-28', 'Controlar umidade; comprar lote novo'],
      ['Kit Brow Lamination Nutri-Keratin', 'RefectoCil', 'Sobrancelhas', 'REF-BL-01', 3, 2, 'kits', 215, '2027-07-18', 'Rendimento médio de 18 atendimentos por kit'],
      ['Spray Fixador Seco Shaper Fierce', 'Sebastian', 'Cabelos', 'SEB-SF-400', 4, 2, 'frascos', 178, '2028-03-01', 'Fixação invisível para coques e ondas'],
      ['Gloss Labial Lip Maximizer 001 / 012', 'Dior', 'Lábios', 'DIOR-LM-01', 4, 2, 'un', 245, '2027-06-25', 'Uso com aplicador descartável individual'],
      ['Aplicadores Descartáveis Labiais & Cílios (Pack 100)', 'Aura Atelier Supply', 'Descartáveis', 'AURA-DS-100', 8, 4, 'pacotes', 32, '2029-12-31', 'Protocolo rigoroso de biossegurança'],
    ];

    for (const item of items) {
      insertInv.run(...item);
    }
  }
}
