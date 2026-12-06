import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { formatCurrency, formatCurrencyCompact } from '../../lib/format';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';

export interface CategorySlice {
  category: string;
  total: number;
}

/** High-contrast couture palette calibrated for Porcelain White CRM cards */
const SLICE_PALETTE = [
  '#8C6453', // Cocoa Cashmere (Noivas)
  '#4B7A5D', // Deep Atelier Sage (Maquiagem)
  '#C48B45', // Burnished Gold (Cílios)
  '#7A6687', // Soft Dusk Plum (Penteados)
  '#A67864', // Warm Terracotta
];

export function CategoryDonutChart({ items }: { items: CategorySlice[] }) {
  const reduced = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const grandTotal = items.reduce((sum, r) => sum + r.total, 0);
  const maxItem = Math.max(1, ...items.map((r) => r.total));

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const slices = items.map((item, idx) => {
    const fraction = grandTotal > 0 ? item.total / grandTotal : 0;
    const strokeLen = Math.max(0, fraction * circumference - 3);
    const dashOffset = -(cumulativeFraction * circumference);
    cumulativeFraction += fraction;
    return {
      ...item,
      fraction,
      pct: Math.round(fraction * 100),
      color: SLICE_PALETTE[idx % SLICE_PALETTE.length],
      strokeLen,
      dashOffset,
    };
  });

  const activeSlice = slices.find((s) => s.category === activeCategory) ?? null;

  return (
    <div className="donut-stack" onMouseLeave={() => setActiveCategory(null)}>
      <div className="donut-ring-wrap">
        <svg
          viewBox="0 0 150 150"
          className="donut-svg"
          role="img"
          aria-label="Distribuição da receita por categoria"
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#EFE8E2"
            strokeWidth="13"
          />
          {slices.map((slice, idx) => {
            const isHovered = activeCategory === slice.category;
            const isDimmed = activeCategory !== null && !isHovered;
            return (
              <motion.circle
                key={slice.category}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeLinecap="round"
                strokeWidth={isHovered ? 16 : 13}
                strokeDasharray={`${slice.strokeLen} ${circumference}`}
                strokeDashoffset={slice.dashOffset}
                style={{
                  cursor: 'pointer',
                  opacity: isDimmed ? 0.32 : 1,
                  transition: 'stroke-width 0.2s ease, opacity 0.2s ease',
                }}
                initial={
                  reduced
                    ? false
                    : { strokeDasharray: `0 ${circumference}`, opacity: 0 }
                }
                animate={{
                  strokeDasharray: `${slice.strokeLen} ${circumference}`,
                  opacity: isDimmed ? 0.32 : 1,
                }}
                transition={{ duration: 0.85, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                onMouseEnter={() => setActiveCategory(slice.category)}
              />
            );
          })}
        </svg>

        <div className="donut-center">
          <span className="donut-center__label">
            {activeSlice ? activeSlice.category : 'Acumulado'}
          </span>
          <strong className="donut-center__value">
            {formatCurrencyCompact(activeSlice ? activeSlice.total : grandTotal)}
          </strong>
          <span className="donut-center__pct">
            {activeSlice ? `${activeSlice.pct}% do total` : `${slices.length} categorias`}
          </span>
        </div>
      </div>

      {/* Full-width legend rows — zero horizontal clipping or awkward text wrap */}
      <div className="breakdown-list">
        {slices.map((slice, idx) => {
          const isActive = activeCategory === slice.category;
          const barPct = Math.max(6, Math.round((slice.total / maxItem) * 100));
          return (
            <div
              key={slice.category}
              className={`breakdown-item ${isActive ? 'breakdown-item--active' : ''}`}
              onMouseEnter={() => setActiveCategory(slice.category)}
            >
              <div className="breakdown-row__top">
                <span className="breakdown-row__name">
                  <span
                    className="chart-legend__dot"
                    style={{ background: slice.color, marginRight: 0 }}
                  />
                  <span>{slice.category}</span>
                </span>
                <span className="breakdown-row__amount tabular">
                  <span>{formatCurrency(slice.total)}</span>
                  <span className="breakdown-row__pct">{slice.pct}%</span>
                </span>
              </div>
              <div className="breakdown-bar">
                <motion.div
                  className="breakdown-bar__fill"
                  style={{ background: slice.color }}
                  initial={reduced ? { width: `${barPct}%` } : { width: 0 }}
                  animate={{ width: `${barPct}%` }}
                  transition={{ duration: 0.72, delay: idx * 0.07, ease: EDITORIAL_EASE }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
