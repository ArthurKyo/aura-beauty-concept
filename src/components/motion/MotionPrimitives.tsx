import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  animate,
} from 'framer-motion';
import { formatCurrency } from '../../lib/format';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** Generous preload margin so anchor jumps and fast scrolling reveal headings immediately */
export const VIEWPORT_CONFIG = { once: true, margin: '200px 0px 200px 0px', amount: 0 } as const;

/** Smooth overflow-masked editorial text line reveal (observes untransformed wrapper) */
export function RevealLine({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, VIEWPORT_CONFIG);

  return (
    <span ref={ref} className={`motion-mask ${className}`}>
      <motion.span
        className="motion-mask__inner"
        initial={reduced ? false : { y: '65%', opacity: 0 }}
        animate={reduced || inView ? { y: '0%', opacity: 1 } : { y: '65%', opacity: 0 }}
        transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Calm calibrated architectural block reveal (never stalls invisible) */
export function RevealBlock({
  children,
  delay = 0,
  y = 18,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT_CONFIG);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      animate={reduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.6, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Animated 1px architectural divider line */
export function HairlineDraw({
  delay = 0,
  className = '',
  tone = 'dark',
}: {
  delay?: number;
  className?: string;
  tone?: 'dark' | 'paper';
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT_CONFIG);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={`hairline-draw hairline-draw--${tone} ${className}`}
      initial={reduced ? false : { scaleX: 0 }}
      animate={reduced || inView ? { scaleX: 1 } : { scaleX: 0 }}
      transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
    />
  );
}

/** Smooth rolling currency figure for Contrato de Noiva live simulator */
export function AnimatedCurrency({
  value,
  className = '',
}: {
  value: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (reduced) {
      setDisplayValue(value);
      prevRef.current = value;
      return;
    }

    const from = prevRef.current;
    prevRef.current = value;
    if (from === value) return;

    const controls = animate(from, value, {
      duration: 0.5,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, reduced]);

  return <span className={`tabular ${className}`}>{formatCurrency(displayValue)}</span>;
}
