import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { assetUrl } from '../../lib/assets';

interface AuraIntroPreloaderProps {
  open: boolean;
  onComplete: () => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_CURTAIN: [number, number, number, number] = [0.76, 0, 0.24, 1];
const AURA_LETTERS = ['A', 'U', 'R', 'A'];

const FILM_FRAMES = [
  assetUrl('/images/curated/lethycia-tiara-bw.jpg'),
  assetUrl('/images/curated/samya-at-work-bw.jpg'),
  assetUrl('/images/curated/hero-vitoria.jpg'),
];

/**
 * Quiet-Luxury 2.5s Editorial Opening:
 * No fake 0-100 loading counter, no floating canvas particles, no spinning rings.
 * Act I: 3 real studio frames in a sharp 3:4 editorial film plate.
 * Act II: Calligraphic AURA vector double-swash draw + "por Samya Wanderley".
 * Act III: Seamless upward curtain lift straight into the Hero.
 */
export function AuraIntroPreloader({ open, onComplete }: AuraIntroPreloaderProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'frames' | 'monogram' | 'exit'>('frames');
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (!open) return;

    if (prefersReduced) {
      onComplete();
      return;
    }

    setPhase('frames');
    setFrameIdx(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Act I: 3 clean photographic cuts (0.00s -> 0.84s)
    const f1 = window.setTimeout(() => setFrameIdx(1), 270);
    const f2 = window.setTimeout(() => setFrameIdx(2), 540);

    // Act II: Calligraphic AURA por Samya Wanderley (0.86s -> 2.15s)
    const monogramTimer = window.setTimeout(() => setPhase('monogram'), 860);

    // Act III: Clean upward curtain reveal into Hero (2.15s -> 2.75s)
    const exitTimer = window.setTimeout(() => setPhase('exit'), 2150);
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      onComplete();
    }, 2800);

    return () => {
      window.clearTimeout(f1);
      window.clearTimeout(f2);
      window.clearTimeout(monogramTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, prefersReduced, onComplete]);

  const handleSkip = () => {
    setPhase('exit');
    window.setTimeout(() => {
      document.body.style.overflow = '';
      onComplete();
    }, 420);
  };

  return (
    <AnimatePresence>
      {open && !prefersReduced && (
        <motion.div
          className="ritual-stage"
          role="dialog"
          aria-modal="true"
          aria-label="Abertura Aura Beauty Concept por Samya Wanderley"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          animate={
            phase === 'exit'
              ? { clipPath: 'inset(0% 0% 100% 0%)' }
              : { clipPath: 'inset(0% 0% 0% 0%)' }
          }
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.68, ease: EASE_CURTAIN }}
        >
          <div className="ritual-grain" aria-hidden="true" />

          {/* Discreet editorial skip link */}
          <motion.div
            className="ritual-bar ritual-bar--top"
            initial={{ opacity: 0 }}
            animate={phase === 'exit' ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <span className="ritual-meta">Campina Grande, PB</span>
            <button type="button" className="ritual-skip" onClick={handleSkip}>
              Pular
            </button>
          </motion.div>

          {/* Center Stage */}
          <div className="ritual-center">
            <AnimatePresence mode="wait">
              {phase === 'frames' ? (
                <motion.div
                  key="act-frames"
                  className="ritual-plate"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.32, ease: EASE_LUXURY }}
                >
                  <motion.img
                    key={FILM_FRAMES[frameIdx]}
                    src={FILM_FRAMES[frameIdx]}
                    alt=""
                    initial={{ scale: 1.07, opacity: 0.72 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.28, ease: EASE_LUXURY }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="act-monogram"
                  className="ritual-monogram-block"
                  initial={{ opacity: 0, y: 10 }}
                  animate={
                    phase === 'exit'
                      ? { opacity: 0, y: -18 }
                      : { opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.55, ease: EASE_LUXURY }}
                >
                  {/* Calligraphic AURA Double-Swash SVG Stroke + Crisp Solid Ivory Wordmark */}
                  <div className="ritual-wordmark-stage">
                    <svg viewBox="0 0 430 116" className="ritual-swash-svg" aria-hidden="true">
                      <motion.path
                        d="M 10 64 Q 58 42 108 62"
                        fill="none"
                        stroke="#c4a293"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.72, delay: 0.08, ease: EASE_CURTAIN }}
                      />
                      <motion.path
                        d="M 322 64 Q 372 42 420 60"
                        fill="none"
                        stroke="#c4a293"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.72, delay: 0.14, ease: EASE_CURTAIN }}
                      />
                    </svg>

                    <div className="ritual-letters" aria-label="Aura">
                      {AURA_LETTERS.map((letter, idx) => (
                        <span key={`${letter}-${idx}`} className="ritual-letter-mask">
                          <motion.span
                            className="ritual-letter"
                            initial={{ y: '108%', opacity: 0 }}
                            animate={{ y: '0%', opacity: 1 }}
                            transition={{
                              duration: 0.62,
                              delay: 0.04 + idx * 0.055,
                              ease: EASE_LUXURY,
                            }}
                          >
                            {letter}
                          </motion.span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Flanking Hairlines + BEAUTY / CONCEPT */}
                  <div className="ritual-sub-row">
                    <motion.span
                      className="ritual-hairline"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.52, delay: 0.24, ease: EASE_LUXURY }}
                      style={{ transformOrigin: 'right' }}
                    />
                    <motion.span
                      className="ritual-sub-beauty"
                      initial={{ opacity: 0, letterSpacing: '0.52em' }}
                      animate={{ opacity: 1, letterSpacing: '0.36em' }}
                      transition={{ duration: 0.58, delay: 0.26, ease: EASE_LUXURY }}
                    >
                      BEAUTY
                    </motion.span>
                    <motion.span
                      className="ritual-hairline"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.52, delay: 0.24, ease: EASE_LUXURY }}
                      style={{ transformOrigin: 'left' }}
                    />
                  </div>

                  <motion.div
                    className="ritual-sub-concept"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.85 }}
                    transition={{ duration: 0.45, delay: 0.34 }}
                  >
                    CONCEPT
                  </motion.div>

                  <motion.span
                    className="ritual-thread"
                    initial={{ scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    transition={{ duration: 0.42, delay: 0.42, ease: EASE_LUXURY }}
                  />

                  <div className="ritual-signature-mask">
                    <motion.p
                      className="ritual-signature"
                      initial={{ y: '108%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{ duration: 0.62, delay: 0.48, ease: EASE_LUXURY }}
                    >
                      <span className="ritual-signature__prefix">por</span>{' '}
                      <span className="ritual-signature__name">Samya Wanderley</span>
                    </motion.p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
