import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { ServiceItem } from '../../lib/api';
import { assetUrl } from '../../lib/assets';
import { formatCurrency, formatDuration } from '../../lib/format';
import { FadeIn, GhostPillButton, LuxuryAuraButton } from '../motion/MotionSitesPrimitives';
import { BridalContractSection } from '../BridalContractSection';

interface ServicesAndContractSectionProps {
  services: ServiceItem[];
  bridalRefNote: string;
  onBookService: (service: ServiceItem) => void;
}

/**
 * Direct Sticky-Hiding Service Card:
 * Each card stays pinned cleanly as the next card rises over it, scaling down and fading beneath.
 */
function RecedingProtocolCard({
  service,
  index,
  total,
  deckProgress,
  onBook,
}: {
  service: ServiceItem;
  index: number;
  total: number;
  deckProgress: MotionValue<number>;
  onBook: (svc: ServiceItem) => void;
}) {
  const reduced = useReducedMotion();
  const isLast = index === total - 1;
  const isBridal = service.slug === 'dia-da-noiva';

  const steps = Math.max(1, total - 1);
  const start = index / steps;
  const end = Math.min(1, (index + 1) / steps);
  const mid = start + (end - start) * 0.72;

  const scale = useTransform(
    deckProgress,
    [start, end],
    reduced || isLast ? [1, 1] : [1, 0.89],
  );
  const y = useTransform(
    deckProgress,
    [start, end],
    reduced || isLast ? [0, 0] : [0, -18],
  );
  const opacity = useTransform(
    deckProgress,
    [start, mid, end],
    reduced || isLast ? [1, 1, 1] : [1, 0.42, 0],
  );
  const veilOpacity = useTransform(
    deckProgress,
    [start, end],
    reduced || isLast ? [0, 0] : [0, 0.42],
  );

  const num = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  return (
    <motion.article
      className={`protocol-deck-card ${isBridal ? 'protocol-deck-card--signature' : ''} ${
        isLast ? 'protocol-deck-card--last' : ''
      }`}
      style={{
        scale,
        y,
        opacity,
        top: `calc(5.2rem + ${index * 10}px)`,
        zIndex: index + 1,
      }}
    >
      <div className="protocol-deck-card__content">
        <div className="protocol-deck-card__meta">
          <span className="protocol-deck-card__index tabular">
            {num} / {totalStr}
          </span>
          <span className="protocol-deck-card__cat">{service.category}</span>
        </div>

        <h3 className="protocol-deck-card__title">{service.name}</h3>
        <p className="protocol-deck-card__desc">{service.description}</p>

        {service.highlights.length > 0 && (
          <ul className="protocol-deck-card__tags">
            {service.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <div className="protocol-deck-card__footer">
          <div className="protocol-deck-card__pricing">
            <span className="protocol-deck-card__duration">
              <Clock size={14} strokeWidth={1.6} />
              {formatDuration(service.duration_minutes)}
            </span>
            <strong className="protocol-deck-card__price tabular">
              {formatCurrency(service.price)}
            </strong>
          </div>

          {isBridal ? (
            <LuxuryAuraButton
              onClick={() => {
                const el = document.getElementById('contrato-noiva');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                Ver pacotes de noiva
                <ArrowUpRight size={14} strokeWidth={1.7} />
              </span>
            </LuxuryAuraButton>
          ) : (
            <GhostPillButton tone="dark" onClick={() => onBook(service)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                Agendar horário
                <ArrowUpRight size={14} strokeWidth={1.7} />
              </span>
            </GhostPillButton>
          )}
        </div>
      </div>

      <div className="protocol-deck-card__media">
        <img src={assetUrl(service.image_url)} alt={service.name} loading="lazy" />
      </div>

      {!isLast && (
        <motion.div
          className="protocol-deck-card__veil"
          style={{ opacity: veilOpacity }}
          aria-hidden="true"
        />
      )}
    </motion.article>
  );
}

export function ServicesAndContractSection({
  services,
  bridalRefNote,
  onBookService,
}: ServicesAndContractSectionProps) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start 14%', 'end 88%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.28,
  });

  return (
    <div className="ms-ivory-sheet">
      <BridalContractSection externalReferenceNote={bridalRefNote} />

      <section id="servicos" className="ms-services-section">
        <div className="editorial-inner">
          <FadeIn delay={0} y={24} className="protocol-deck-header">
            <p className="paper-kicker" style={{ textAlign: 'center' }}>
              Atendimento social e eventos
            </p>
            <h2 className="ms-services-heading">Serviços do Estúdio</h2>
            <p className="protocol-deck-sub">
              Maquiagem, penteado e cuidados com o olhar para madrinhas, formandas e ocasiões
              especiais em Campina Grande.
            </p>
          </FadeIn>

          <div ref={deckRef} className="protocol-deck">
            {services.map((svc, idx) => (
              <RecedingProtocolCard
                key={svc.slug}
                service={svc}
                index={idx}
                total={services.length}
                deckProgress={smoothProgress}
                onBook={onBookService}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
