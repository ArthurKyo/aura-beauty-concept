import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import { api, type ServiceItem } from '../lib/api';
import { assetUrl } from '../lib/assets';
import { AURA_INSTAGRAM_URL, AURA_WHATSAPP_URL } from '../lib/format';
import type { BrideStoryId } from '../data/bridalPortfolio';
import { AuraWordmark } from '../components/AuraWordmark';
import { MenuOverlay } from '../components/MenuOverlay';
import { BookingDrawer } from '../components/BookingDrawer';
import { AuraIntroPreloader } from '../components/motion/AuraIntroPreloader';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';
import {
  GhostPillButton,
  LuxuryAuraButton,
} from '../components/motion/MotionSitesPrimitives';
import { AboutSection } from '../components/sections/AboutSection';
import { BridalProjectsSection } from '../components/sections/BridalProjectsSection';
import { ServicesAndContractSection } from '../components/sections/ServicesAndContractSection';

const FALLBACK_SERVICES: ServiceItem[] = [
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
];

export function HomePage() {
  const prefersReduced = useReducedMotion();
  const [introOpen, setIntroOpen] = useState(true);
  const [introDone, setIntroDone] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bridalRefNote, setBridalRefNote] = useState('');
  const [externalLightboxBride, setExternalLightboxBride] = useState<BrideStoryId | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroPortraitY = useTransform(heroScroll, [0, 1], prefersReduced ? [0, 0] : [0, 48]);

  useEffect(() => {
    let active = true;
    api
      .getPublicServices()
      .then((res) => {
        if (active && res.services.length > 0) {
          setServices(res.services);
        }
      })
      .catch(() => {
        // Keeps editorial fallback if API is warming up
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroOpen(false);
    setIntroDone(true);
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, []);

  const replayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setIntroDone(false);
    setIntroOpen(true);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const openBooking = useCallback((service: ServiceItem | null = null, notes = '') => {
    setBookingService(service);
    setBookingNotes(notes);
    setBookingOpen(true);
  }, []);

  const handleSelectBridalReference = useCallback(
    (refNote: string) => {
      setBridalRefNote(refNote);
      scrollToSection('contrato-noiva');
    },
    [scrollToSection],
  );

  return (
    <div className="site-page ms-wrapper">
      {/* Quiet Editorial Brand Opening: Aura Beauty Concept por Samya Wanderley */}
      <AuraIntroPreloader open={introOpen} onComplete={handleIntroComplete} />

      {/* Calm Client-Focused Navbar — No duplicated logo, no CRM link in client nav */}
      <motion.header
        className={`ms-navbar ${scrolled ? 'ms-navbar--scrolled' : ''}`}
        initial={prefersReduced ? false : { opacity: 0, y: -12 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
      >
        <div className="ms-navbar__inner">
          <a href="#topo" className="ms-navbar__brand">
            <AuraWordmark compact />
          </a>

          <nav className="ms-navbar__links" aria-label="Navegação principal">
            <a href="#atelie" className="ms-navbar__link">
              Sobre
            </a>
            <a href="#noivas" className="ms-navbar__link">
              Noivas
            </a>
            <a href="#contrato-noiva" className="ms-navbar__link">
              Contrato de Noiva
            </a>
            <a href="#servicos" className="ms-navbar__link">
              Serviços
            </a>
          </nav>

          <div className="ms-navbar__actions">
            <button
              type="button"
              className="ms-navbar__book"
              onClick={() => openBooking(null)}
            >
              Agendar
            </button>
            <button
              type="button"
              className="ms-navbar__menu-mobile"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
            >
              Menu
            </button>
          </div>
        </div>
      </motion.header>

      {/* 1. QUIET-LUXURY MAGAZINE HERO — Pure Photography, Solid Crisp Typography */}
      <section id="topo" ref={heroRef} className="ms-hero">
        <div className="ms-hero__grid editorial-inner">
          <div className="ms-hero__left">
            <motion.p
              className="ms-hero__kicker"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.6, delay: 0.04, ease: EDITORIAL_EASE }}
            >
              Campina Grande, Paraíba
            </motion.p>

            <h1 className="ms-hero__title">
              <span className="ms-hero__title-mask">
                <motion.span
                  className="ms-hero__title-line"
                  initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                  animate={introDone ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: EDITORIAL_EASE }}
                >
                  Beleza não é padrão.
                </motion.span>
              </span>
              <span className="ms-hero__title-mask">
                <motion.span
                  className="ms-hero__title-line ms-hero__title-line--italic"
                  initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                  animate={introDone ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.18, ease: EDITORIAL_EASE }}
                >
                  É conceito.
                </motion.span>
              </span>
            </h1>

            <motion.p
              className="ms-hero__lead"
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.7, delay: 0.28, ease: EDITORIAL_EASE }}
            >
              Maquiagem de longa duração, penteados leves e Dia da Noiva em contrato com hora
              marcada, assinados por Samya Wanderley.
            </motion.p>

            <motion.div
              className="ms-hero__actions"
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.7, delay: 0.36, ease: EDITORIAL_EASE }}
            >
              <LuxuryAuraButton href="#contrato-noiva">
                Contrato de Noiva
              </LuxuryAuraButton>
              <GhostPillButton onClick={() => scrollToSection('noivas')}>
                Ver noivas
              </GhostPillButton>
            </motion.div>

            <motion.div
              className="ms-hero__credit"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={introDone ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.7, delay: 0.46, ease: EDITORIAL_EASE }}
            >
              <span className="ms-hero__credit-name">Samya Wanderley</span>
              <span className="ms-hero__credit-sep" aria-hidden="true">/</span>
              <span className="ms-hero__credit-meta">
                Maquiagem, Penteados &amp; Noivas · Terça a Sábado
              </span>
            </motion.div>
          </div>

          {/* Sharp Full-Height Editorial Portrait — No Canva Arch, No Floating Glass Badge */}
          <motion.div
            className="ms-hero__right"
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.85, delay: 0.14, ease: EDITORIAL_EASE }}
          >
            <figure className="ms-hero__plate">
              <motion.img
                src={assetUrl('/images/curated/hero-vitoria.jpg')}
                alt="Maquiagem e penteado produzidos no Aura Beauty Concept"
                style={{ y: heroPortraitY }}
                fetchPriority="high"
              />
            </figure>
          </motion.div>
        </div>
      </section>

      {/* 2. AUTHENTIC EDITORIAL ABOUT SPREAD — Samya Wanderley & Studio */}
      <AboutSection onOpenBooking={() => openBooking(null)} />

      {/* 3. REAL BRIDAL PORTFOLIO — 3 Curated Stories + 12-Photo Lightbox */}
      <BridalProjectsSection
        externalLightboxBride={externalLightboxBride}
        onConsumeExternalLightbox={() => setExternalLightboxBride(null)}
        onSelectBridalReference={handleSelectBridalReference}
      />

      {/* 4. COTTON-PAPER SECTION — Center-Deck Contrato de Noiva + FAQ + Receding Serviços Cards */}
      <ServicesAndContractSection
        services={services}
        bridalRefNote={bridalRefNote}
        onBookService={(svc) => openBooking(svc)}
      />

      {/* CLEAN EDITORIAL FOOTER WITH REAL STUDIO HOURS & DISCREET TEAM ACCESS */}
      <footer className="site-footer">
        <div className="site-footer__grid">
          <div>
            <AuraWordmark />
            <p className="site-footer__desc">
              Beleza não é padrão. É conceito. Estúdio de maquiagem, penteados e Dia da Noiva em
              Campina Grande, Paraíba.
            </p>
            <p className="site-footer__hours">
              Terça a sábado, 08h30 às 19h · Domingos exclusivos para noivas em contrato.
            </p>
          </div>

          <div>
            <h3 className="site-footer__heading">Navegação</h3>
            <ul className="site-footer__list">
              <li>
                <a href="#atelie">Sobre Samya Wanderley</a>
              </li>
              <li>
                <a href="#noivas">Noivas Aura</a>
              </li>
              <li>
                <a href="#contrato-noiva">Contrato de Noiva</a>
              </li>
              <li>
                <a href="#servicos">Serviços do Estúdio</a>
              </li>
              <li>
                <button type="button" className="footer-replay-btn" onClick={replayIntro}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Play size={12} strokeWidth={1.75} />
                    Rever abertura
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="site-footer__heading">Contato</h3>
            <ul className="site-footer__list">
              <li>
                <a href={AURA_WHATSAPP_URL} target="_blank" rel="noreferrer">
                  WhatsApp para agendamentos
                </a>
              </li>
              <li>
                <a href={AURA_INSTAGRAM_URL} target="_blank" rel="noreferrer">
                  Instagram @aurabeautyconcept_
                </a>
              </li>
              <li>
                <span style={{ color: 'var(--ivory-muted)', fontSize: '0.88rem' }}>
                  Campina Grande, Paraíba · Atendimento sob hora marcada
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} Aura Beauty Concept · Samya Wanderley</span>
          <Link to="/login" className="site-footer__staff-link">
            Área da equipe
          </Link>
        </div>
      </footer>

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateSection={scrollToSection}
        onOpenBooking={() => openBooking(null)}
      />

      <BookingDrawer
        open={bookingOpen}
        services={services}
        initialService={bookingService}
        initialNotes={bookingNotes}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
