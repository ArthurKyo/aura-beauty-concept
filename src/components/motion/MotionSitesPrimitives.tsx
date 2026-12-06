import {
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
  type AnchorHTMLAttributes,
} from 'react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { EDITORIAL_EASE, VIEWPORT_CONFIG } from './MotionPrimitives';

/* ---------- 1. FadeIn (Fast, Reliable Senior UX Entrance) ---------- */

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.62,
  x = 0,
  y = 20,
  className = '',
}: FadeInProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT_CONFIG);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? false : { opacity: 0, x, y }}
      animate={reduced || inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x, y }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- 2. AnimatedText (Smooth Character-by-Character Scroll Opacity) ---------- */

function AnimatedChar({
  char,
  progress,
  range,
}: {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <span className="anim-char">
      <span className="anim-char__ghost" aria-hidden="true">
        {char}
      </span>
      <motion.span className="anim-char__live" style={{ opacity }}>
        {char}
      </motion.span>
    </span>
  );
}

export function AnimatedText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.95', 'end 0.64'],
  });

  if (reduced) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(' ');
  const totalChars = text.length;
  let runningIdx = 0;

  return (
    <p ref={containerRef} className={`anim-text-paragraph ${className}`}>
      {words.map((word, wIdx) => {
        const wordStart = runningIdx;
        runningIdx += word.length + 1;
        return (
          <span key={`${word}-${wIdx}`} className="anim-word">
            {word.split('').map((char, cIdx) => {
              const globalIdx = wordStart + cIdx;
              const start = globalIdx / totalChars;
              const end = Math.min(1, start + 1 / totalChars);
              return (
                <AnimatedChar
                  key={`${wIdx}-${cIdx}`}
                  char={char}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
            {wIdx < words.length - 1 && '\u00A0'}
          </span>
        );
      })}
    </p>
  );
}

/* ---------- 3. Unified Luxury Maison Primary Pill Button ---------- */

type PillButtonProps =
  | ({ href: string; tone?: 'light' | 'dark' } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: undefined; tone?: 'light' | 'dark' } & ButtonHTMLAttributes<HTMLButtonElement>);

export function LuxuryAuraButton(props: PillButtonProps) {
  const tone = props.tone ?? 'light';
  const toneClass = tone === 'dark' ? 'btn-maison-primary--dark' : '';

  if ('href' in props && props.href) {
    const { className = '', children, tone: _t, ...rest } = props;
    return (
      <a className={`btn-maison-primary ${toneClass} ${className}`} {...rest}>
        {children}
      </a>
    );
  }

  const { className = '', children, type = 'button', tone: _t, ...rest } =
    props as ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'light' | 'dark' };
  return (
    <button
      type={type}
      className={`btn-maison-primary ${toneClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------- 4. Unified Luxury Maison Ghost Pill Button ---------- */

type GhostPillProps =
  | ({ href: string; tone?: 'light' | 'dark' } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: undefined; tone?: 'light' | 'dark' } & ButtonHTMLAttributes<HTMLButtonElement>);

export function GhostPillButton(props: GhostPillProps) {
  const tone = props.tone ?? 'light';
  const toneClass = tone === 'dark' ? 'btn-maison-ghost--dark' : '';

  if ('href' in props && props.href) {
    const { className = '', children, tone: _t, ...rest } = props;
    return (
      <a className={`btn-maison-ghost ${toneClass} ${className}`} {...rest}>
        {children}
      </a>
    );
  }

  const { className = '', children, type = 'button', tone: _t, ...rest } =
    props as ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'light' | 'dark' };
  return (
    <button
      type={type}
      className={`btn-maison-ghost ${toneClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
