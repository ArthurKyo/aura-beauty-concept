import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  BRIDE_STORIES,
  REAL_BRIDAL_PORTFOLIO,
  type BridalPhotoItem,
  type BrideStoryId,
} from '../../data/bridalPortfolio';
import {
  FadeIn,
  GhostPillButton,
  LuxuryAuraButton,
} from '../motion/MotionSitesPrimitives';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { assetUrl } from '../../lib/assets';

interface FramedPhoto {
  src: string;
  alt: string;
  objectPosition: string;
}

interface BridalCardProject {
  number: string;
  brideId: Exclude<BrideStoryId, 'todas'>;
  subtitle: string;
  name: string;
  summary: string;
  photoCount: number;
  layoutVariant: 'cinematic' | 'triptych';
  frames: FramedPhoto[];
}

/**
 * 3 Real Bridal Stories — zero fabricated future dates, zero duplicated Hero/About photos,
 * and orientation-matched portrait grids so every face stays cleanly framed.
 */
const BRIDAL_STACK_PROJECTS: BridalCardProject[] = [
  {
    number: '01',
    brideId: 'lethycia',
    subtitle: 'Semipreso clássico e véu longo',
    name: 'Lethycia',
    summary:
      'Ondas soltas com acabamento macio, pele iluminada resistente ao calor e colocação da grinalda de pérolas e cristais.',
    photoCount: 4,
    layoutVariant: 'cinematic',
    frames: [
      {
        src: '/images/curated/lethycia-tiara-bw.jpg',
        alt: 'Lethycia colocando a grinalda de pérolas',
        objectPosition: '50% 48%',
      },
      {
        src: '/images/curated/lethycia-car.jpg',
        alt: 'Lethycia a caminho da cerimônia com véu',
        objectPosition: '50% 24%',
      },
      {
        src: '/images/curated/lethycia-car-bouquet.jpg',
        alt: 'Retrato de Lethycia com buquê de copos-de-leite',
        objectPosition: '50% 34%',
      },
      {
        src: '/images/curated/lethycia-portrait-bw.jpg',
        alt: 'Retrato em preto e branco de Lethycia com véu longo',
        objectPosition: '52% 24%',
      },
    ],
  },
  {
    number: '02',
    brideId: 'thamires',
    subtitle: 'Coque cacheado e véu de pérolas',
    name: 'Thamires',
    summary:
      'Coque respeitando o desenho natural dos cachos, sombra champagne suave e preparo completo na sala reservada do estúdio.',
    photoCount: 4,
    layoutVariant: 'triptych',
    frames: [
      {
        src: '/images/curated/thamires-window-bw.jpg',
        alt: 'Perfil em preto e branco de Thamires junto à janela',
        objectPosition: '50% 22%',
      },
      {
        src: '/images/curated/thamires-studio.jpg',
        alt: 'Thamires com véu de pérolas e terço no estúdio',
        objectPosition: '50% 18%',
      },
      {
        src: '/images/curated/thamires-rosary.jpg',
        alt: 'Detalhe da maquiagem e expressão serena de Thamires',
        objectPosition: '50% 18%',
      },
    ],
  },
  {
    number: '03',
    brideId: 'helena',
    subtitle: 'Ondas soltas e olhos em bronze',
    name: 'Helena Costa',
    summary:
      'Esfumado quente em cobre e champagne, ondas largas polidas e adorno floral em madrepérola combinando com o buquê de lírios.',
    photoCount: 4,
    layoutVariant: 'triptych',
    frames: [
      {
        src: '/images/curated/helena-closeup.jpg',
        alt: 'Detalhe de olhos esfumados em bronze de Helena Costa',
        objectPosition: '50% 36%',
      },
      {
        src: '/images/curated/helena-atelier.jpg',
        alt: 'Helena Costa com buquê de lírios brancos no estúdio',
        objectPosition: '50% 18%',
      },
      {
        src: '/images/curated/helena-smile.jpg',
        alt: 'Retrato de Helena Costa pronta para o casamento',
        objectPosition: '50% 18%',
      },
    ],
  },
];

function StickyBridalCard({
  project,
  index,
  totalCards,
  onOpenAlbum,
  onChooseStyle,
}: {
  project: BridalCardProject;
  index: number;
  totalCards: number;
  onOpenAlbum: (brideId: Exclude<BrideStoryId, 'todas'>) => void;
  onChooseStyle: (refNote: string) => void;
}) {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start start'],
  });

  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1, targetScale]);

  return (
    <div ref={containerRef} className="ms-stack-slot">
      <motion.article
        className="ms-stack-card"
        style={{
          scale,
          top: `calc(5rem + ${index * 18}px)`,
        }}
      >
        <div className="ms-stack-card__top">
          <div className="ms-stack-card__heading">
            <span className="ms-stack-card__num tabular">{project.number}</span>
            <div>
              <span className="ms-stack-card__cat">{project.subtitle}</span>
              <h3 className="ms-stack-card__name">{project.name}</h3>
            </div>
          </div>

          <div className="ms-stack-card__ctas">
            <GhostPillButton onClick={() => onOpenAlbum(project.brideId)}>
              Ver fotos ({project.photoCount})
            </GhostPillButton>
            <button
              type="button"
              className="ms-stack-card__style-link"
              onClick={() =>
                onChooseStyle(`Referência escolhida: Noiva ${project.name} (${project.subtitle}).`)
              }
            >
              Usar como referência
            </button>
          </div>
        </div>

        <p className="ms-stack-card__summary">{project.summary}</p>

        {project.layoutVariant === 'cinematic' ? (
          <div className="ms-stack-card__grid ms-stack-card__grid--cinematic">
            <div className="ms-stack-card__stack2">
              <button
                type="button"
                className="ms-stack-img"
                onClick={() => onOpenAlbum(project.brideId)}
                aria-label={`Ver fotos de ${project.name}`}
              >
                <img
                  src={assetUrl(project.frames[0].src)}
                  alt={project.frames[0].alt}
                  style={{ objectPosition: project.frames[0].objectPosition }}
                  loading="lazy"
                />
              </button>
              <button
                type="button"
                className="ms-stack-img"
                onClick={() => onOpenAlbum(project.brideId)}
                aria-label={`Ver fotos de ${project.name}`}
              >
                <img
                  src={assetUrl(project.frames[1].src)}
                  alt={project.frames[1].alt}
                  style={{ objectPosition: project.frames[1].objectPosition }}
                  loading="lazy"
                />
              </button>
            </div>

            <button
              type="button"
              className="ms-stack-img"
              onClick={() => onOpenAlbum(project.brideId)}
              aria-label={`Abrir retrato de ${project.name}`}
            >
              <img
                src={assetUrl(project.frames[2].src)}
                alt={project.frames[2].alt}
                style={{ objectPosition: project.frames[2].objectPosition }}
                loading="lazy"
              />
            </button>

            <button
              type="button"
              className="ms-stack-img"
              onClick={() => onOpenAlbum(project.brideId)}
              aria-label={`Abrir retrato em preto e branco de ${project.name}`}
            >
              <img
                src={assetUrl(project.frames[3].src)}
                alt={project.frames[3].alt}
                style={{ objectPosition: project.frames[3].objectPosition }}
                loading="lazy"
              />
            </button>
          </div>
        ) : (
          <div className="ms-stack-card__grid ms-stack-card__grid--triptych">
            {project.frames.map((frame) => (
              <button
                key={frame.src}
                type="button"
                className="ms-stack-img"
                onClick={() => onOpenAlbum(project.brideId)}
                aria-label={`Ver fotos de ${project.name}`}
              >
                <img
                  src={assetUrl(frame.src)}
                  alt={frame.alt}
                  style={{ objectPosition: frame.objectPosition }}
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}
      </motion.article>
    </div>
  );
}

interface BridalProjectsSectionProps {
  externalLightboxBride: BrideStoryId | null;
  onConsumeExternalLightbox: () => void;
  onSelectBridalReference: (referenceNote: string) => void;
}

export function BridalProjectsSection({
  externalLightboxBride,
  onConsumeExternalLightbox,
  onSelectBridalReference,
}: BridalProjectsSectionProps) {
  const [activeStory, setActiveStory] = useState<BrideStoryId>('todas');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideDir, setSlideDir] = useState(1);

  const visiblePhotos = useMemo(() => {
    if (activeStory === 'todas') return REAL_BRIDAL_PORTFOLIO;
    return REAL_BRIDAL_PORTFOLIO.filter((photo) => photo.brideId === activeStory);
  }, [activeStory]);

  useEffect(() => {
    if (!externalLightboxBride) return;
    setActiveStory(externalLightboxBride);
    setSlideDir(1);
    setLightboxIndex(0);
    onConsumeExternalLightbox();
  }, [externalLightboxBride, onConsumeExternalLightbox]);

  const openAlbumForBride = (brideId: BrideStoryId) => {
    setActiveStory(brideId);
    setSlideDir(1);
    setLightboxIndex(0);
  };

  const stepLightbox = (delta: number) => {
    setSlideDir(delta);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + delta + visiblePhotos.length) % visiblePhotos.length,
    );
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setSlideDir(1);
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setSlideDir(-1);
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, visiblePhotos.length]);

  const activeLightboxPhoto: BridalPhotoItem | null =
    lightboxIndex !== null ? visiblePhotos[lightboxIndex] ?? null : null;

  const lightboxOverlay = (
    <AnimatePresence>
      {activeLightboxPhoto && lightboxIndex !== null && (
        <motion.div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Registro de ${activeLightboxPhoto.brideName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="lightbox-top">
            <div className="lightbox-story-pills">
              {BRIDE_STORIES.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  className={`lightbox-story-pill ${
                    activeStory === story.id ? 'lightbox-story-pill--active' : ''
                  }`}
                  onClick={() => {
                    setActiveStory(story.id);
                    setLightboxIndex(0);
                  }}
                >
                  {story.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
              <span className="tabular lightbox-counter">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(visiblePhotos.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="btn-maison-ghost"
                style={{ padding: '0.5rem 1.15rem' }}
                onClick={() => setLightboxIndex(null)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  Fechar
                  <X size={15} strokeWidth={1.5} />
                </span>
              </button>
            </div>
          </div>

          <div className="lightbox-stage">
            <button
              type="button"
              className="lightbox-nav"
              aria-label="Foto anterior"
              onClick={() => stepLightbox(-1)}
            >
              <ChevronLeft size={24} strokeWidth={1.25} />
            </button>

            <figure className="lightbox-figure">
              <AnimatePresence mode="wait" custom={slideDir}>
                <motion.img
                  key={activeLightboxPhoto.id}
                  src={assetUrl(activeLightboxPhoto.src)}
                  alt={`${activeLightboxPhoto.title} — ${activeLightboxPhoto.brideName}`}
                  initial={{ opacity: 0, x: slideDir * 32, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -slideDir * 32, scale: 0.98 }}
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                />
              </AnimatePresence>
            </figure>

            <button
              type="button"
              className="lightbox-nav"
              aria-label="Próxima foto"
              onClick={() => stepLightbox(1)}
            >
              <ChevronRight size={24} strokeWidth={1.25} />
            </button>
          </div>

          <div className="lightbox-footer">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLightboxPhoto.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              >
                <div className="lightbox-footer__bride">
                  Noiva {activeLightboxPhoto.brideName} · {activeLightboxPhoto.styleTag}
                </div>
                <h3 className="lightbox-footer__title">{activeLightboxPhoto.title}</h3>
                <p className="lightbox-footer__desc">{activeLightboxPhoto.detail}</p>
              </motion.div>
            </AnimatePresence>

            <LuxuryAuraButton
              onClick={() => {
                const ref = `Referência escolhida: Noiva ${activeLightboxPhoto.brideName} (${activeLightboxPhoto.title}).`;
                setLightboxIndex(null);
                onSelectBridalReference(ref);
              }}
            >
              Usar no meu orçamento
            </LuxuryAuraButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section id="noivas" className="ms-projects-section">
      <div className="editorial-inner">
        <FadeIn delay={0} y={24} className="ms-projects-header">
          <p className="editorial-kicker" style={{ textAlign: 'center' }}>
            Portfólio de Noivas
          </p>
          <h2 className="ms-section-heading">Noivas Aura</h2>
          <p className="ms-projects-lead">
            Cada noiva tem sua própria história, seu vestido e seu ritmo. Veja alguns dos
            casamentos produzidos no estúdio em Campina Grande.
          </p>
        </FadeIn>

        <div className="ms-stack-list">
          {BRIDAL_STACK_PROJECTS.map((project, idx) => (
            <StickyBridalCard
              key={project.brideId}
              project={project}
              index={idx}
              totalCards={BRIDAL_STACK_PROJECTS.length}
              onOpenAlbum={(brideId) => openAlbumForBride(brideId)}
              onChooseStyle={onSelectBridalReference}
            />
          ))}
        </div>

        <FadeIn delay={0.08} y={18} className="ms-projects-footer-cta">
          <div className="ms-projects-footer-cta__text">
            <h3>Galeria completa de casamentos</h3>
            <p>
              Veja todos os 12 registros de maquiagem, penteado, véu e grinalda em alta resolução.
            </p>
          </div>
          <div className="ms-projects-footer-cta__btns">
            <GhostPillButton onClick={() => openAlbumForBride('todas')}>
              Ver galeria completa
            </GhostPillButton>
            <LuxuryAuraButton href="#contrato-noiva">
              Consultar data de casamento
            </LuxuryAuraButton>
          </div>
        </FadeIn>
      </div>

      {typeof document !== 'undefined' ? createPortal(lightboxOverlay, document.body) : null}
    </section>
  );
}
