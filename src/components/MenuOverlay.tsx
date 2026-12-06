import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { AuraWordmark } from './AuraWordmark';
import { AURA_INSTAGRAM_URL, AURA_WHATSAPP_URL } from '../lib/format';
import { assetUrl } from '../lib/assets';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenBooking: () => void;
}

const MENU_ITEMS = [
  {
    id: 'noivas',
    label: 'Noivas Aura',
    image: '/images/curated/thamires-studio.jpg',
    caption: 'Noivas reais atendidas no estúdio em Campina Grande — Lethycia, Thamires e Helena.',
  },
  {
    id: 'contrato-noiva',
    label: 'Contrato de Noiva',
    image: '/images/curated/lethycia-tiara-bw.jpg',
    caption: 'Pacotes de Dia da Noiva, prévia inclusa, sala reservada e reserva formal de data.',
  },
  {
    id: 'servicos',
    label: 'Serviços do Estúdio',
    image: '/images/curated/editorial-edilleny.jpg',
    caption: 'Maquiagem social, penteados de festa e extensão de cílios com acabamento natural.',
  },
  {
    id: 'atelie',
    label: 'Sobre Samya Wanderley',
    image: '/images/curated/samya-at-work-bw.jpg',
    caption: 'Atendimento sob hora marcada em Campina Grande, Paraíba.',
  },
];

export function MenuOverlay({
  open,
  onClose,
  onNavigateSection,
  onOpenBooking,
}: MenuOverlayProps) {
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activePreview = MENU_ITEMS[previewIndex] ?? MENU_ITEMS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Navegação principal"
          initial={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }}
          transition={{ duration: 0.58, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="menu-overlay__top">
            <AuraWordmark compact />
            <button type="button" className="menu-overlay__close" onClick={onClose}>
              <span>Fechar</span>
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          <div className="menu-overlay__content">
            <ul className="menu-overlay__links">
              {MENU_ITEMS.map((item, idx) => (
                <li key={item.id} style={{ overflow: 'hidden' }}>
                  <motion.button
                    type="button"
                    className="menu-overlay__item"
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.12 + idx * 0.06, ease: EDITORIAL_EASE }}
                    onMouseEnter={() => setPreviewIndex(idx)}
                    onFocus={() => setPreviewIndex(idx)}
                    onClick={() => {
                      onClose();
                      onNavigateSection(item.id);
                    }}
                  >
                    {item.label}
                  </motion.button>
                </li>
              ))}
              <li style={{ overflow: 'hidden' }}>
                <motion.button
                  type="button"
                  className="menu-overlay__item"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.36, ease: EDITORIAL_EASE }}
                  onClick={() => {
                    onClose();
                    onOpenBooking();
                  }}
                >
                  Agendar horário
                </motion.button>
              </li>
              <li style={{ overflow: 'hidden' }}>
                <motion.div
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.42, ease: EDITORIAL_EASE }}
                >
                  <Link
                    to="/login"
                    className="menu-overlay__item"
                    style={{ display: 'inline-block', fontSize: '1.15rem', color: 'var(--ivory-muted)' }}
                    onClick={onClose}
                  >
                    Área da equipe
                  </Link>
                </motion.div>
              </li>
            </ul>

            <div className="menu-overlay__preview">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePreview.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}
                >
                  <img src={assetUrl(activePreview.image)} alt={activePreview.label} />
                  <div style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)' }}>
                    {activePreview.caption}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="menu-overlay__footer">
            <span>Campina Grande, Paraíba</span>
            <div style={{ display: 'flex', gap: '1.75rem' }}>
              <a href={AURA_INSTAGRAM_URL} target="_blank" rel="noreferrer">
                Instagram @aurabeautyconcept_
              </a>
              <a href={AURA_WHATSAPP_URL} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
