<div align="center">

<img src="docs/screenshots/01-hero.png" alt="Aura Beauty Concept — Site editorial de beleza e CRM privativo" width="100%">

# Aura Beauty Concept · Site editorial de beleza e CRM privativo

**Plataforma completa desenvolvida sob medida para o estúdio Aura Beauty Concept (Samya Wanderley — Campina Grande, PB):** vitrine editorial de alto padrão com portfólio real de noivas, simulador de contrato e agendamento online integrados em tempo real a um CRM executivo com agenda arrastável, faturamento e estoque.

<p>
  <a href="https://arthurkyo.github.io/aura-beauty-concept/"><img src="https://img.shields.io/badge/▶_Ver_site_ao_vivo-D6B9A9?style=for-the-badge&logoColor=140E0C" alt="Ver site ao vivo"></a>
  <a href="https://arthurkyo.github.io/aura-beauty-concept/login"><img src="https://img.shields.io/badge/Abrir_CRM-8C6453?style=for-the-badge&logoColor=FFFFFF" alt="Abrir CRM"></a>
  <a href="#site-público"><img src="https://img.shields.io/badge/Site_Editorial-0A0808?style=for-the-badge&logoColor=F5EFEA" alt="Site Editorial"></a>
  <a href="#como-executar-localmente"><img src="https://img.shields.io/badge/Como_Executar-1C1513?style=for-the-badge&logoColor=F5EFEA" alt="Como Executar"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion">
  <img src="https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5">
  <img src="https://img.shields.io/badge/SQLite_Nativo-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite Nativo">
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod">
  <img src="https://img.shields.io/badge/Node.js_22.5+-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 22.5+">
</p>

</div>

### Destaques

| | |
|---|---|
| 🎬 **Abertura autoral** | Sequência silenciosa de ~2,6s com 3 frames reais do estúdio, desenho vetorial SVG da marca *AURA* por Samya Wanderley e cortina limpa — com botão `Pular` e `Rever abertura` |
| 🖋️ **Direção editorial real** | Tipografia `Instrument Serif` + `Instrument Sans`, fotografia real sem repetição entre seções, placas retas (`4px`) e estética livre de clichês genéricos de IA |
| 👰 **Portfólio de Noivas + Lightbox** | Histórias reais (Lethycia, Thamires e Helena Costa) com enquadramento proporcional para retratos, galeria em tela cheia via `Portal` e atalho *"Usar como referência"* |
| 📜 **Contrato de Noiva animado** | Baralho controlado pelo scroll onde os pacotes laterais emergem de trás do pacote central, simulador vivo com madrinhas + sinal de 30%, integração direta ao CRM e FAQ real |
| 🃏 **Serviços com cards recolhendo** | 6 serviços reais do estúdio em cards `sticky` que encolhem, escurecem e deslizam sob o próximo conforme a rolagem, com drawer de agendamento online |
| 🗓️ **Agenda semanal arrastável** | Grade Drag-and-Drop com bloqueio duplo contra choque de horário (`HTTP 409`), salto rápido por mês/data, mini-calendário interativo, movimentação entre meses e **Desfazer** em 1 clique |
| 📊 **Gráficos com Motion** | Evolução de faturamento alternando entre **Barras** e **Curva** com tooltip flutuante, rosca (*donut*) por categoria sem clipping e meta mensal editável |
| 💸 **Faturamento atômico e Estoque** | Concluir um atendimento lança a receita automaticamente no caixa em transação SQLite, com exportação `.csv`, alertas de reposição e histórico de clientes |

> **Demonstração online:** [arthurkyo.github.io/aura-beauty-concept](https://arthurkyo.github.io/aura-beauty-concept/) · **Acesso ao CRM:** [arthurkyo.github.io/aura-beauty-concept/login](https://arthurkyo.github.io/aura-beauty-concept/login) (clique em *Acesso de demonstração* → *Preencher credenciais* → *Entrar*). Na versão online do GitHub Pages, um motor local em `localStorage` reproduz todo o fluxo real (agendamentos, Contrato de Noiva, trava contra choque de horário `409`, arrastar na agenda, faturamento atômico e estoque) direto no navegador. Rodando localmente com `npm run dev`, o projeto conecta na API Express + banco SQLite real.

---

## Sumário

1. [Site público](#site-público)
2. [CRM privativo](#crm-privativo)
3. [Identidade visual e direção Anti-IA](#identidade-visual-e-direção-anti-ia)
4. [Regras de negócio](#regras-de-negócio)
5. [Como executar localmente](#como-executar-localmente)
6. [Arquitetura](#arquitetura)
7. [Testes automatizados](#testes-automatizados)
8. [Como o projeto foi construído](#como-o-projeto-foi-construído)

---

## Site público

### Abertura autoral e Hero editorial (`/`)
- Abertura cinematográfica curta (~2,6s) sem contador falso `0–100` e sem partículas de canvas: alternância suave de 3 fotos reais, traçado vetorial SVG do wordmark `AURA` em marfim sólido e revelação em cortina para o Hero.
- Barra de navegação focada 100% na cliente (`Sobre`, `Noivas`, `Contrato de Noiva`, `Serviços` e `Agendar`) — sem duplicação de selo/logo e sem expor link de CRM no menu público (o acesso interno fica discreto em **Área da equipe** no rodapé).
- Hero em duas colunas com `Instrument Serif` sólido + itálico bronze (`#D6B9A9`) e retrato vertical em placa reta `4:5` com paralaxe sutil no scroll.

### Sobre o estúdio (`#atelie`)
- Layout editorial assimétrico em 2 colunas: díptico exclusivo da fundadora Samya Wanderley em atendimento e retrato à esquerda; história real, grade `2×2` de informações práticas (cidade, horário de funcionamento, atendimento de noivas e Instagram) e CTAs diretos à direita.
- Parágrafo com revelação progressiva calibrada ao scroll (`useScroll`) mantendo 100% de nitidez quando centralizado na tela.

![Seção Sobre — Samya Wanderley](docs/screenshots/02-sobre.png)

### Portfólio real de Noivas (`#noivas`)
- 3 histórias reais empilhadas em cards `sticky` (**Lethycia**, **Thamires** e **Helena Costa**) com grades proporcionais à orientação de cada fotografia (layout cinematográfico combinando paisagens e retratos + trípticos verticais `3:4`) para nunca cortar rostos ou véus.
- **Lightbox em tela cheia** renderizado via `createPortal` com navegação por teclado, filtro por noiva e botão **Usar como referência**, que rola até o Contrato de Noiva preenchendo automaticamente o estilo escolhido.

![Portfólio real de Noivas](docs/screenshots/03-noivas-portfolio.png)

### Contrato de Noiva, Simulador e FAQ (`#contrato-noiva`)
- Transição arquitetônica reta (`border-radius: 0`) do obsidian para o papel algodão quente (`#F5EFEA`).
- **Baralho emergente do centro**: ao entrar na seção, apenas o pacote central (*Dia da Noiva Completo*) aparece em destaque; ao rolar, *Noiva Clássica* e *Noiva Exclusiva + Retoque* deslizam suavemente de trás dele até formar a grade completa de 3 colunas.
- **Simulador de reserva em tempo real**: calcula pacote + acompanhantes extras (mãe/madrinhas) + sinal de 30% com números animados (`AnimatedCurrency`) e grava a solicitação direto no CRM com selo dedicado `Contrato Noiva`.

![Contrato de Noiva — Pacotes abertos em 3 colunas](docs/screenshots/04-contrato-noiva.png)

- **Dúvidas frequentes reais**: acordeão editorial em duas colunas respondendo às perguntas que noivas realmente fazem no WhatsApp (antecedência, prévia de 30 a 45 dias sob luz natural e flash, horários para mãe e madrinhas e sinal de garantia da data).

![Dúvidas frequentes de Noivas](docs/screenshots/05-faq-noivas.png)

### Serviços do Estúdio (`#servicos`)
- Catálogo alimentado diretamente pela API SQLite com 6 serviços (*Dia da Noiva Completo*, *Maquiagem Social*, *Penteado para Festas e Noivas*, *Extensão de Cílios*, *Design de Sobrancelhas e Brow Lamination* e *Produção Completa*).
- **Cards `sticky` que se escondem no scroll**: cada serviço permanece ancorado enquanto encolhe, escurece com um véu sutil e se recolhe atrás do próximo card.
- Agendamento online via **Drawer lateral** (`BookingDrawer`) gravando diretamente na agenda do estúdio e validando disponibilidade de horário.

![Serviços do Estúdio — Cards recolhendo no scroll](docs/screenshots/06-servicos-estudio.png)

---

## CRM privativo

### Acesso restrito da equipe (`/login`)
- Autenticação real com senha protegida por `scrypt` + `timingSafeEqual` e sessão assinada com HMAC-SHA256 (`node:crypto`).
- Tela de login limpa em duas colunas com fotografia editorial à esquerda e formulário em porcelana clara à direita. As credenciais de demonstração local ficam recolhidas dentro do controle discreto **Acesso de demonstração** (`<details>`), preservando aparência de produção.

![Login privativo — Área da equipe](docs/screenshots/07-login.png)

### Visão geral com gráficos Motion (`/crm`)
- Interface em tema claro confortável **Warm Porcelain (`#F5F1EC`)** com cartões brancos (`#FFFFFF`), tinta espresso (`#1C1513`), acento cacau-bronze (`#8C6453`) e tipografia executiva `Geist` + `Geist Mono` (`tabular-nums`).
- **4 KPIs principais**: faturamento do mês com progresso sobre a meta, resultado líquido com ticket médio, agenda próxima com pedidos vindos do site e alertas de estoque baixo.
- **Evolução de faturamento**: alternância animada entre **Barras** e **Curva** nos últimos 5 meses, com tooltip flutuante detalhando entradas, saídas e margem líquida.
- **Receita por categoria**: gráfico de rosca (*donut*) interativo empilhado verticalmente para leitura sem cortes em qualquer resolução.

![CRM — Visão geral com gráficos Motion](docs/screenshots/08-crm-visao-geral.png)

### Agenda visual arrastável (Drag & Drop)
- **Arrastar e soltar**: a proprietária arrasta qualquer card para outro dia ou faixa horária livre sem excluir nem recriar o atendimento, com **Desfazer** em 1 clique no toast de confirmação.
- **Bloqueio de choque de horários**: impede duas clientes ativas na mesma faixa horária — no frontend o slot ocupado exibe cadeado em vermelho ao arrastar, e no backend a API rejeita com `HTTP 409 Conflict`.
- **Navegação instantânea para meses futuros**: filtro direto por **Mês**, campo **Ir para data**, **Mini-Calendário mensal** com pontos indicadores de atendimento/noiva, movimentação direta entre meses no inspetor do card e botão compacto **? Dicas** com popover sob demanda.

![CRM — Agenda semanal arrastável](docs/screenshots/09-crm-agenda.png)

### Faturamento, Estoque e Clientes
- **Faturamento e caixa**: curva financeira mensal, meta editável persistida no SQLite, registro manual de entradas/despesas e exportação completa em `.csv`.
- **Estoque de produtos**: controle de itens da bancada (marca, SKU, custo unitário, validade, quantidade mínima), ajuste rápido `+`/`-` com proteção contra saldo negativo e alerta automático de reposição.
- **Clientes**: histórico de atendimentos, valor total investido, observações de pele/estilo e atalho direto para WhatsApp.

![CRM — Faturamento e caixa](docs/screenshots/10-crm-faturamento.png)

---

## Identidade visual e direção Anti-IA

Um dos focos centrais deste projeto foi construir um sistema **dual** sem parecer template gerado por IA:

| Camada | Paleta | Tipografia | Direção visual |
|---|---|---|---|
| **Site Público (`/`)** | Obsidian `#0A0808` × Papel Algodão `#F5EFEA` × Cashmere `#D6B9A9` | `Instrument Serif` + `Instrument Sans` | Contenção editorial: placas retas `4px`, botões planos `3px`, texto sólido sem gradiente, zero canvas de partículas, zero badges flutuantes sobre fotos e zero fotos repetidas entre seções |
| **Login & CRM (`/login`, `/crm`)** | Warm Porcelain `#F5F1EC` × Branco `#FFFFFF` × Espresso `#1C1513` × Cacau `#8C6453` | `Geist` + `Geist Mono` | Alta legibilidade operacional: números tabulares, gráficos limpos sem clipping, agenda visual arrastável e ajuda recolhida em `? Dicas` |

---

## Regras de negócio

1. **Uma cliente por faixa horária (`HTTP 409 TIME_SLOT_CONFLICT`)**: `AppointmentService.assertSlotAvailable()` valida tanto criações públicas quanto criações/reagendamentos no CRM, bloqueando qualquer sobreposição de atendimento ativo (não cancelado) na mesma data e hora.
2. **Faturamento atômico ao concluir atendimento**: mudar o status de um agendamento para `concluido` grava automaticamente o lançamento correspondente em `transactions` dentro da mesma transação SQLite, sem duplicar receitas.
3. **Integridade de estoque**: ajustes negativos que levariam um produto abaixo de zero são recusados com erro de validação pela API.
4. **Respeito a acessibilidade e portabilidade**: todas as animações respeitam `prefers-reduced-motion`, caminhos são 100% relativos via `node:path` e a rolagem horizontal usa `overflow-x: clip` para preservar `position: sticky`.

---

## Como executar localmente

### Pré-requisitos
- **Node.js 22.5+** (utiliza o módulo nativo `node:sqlite`, dispensando compilação C++ ou Docker).

### Passo a passo

1. Clone o repositório e instale as dependências:
   ```bash
   git clone https://github.com/ArthurKyo/aura-beauty-concept.git
   cd aura-beauty-concept
   npm ci
   ```

2. (Opcional) Copie o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   ```

3. Inicie em modo desenvolvimento (API Express na porta `3001` + frontend Vite na porta `5173`):
   ```bash
   npm run dev
   ```

4. Ou execute o build de produção servido em uma única porta (`http://127.0.0.1:3001`):
   ```bash
   npm run build
   npm start
   ```

### Acesso local ao CRM
Na primeira inicialização, o banco `./data/aura-beauty.db` é criado e populado automaticamente com o catálogo do estúdio, histórico financeiro e a conta da proprietária (configuráveis no `.env`):

| Campo | Valor padrão local |
|---|---|
| **URL** | `http://127.0.0.1:3001/login` |
| **E-mail** | `samya@aurabeautyconcept.com.br` |
| **Senha** | `Aura@2026` |

---

## Arquitetura

```mermaid
flowchart LR
    subgraph Client ["Frontend (React 19 + TypeScript + Framer Motion)"]
        PUB["Site Público (/)<br/>Abertura · Hero · Sobre · Noivas · Contrato + FAQ · Serviços"]
        AUTH["Login Privativo (/login)"]
        CRM["CRM Executivo (/crm)<br/>Visão Geral · Agenda Drag-and-Drop · Faturamento · Estoque · Clientes"]
    end

    subgraph Server ["Backend (Express 5 + Zod + node:crypto)"]
        API["REST API (/api/*)"]
        SVC["Services<br/>Auth · Appointments (409 Lock) · Finance · Inventory · Dashboard"]
    end

    DB[("SQLite Nativo<br/>data/aura-beauty.db")]

    PUB -->|"POST /api/public/appointments"| API
    AUTH -->|"POST /api/auth/login"| API
    CRM -->|"Bearer HMAC Token"| API
    API --> SVC --> DB
```

### Estrutura de pastas

```text
aura-beauty-concept/
├── docs/screenshots/          # Capturas reais de todas as telas do projeto
├── public/images/curated/     # Fotografias reais do estúdio (sem repetição por seção)
├── scripts/dev.mjs            # Orquestrador multiplataforma (macOS, Linux e Windows)
├── server/
│   ├── src/
│   │   ├── db/                # Schema, seed inicial e migração automática SQLite
│   │   ├── middleware/        # Autenticação Bearer HMAC-SHA256 e tratamento de erros
│   │   ├── routes/            # Rotas públicas e privadas do CRM
│   │   ├── services/          # Regras de negócio (bloqueio 409, caixa atômico, KPIs)
│   │   └── utils/             # Hash scrypt, tokens e validação Zod
│   └── tests/api.test.ts      # Suíte de 10 testes de integração ponta a ponta
└── src/
    ├── components/
    │   ├── crm/               # Gráficos Motion, Agenda Arrastável e módulos do CRM
    │   ├── motion/            # Abertura SVG e primitivas Framer Motion
    │   └── sections/          # Sobre, Portfólio de Noivas e Serviços
    ├── data/                  # Portfólio real de noivas, pacotes contratuais e FAQ
    ├── pages/                 # HomePage, LoginPage e CrmPage
    └── styles/                # Tokens, sistema editorial e tema Warm Porcelain CRM
```

### Principais endpoints da API

| Rota | Acesso | Descrição |
|---|---|---|
| `GET /api/health` | Público | Status da API |
| `GET /api/public/services` | Público | Catálogo de serviços do estúdio |
| `POST /api/public/appointments` | Público | Cria agendamento ou consulta de `Contrato Noiva` (com validação `409`) |
| `POST /api/auth/login` / `GET /api/auth/me` | Público / Auth | Autenticação da proprietária e validação de sessão |
| `GET /api/dashboard` | Privado | KPIs, séries mensais, receita por categoria e próximos atendimentos |
| `GET/POST/PATCH/DELETE /api/appointments` | Privado | Gestão de agenda, drag-and-drop parcial, bloqueio `409` e faturamento atômico |
| `GET/POST /api/finance` / `PATCH /api/finance/goal` | Privado | Fluxo de caixa, lançamentos manuais e atualização de meta mensal |
| `GET/POST/PATCH/DELETE /api/inventory` | Privado | CRUD de produtos e ajuste de estoque protegido contra saldo negativo |
| `GET /api/clients` | Privado | Relação de clientes com visitas e total investido |

---

## Testes automatizados

```bash
npm run typecheck   # Validação estrita de TypeScript (cliente + servidor)
npm test            # 10 testes de integração da API (node:test + SQLite isolado)
```

Cobertura validada na suíte `server/tests/api.test.ts`:
- Health check e catálogo público de serviços;
- Bloqueio `HTTP 401` em rotas protegidas do CRM sem token;
- Rejeição de credenciais inválidas e login válido com token assinado;
- Fluxo completo: reserva pública → exibição no CRM → faturamento atômico ao concluir;
- CRUD de estoque com recusa de saldo negativo;
- Indicadores do dashboard executivo e persistência de meta mensal;
- Fallback SPA em navegação direta para `/login` e `/crm`;
- Registro de pré-contrato de noiva com selo `Contrato Noiva`;
- Reagendamento parcial por drag-and-drop preservando demais campos;
- Bloqueio `HTTP 409 Conflict` impedindo duas clientes na mesma data e hora.

---

## Como o projeto foi construído

O produto evoluiu em ciclos iterativos orientados por revisão visual real no navegador (`1440×900`):

1. **Base full-stack portátil**: arquitetura React + Express + SQLite nativo com autenticação `scrypt`, banco auto-inicializável e scripts multiplataforma.
2. **Curadoria real do estúdio**: integração das fotografias reais do `@aurabeautyconcept_` sem repetição entre seções, reconstrução vetorial da marca *AURA* em SVG e criação do módulo de **Contrato de Noiva** conectado ao CRM.
3. **Coreografia de movimento**: desenvolvimento da abertura autoral (~2,6s), do *Center-Card Emerging Deck* nos pacotes de noiva e dos *Receding Sticky Cards* em serviços, usando `overflow-x: clip` e `createPortal`.
4. **CRM moderno em Warm Porcelain**: migração do painel escuro para o tema claro `#F5F1EC` com `Geist` + `Geist Mono`, gráficos interativos em Motion (corrigindo clipping no Donut), agenda semanal arrastável, trava dupla contra choque de horário (`HTTP 409`) e salto direto para meses futuros + mini-calendário.
5. **Auditoria Anti-IA completa**: remoção sistemática de todos os clichês visuais e textuais de IA (orbs em canvas, texto com gradiente, pílulas com brilho, arco Canva, badge flutuante sobre foto, contador fake `0–100`, jargões inflados e banners permanentes), inclusão de FAQ real de noivas e ocultação das credenciais de demonstração em `<details>`.

---

<div align="center">
  Desenvolvido por <a href="https://github.com/ArthurKyo">Arthur Kyo</a> · Projeto sob medida para <strong>Aura Beauty Concept — Samya Wanderley</strong> (Campina Grande, PB).
</div>
