import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, Check, ChevronDown, Minus, Plus, ShieldCheck } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import {
  BRIDAL_CONTRACT_TIERS,
  BRIDAL_FAQ_ITEMS,
  EXTRA_COMPANION_PRICE,
  type BridalContractTier,
} from '../data/bridalPortfolio';
import {
  AURA_WHATSAPP_URL,
  formatCurrency,
  formatDateBr,
  getTodayIso,
} from '../lib/format';
import {
  AnimatedCurrency,
  EDITORIAL_EASE,
  HairlineDraw,
  RevealBlock,
} from './motion/MotionPrimitives';
import {
  FadeIn,
  GhostPillButton,
  LuxuryAuraButton,
} from './motion/MotionSitesPrimitives';

interface BridalContractSectionProps {
  externalReferenceNote: string;
}

const CEREMONY_TYPES = [
  'Religioso na Igreja',
  'Campo / Pôr do Sol',
  'Civil Intimista',
  'Festa Noturna',
];

const GUARANTEES = [
  {
    title: 'Data garantida em contrato',
    desc: 'Bloqueio formal do seu horário mediante sinal de 30%.',
  },
  {
    title: 'Prévia sem pressa',
    desc: 'Testamos maquiagem, penteado e véu sob luz natural e flash.',
  },
  {
    title: 'Espaço reservado no estúdio',
    desc: 'Ambiente calmo em Campina Grande para você e seu fotógrafo.',
  },
  {
    title: 'Mãe da noiva e madrinhas',
    desc: 'Horários organizados juntas para todo mundo sair no tempo certo.',
  },
];

function useIsDesktop(breakpoint = 1024): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= breakpoint : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isDesktop;
}

/**
 * Center-Card Emerging Deck:
 * Starts showing ONLY the center package ("Dia da Noiva Completo").
 * As the visitor scrolls slightly down, "Noiva Clássica" (left) and "Noiva Exclusiva + Retoque"
 * (right) glide smoothly out from behind the center card into a 3-column layout.
 */
function ContractDeckReveal({
  selectedTierId,
  onSelectTier,
}: {
  selectedTierId: BridalContractTier['id'];
  onSelectTier: (tierId: BridalContractTier['id']) => void;
}) {
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [isUnfolded, setIsUnfolded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start 22%', 'end 92%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    mass: 0.34,
  });

  useMotionValueEvent(smooth, 'change', (latest) => {
    setIsUnfolded(latest > 0.34);
  });

  const leftX = useTransform(smooth, [0, 0.14, 0.72, 1], ['105%', '105%', '0%', '0%']);
  const leftScale = useTransform(smooth, [0, 0.14, 0.72, 1], [0.88, 0.88, 1, 1]);
  const leftRotate = useTransform(smooth, [0, 0.14, 0.45, 0.72, 1], [0, 0, -3.2, 0, 0]);
  const sideOpacity = useTransform(smooth, [0, 0.14, 0.32, 1], [0, 0, 1, 1]);

  const rightX = useTransform(smooth, [0, 0.14, 0.72, 1], ['-105%', '-105%', '0%', '0%']);
  const rightScale = useTransform(smooth, [0, 0.14, 0.72, 1], [0.88, 0.88, 1, 1]);
  const rightRotate = useTransform(smooth, [0, 0.14, 0.45, 0.72, 1], [0, 0, 3.2, 0, 0]);

  const centerScale = useTransform(smooth, [0, 0.18, 0.72, 1], [1.03, 1.03, 1, 1]);

  const cueOpacity = useTransform(smooth, [0, 0.16, 0.34], [1, 1, 0]);
  const cueY = useTransform(smooth, [0, 0.34], [0, 12]);

  const handleRevealScroll = () => {
    const el = runwayRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const targetY = window.scrollY + rect.top + el.offsetHeight * 0.48;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const renderTierCard = (tier: BridalContractTier) => {
    const isSelected = tier.id === selectedTierId;
    return (
      <article
        className={`contract-tier ${tier.featured ? 'contract-tier--featured' : ''} ${
          isSelected ? 'contract-tier--selected' : ''
        }`}
      >
        <div className="contract-tier__top">
          {tier.featured ? (
            <span className="contract-tier__label">Mais escolhido</span>
          ) : (
            <span className="contract-tier__eyebrow">
              {tier.id === 'essencia' ? 'Opção 01' : 'Opção 03'}
            </span>
          )}
          <h3 className="contract-tier__name">{tier.name}</h3>
          <p className="contract-tier__tagline">{tier.tagline}</p>
          <div className="contract-tier__price tabular">{formatCurrency(tier.price)}</div>
        </div>

        <ul className="contract-tier__list">
          {tier.includes.map((clause) => (
            <li key={clause}>
              <Check size={15} strokeWidth={1.7} />
              <span>{clause}</span>
            </li>
          ))}
        </ul>

        {tier.featured ? (
          <LuxuryAuraButton
            style={{ width: '100%' }}
            onClick={() => {
              onSelectTier(tier.id);
              const formEl = document.getElementById('pre-contrato-dossier');
              if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            {isSelected ? 'Pacote selecionado' : 'Escolher este pacote'}
          </LuxuryAuraButton>
        ) : (
          <GhostPillButton
            tone="dark"
            style={{ width: '100%' }}
            onClick={() => {
              onSelectTier(tier.id);
              const formEl = document.getElementById('pre-contrato-dossier');
              if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            {isSelected ? 'Pacote selecionado' : `Escolher ${tier.name}`}
          </GhostPillButton>
        )}
      </article>
    );
  };

  if (!isDesktop || prefersReduced) {
    return (
      <div className="contract-tiers">
        {BRIDAL_CONTRACT_TIERS.map((tier, idx) => (
          <FadeIn key={tier.id} delay={idx * 0.08} y={20}>
            {renderTierCard(tier)}
          </FadeIn>
        ))}
      </div>
    );
  }

  return (
    <div ref={runwayRef} className="contract-deck-runway">
      <div className="contract-deck-sticky">
        <div className="contract-deck-grid">
          {BRIDAL_CONTRACT_TIERS.map((tier, idx) => {
            if (idx === 0) {
              return (
                <motion.div
                  key={tier.id}
                  className="contract-deck-card contract-deck-card--left"
                  style={{
                    x: leftX,
                    scale: leftScale,
                    rotate: leftRotate,
                    opacity: sideOpacity,
                    zIndex: 1,
                    pointerEvents: isUnfolded ? 'auto' : 'none',
                  }}
                >
                  {renderTierCard(tier)}
                </motion.div>
              );
            }

            if (idx === 1) {
              return (
                <motion.div
                  key={tier.id}
                  className="contract-deck-card contract-deck-card--center"
                  style={{
                    scale: centerScale,
                    zIndex: 3,
                  }}
                >
                  {renderTierCard(tier)}
                </motion.div>
              );
            }

            return (
              <motion.div
                key={tier.id}
                className="contract-deck-card contract-deck-card--right"
                style={{
                  x: rightX,
                  scale: rightScale,
                  rotate: rightRotate,
                  opacity: sideOpacity,
                  zIndex: 2,
                  pointerEvents: isUnfolded ? 'auto' : 'none',
                }}
              >
                {renderTierCard(tier)}
              </motion.div>
            );
          })}
        </div>

        <motion.div
          className="contract-deck-cue"
          style={{
            opacity: cueOpacity,
            y: cueY,
            pointerEvents: isUnfolded ? 'none' : 'auto',
          }}
        >
          <button
            type="button"
            className="contract-deck-cue__btn"
            onClick={handleRevealScroll}
          >
            <span>Ver as outras duas opções</span>
            <ArrowDown size={14} strokeWidth={1.7} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

function BridalFaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bridal-faq">
      <div className="bridal-faq__head">
        <p className="paper-kicker">Dúvidas frequentes</p>
        <h3 className="bridal-faq__title">Antes de fechar seu contrato</h3>
      </div>

      <div className="bridal-faq__list">
        {BRIDAL_FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question} className="bridal-faq__item">
              <button
                type="button"
                className="bridal-faq__trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={17}
                  strokeWidth={1.6}
                  style={{
                    transform: isOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.22s ease',
                    flexShrink: 0,
                  }}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p className="bridal-faq__answer">{item.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BridalContractSection({ externalReferenceNote }: BridalContractSectionProps) {
  const prefersReduced = useReducedMotion();
  const [selectedTierId, setSelectedTierId] = useState<BridalContractTier['id']>('maison');
  const [companions, setCompanions] = useState(0);
  const [ceremonyType, setCeremonyType] = useState(CEREMONY_TYPES[0]);
  const [weddingDate, setWeddingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 60);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [ceremonyTime, setCeremonyTime] = useState('16:30');
  const [brideName, setBrideName] = useState('');
  const [bridePhone, setBridePhone] = useState('');
  const [venue, setVenue] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    id: number;
    brideName: string;
    tierName: string;
    weddingDate: string;
    total: number;
    deposit: number;
  } | null>(null);

  useEffect(() => {
    if (externalReferenceNote) {
      setNotes((prev) =>
        prev.includes(externalReferenceNote)
          ? prev
          : prev
            ? `${externalReferenceNote}\n${prev}`
            : externalReferenceNote,
      );
    }
  }, [externalReferenceNote]);

  const selectedTier =
    BRIDAL_CONTRACT_TIERS.find((t) => t.id === selectedTierId) ?? BRIDAL_CONTRACT_TIERS[1];

  const companionsTotal = companions * EXTRA_COMPANION_PRICE;
  const grandTotal = selectedTier.price + companionsTotal;
  const reservationDeposit = Math.round(grandTotal * 0.3);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const compiledNotes = [
      `Cerimônia: ${ceremonyType}`,
      companions > 0
        ? `Acompanhantes extras: ${companions} (+${formatCurrency(companionsTotal)})`
        : 'Sem acompanhantes extras',
      venue.trim() ? `Local: ${venue.trim()}` : null,
      notes.trim() ? `Observações da noiva: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const res = await api.createPublicBooking({
        client_name: brideName,
        client_phone: bridePhone,
        service_name: selectedTier.name,
        category: 'Noivas',
        date: weddingDate,
        time: ceremonyTime,
        price: grandTotal,
        duration_minutes: selectedTier.durationMinutes,
        source: 'Contrato Noiva',
        notes: compiledNotes,
      });

      setReceipt({
        id: res.appointment.id,
        brideName,
        tierName: selectedTier.name,
        weddingDate,
        total: grandTotal,
        deposit: reservationDeposit,
      });
      setBrideName('');
      setBridePhone('');
      setVenue('');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível enviar a consulta. Verifique os campos e tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contrato-noiva" className="contract-section">
      <div className="editorial-inner">
        <div className="contract-header">
          <FadeIn delay={0} y={20} className="contract-header__left">
            <span className="paper-kicker">Agenda de Noivas 2026 / 2027</span>
            <h2 className="contract-title">Contrato de Noiva</h2>
            <p className="paper-lead">
              Escolha o formato que combina com o seu casamento, simule mãe e madrinhas e consulte
              a disponibilidade da sua data diretamente com Samya Wanderley.
            </p>
          </FadeIn>

          <div className="contract-guarantees">
            {GUARANTEES.map((g, idx) => (
              <FadeIn key={g.title} delay={idx * 0.05} y={12} className="contract-guarantee">
                <HairlineDraw tone="paper" delay={idx * 0.05} />
                <strong style={{ marginTop: '0.75rem' }}>{g.title}</strong>
                <span>{g.desc}</span>
              </FadeIn>
            ))}
          </div>
        </div>

        {/* Center-Emerging Three-Card Bridal Contract Deck */}
        <ContractDeckReveal
          selectedTierId={selectedTierId}
          onSelectTier={(tierId) => setSelectedTierId(tierId)}
        />

        {/* Pre-Contract Consultation Form & Live Summary */}
        <div id="pre-contrato-dossier" className="dossier-grid">
          <RevealBlock className="dossier-form-wrap">
            <div className="dossier-form-head">
              <h3 className="dossier-heading">Consultar disponibilidade da sua data</h3>
              <p className="dossier-sub">
                Preencha os dados do casamento. Retornamos pelo WhatsApp para alinhar os detalhes e
                emitir o contrato oficial.
              </p>
            </div>

            <AnimatePresence mode="wait">
              {receipt ? (
                <motion.div
                  key="receipt"
                  className="dossier-receipt"
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                >
                  <div className="dossier-receipt__badge">
                    <ShieldCheck size={18} strokeWidth={1.6} />
                    <span>Consulta #{String(receipt.id).padStart(4, '0')} enviada</span>
                  </div>
                  <h4 className="dossier-receipt__title">
                    Recebemos sua consulta de data, {receipt.brideName}.
                  </h4>
                  <p className="dossier-receipt__body">
                    Registramos seu interesse em <strong>{receipt.tierName}</strong> para{' '}
                    <strong>{formatDateBr(receipt.weddingDate)}</strong> (estimativa de{' '}
                    <strong>{formatCurrency(receipt.total)}</strong>, sinal de reserva{' '}
                    <strong>{formatCurrency(receipt.deposit)}</strong>). Nossa equipe responderá em
                    breve pelo WhatsApp.
                  </p>
                  <div className="dossier-receipt__actions">
                    <LuxuryAuraButton
                      tone="dark"
                      href={AURA_WHATSAPP_URL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Conversar no WhatsApp
                    </LuxuryAuraButton>
                    <GhostPillButton tone="dark" onClick={() => setReceipt(null)}>
                      Fazer outra simulação
                    </GhostPillButton>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className="paper-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                >
                  {error && <div className="paper-alert">{error}</div>}

                  <div className="paper-form__row">
                    <div className="paper-field">
                      <label htmlFor="contract-tier-select">Pacote escolhido</label>
                      <select
                        id="contract-tier-select"
                        value={selectedTierId}
                        onChange={(e) =>
                          setSelectedTierId(e.target.value as BridalContractTier['id'])
                        }
                      >
                        {BRIDAL_CONTRACT_TIERS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({formatCurrency(t.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="paper-field">
                      <label htmlFor="contract-ceremony">Tipo de cerimônia</label>
                      <select
                        id="contract-ceremony"
                        value={ceremonyType}
                        onChange={(e) => setCeremonyType(e.target.value)}
                      >
                        {CEREMONY_TYPES.map((ct) => (
                          <option key={ct} value={ct}>
                            {ct}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="paper-form__row">
                    <div className="paper-field">
                      <label htmlFor="contract-bride-name">Nome da noiva</label>
                      <input
                        id="contract-bride-name"
                        type="text"
                        placeholder="Seu nome completo"
                        value={brideName}
                        onChange={(e) => setBrideName(e.target.value)}
                        required
                        minLength={2}
                      />
                    </div>
                    <div className="paper-field">
                      <label htmlFor="contract-bride-phone">WhatsApp</label>
                      <input
                        id="contract-bride-phone"
                        type="tel"
                        placeholder="(83) 99999-0000"
                        value={bridePhone}
                        onChange={(e) => setBridePhone(e.target.value)}
                        required
                        minLength={8}
                      />
                    </div>
                  </div>

                  <div className="paper-form__row paper-form__row--3">
                    <div className="paper-field">
                      <label htmlFor="contract-date">Data do casamento</label>
                      <input
                        id="contract-date"
                        type="date"
                        min={getTodayIso()}
                        value={weddingDate}
                        onChange={(e) => setWeddingDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="paper-field">
                      <label htmlFor="contract-time">Horário da cerimônia</label>
                      <input
                        id="contract-time"
                        type="time"
                        value={ceremonyTime}
                        onChange={(e) => setCeremonyTime(e.target.value)}
                        required
                      />
                    </div>
                    <div className="paper-field">
                      <label>Madrinhas / mãe extras</label>
                      <div className="paper-stepper">
                        <button
                          type="button"
                          onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                          aria-label="Reduzir acompanhantes"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="tabular">{companions}</span>
                        <button
                          type="button"
                          onClick={() => setCompanions((c) => Math.min(6, c + 1))}
                          aria-label="Adicionar acompanhante"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="paper-field">
                    <label htmlFor="contract-venue">Local do casamento</label>
                    <input
                      id="contract-venue"
                      type="text"
                      placeholder="Igreja, hotel ou fazenda em Campina Grande ou região"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                    />
                  </div>

                  <div className="paper-field">
                    <label htmlFor="contract-notes">Detalhes sobre vestido, véu ou preferências</label>
                    <textarea
                      id="contract-notes"
                      rows={3}
                      placeholder="Se já tem referências de cabelo, maquiagem ou acessórios, pode contar aqui"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <LuxuryAuraButton tone="dark" type="submit" disabled={submitting}>
                    {submitting ? 'Enviando consulta...' : 'Consultar data e solicitar contrato'}
                  </LuxuryAuraButton>
                </motion.form>
              )}
            </AnimatePresence>
          </RevealBlock>

          {/* Clean Reservation Summary Card */}
          <RevealBlock delay={0.08} className="dossier-mirror-sticky">
            <aside className="dossier-mirror" aria-live="polite">
              <div className="dossier-mirror__top">
                <div>
                  <div className="dossier-mirror__kicker">Resumo da sua reserva</div>
                  <div className="dossier-mirror__brand">Aura Beauty Concept · Noivas</div>
                </div>
              </div>

              <div className="dossier-mirror__rows">
                <div className="dossier-mirror__row">
                  <span>Pacote escolhido</span>
                  <strong>{selectedTier.name}</strong>
                </div>
                <div className="dossier-mirror__row">
                  <span>Valor do pacote</span>
                  <span className="tabular">{formatCurrency(selectedTier.price)}</span>
                </div>
                <AnimatePresence>
                  {companions > 0 && (
                    <motion.div
                      key="companions-row"
                      className="dossier-mirror__row"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                    >
                      <span>
                        {companions} acompanhante{companions > 1 ? 's' : ''} (make + penteado)
                      </span>
                      <span className="tabular">+ {formatCurrency(companionsTotal)}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="dossier-mirror__row">
                  <span>Data do casamento</span>
                  <span className="tabular">{formatDateBr(weddingDate)}</span>
                </div>
                <div className="dossier-mirror__row">
                  <span>Cerimônia</span>
                  <span>{ceremonyType}</span>
                </div>
              </div>

              <div className="dossier-mirror__total">
                <div>
                  <span className="dossier-mirror__total-label">Total estimado</span>
                  <strong className="dossier-mirror__total-value">
                    <AnimatedCurrency value={grandTotal} />
                  </strong>
                </div>
                <div className="dossier-mirror__deposit">
                  <span>Sinal para bloqueio da data (30%)</span>
                  <strong>
                    <AnimatedCurrency value={reservationDeposit} />
                  </strong>
                </div>
              </div>

              <div className="dossier-mirror__note">
                Enviar esta consulta não gera cobrança. Samya verifica sua data na agenda e entra
                em contato pelo WhatsApp antes da emissão do contrato.
              </div>
            </aside>
          </RevealBlock>
        </div>

        {/* Authentic Bridal FAQ Accordion */}
        <BridalFaqAccordion />
      </div>
    </section>
  );
}
