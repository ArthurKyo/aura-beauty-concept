import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BarChart3, TrendingUp } from 'lucide-react';
import { formatCurrency, formatCurrencyCompact } from '../../lib/format';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';

export interface CashflowSeriesPoint {
  monthKey: string;
  label: string;
  revenue: number;
  expenses: number;
}

interface CashflowChartProps {
  series: CashflowSeriesPoint[];
  defaultMode?: 'bars' | 'area';
}

function buildSmoothCurve(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function CashflowChart({ series, defaultMode = 'bars' }: CashflowChartProps) {
  const uid = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<'bars' | 'area'>(defaultMode);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(1000, ...series.flatMap((p) => [p.revenue, p.expenses]));
  const ceiling = Math.ceil(maxVal / 5000) * 5000;

  const width = 560;
  const height = 248;
  const padLeft = 62;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const groupWidth = series.length > 0 ? plotW / series.length : plotW;
  const barW = Math.min(24, groupWidth * 0.25);
  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  const revPoints = series.map((pt, idx) => ({
    x: padLeft + groupWidth * idx + groupWidth / 2,
    y: baselineY - (pt.revenue / ceiling) * plotH,
  }));
  const expPoints = series.map((pt, idx) => ({
    x: padLeft + groupWidth * idx + groupWidth / 2,
    y: baselineY - (pt.expenses / ceiling) * plotH,
  }));

  const revLinePath = buildSmoothCurve(revPoints);
  const expLinePath = buildSmoothCurve(expPoints);
  const revAreaPath =
    revPoints.length > 0
      ? `${revLinePath} L ${revPoints[revPoints.length - 1].x.toFixed(1)} ${baselineY} L ${revPoints[0].x.toFixed(1)} ${baselineY} Z`
      : '';

  const hoveredPoint = hoveredIdx !== null ? series[hoveredIdx] ?? null : null;
  const hoveredProfit = hoveredPoint ? hoveredPoint.revenue - hoveredPoint.expenses : 0;
  const hoveredMargin =
    hoveredPoint && hoveredPoint.revenue > 0
      ? Math.round((hoveredProfit / hoveredPoint.revenue) * 100)
      : 0;

  return (
    <div className="chart-shell">
      <div className="chart-header-controls">
        <div className="chart-legend">
          <span>
            <span className="chart-legend__dot" style={{ background: '#8C6453' }} />
            Entradas (faturamento)
          </span>
          <span>
            <span className="chart-legend__dot" style={{ background: '#CFC4BC' }} />
            Saídas (insumos e estrutura)
          </span>
        </div>

        <div className="chart-segmented" role="tablist" aria-label="Modo de exibição do gráfico">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bars'}
            className={`chart-segmented__btn ${mode === 'bars' ? 'chart-segmented__btn--active' : ''}`}
            onClick={() => setMode('bars')}
          >
            {mode === 'bars' && (
              <motion.span
                layoutId={`chart-mode-${uid}`}
                className="chart-segmented__pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <BarChart3 size={13} strokeWidth={1.8} />
            <span>Barras</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'area'}
            className={`chart-segmented__btn ${mode === 'area' ? 'chart-segmented__btn--active' : ''}`}
            onClick={() => setMode('area')}
          >
            {mode === 'area' && (
              <motion.span
                layoutId={`chart-mode-${uid}`}
                className="chart-segmented__pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <TrendingUp size={13} strokeWidth={1.8} />
            <span>Curva</span>
          </button>
        </div>
      </div>

      <div className="chart-stage" onMouseLeave={() => setHoveredIdx(null)}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="cashflow-svg"
          role="img"
          aria-label="Gráfico interativo mensal de entradas e saídas"
        >
          <defs>
            <linearGradient id={`revBarGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8C6453" />
              <stop offset="100%" stopColor="#BA9483" />
            </linearGradient>
            <linearGradient id={`expBarGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D5CAC2" />
              <stop offset="100%" stopColor="#E7DFD8" />
            </linearGradient>
            <linearGradient id={`revAreaGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8C6453" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#8C6453" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid & Y-Axis Ticks */}
          {gridTicks.map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const tickVal = ceiling * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={ratio === 0 ? '#DDD3CB' : '#EFE8E1'}
                  strokeDasharray={ratio === 0 ? undefined : '3 5'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#7A6C64"
                  fontSize="10"
                  fontFamily="var(--font-crm-mono)"
                >
                  {formatCurrencyCompact(tickVal)}
                </text>
              </g>
            );
          })}

          {/* Hover Spotlight Band */}
          {hoveredIdx !== null && (
            <motion.rect
              x={padLeft + groupWidth * hoveredIdx + 4}
              y={padTop - 4}
              width={Math.max(10, groupWidth - 8)}
              height={plotH + 4}
              rx={10}
              fill="rgba(140, 100, 83, 0.065)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16 }}
            />
          )}

          {/* MODE A: Animated Rounded Bars */}
          {mode === 'bars' &&
            series.map((point, idx) => {
              const cx = padLeft + groupWidth * idx + groupWidth / 2;
              const revH = Math.max(4, (point.revenue / ceiling) * plotH);
              const expH = Math.max(4, (point.expenses / ceiling) * plotH);
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

              return (
                <g
                  key={`bar-${point.monthKey}`}
                  style={{ opacity: isDimmed ? 0.5 : 1, transition: 'opacity 0.18s' }}
                >
                  <motion.rect
                    x={cx - barW - 3}
                    width={barW}
                    rx={6}
                    fill={`url(#revBarGrad-${uid})`}
                    initial={reduced ? { y: baselineY - revH, height: revH } : { y: baselineY, height: 0 }}
                    animate={{ y: baselineY - revH, height: revH }}
                    transition={{ duration: 0.65, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                  />
                  <motion.rect
                    x={cx + 3}
                    width={barW}
                    rx={6}
                    fill={`url(#expBarGrad-${uid})`}
                    initial={reduced ? { y: baselineY - expH, height: expH } : { y: baselineY, height: 0 }}
                    animate={{ y: baselineY - expH, height: expH }}
                    transition={{ duration: 0.65, delay: idx * 0.06 + 0.05, ease: EDITORIAL_EASE }}
                  />
                </g>
              );
            })}

          {/* MODE B: Animated Smooth Curve + Area Fill */}
          {mode === 'area' && (
            <g>
              <motion.path
                d={revAreaPath}
                fill={`url(#revAreaGrad-${uid})`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
              />
              <motion.path
                d={expLinePath}
                fill="none"
                stroke="#B2A49B"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
              />
              <motion.path
                d={revLinePath}
                fill="none"
                stroke="#7E5747"
                strokeWidth="2.6"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
              />

              {hoveredIdx !== null && revPoints[hoveredIdx] && (
                <line
                  x1={revPoints[hoveredIdx].x}
                  y1={padTop}
                  x2={revPoints[hoveredIdx].x}
                  y2={baselineY}
                  stroke="rgba(140, 100, 83, 0.35)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              {revPoints.map((pt, idx) => {
                const isActive = hoveredIdx === idx;
                return (
                  <g key={`dot-${series[idx].monthKey}`}>
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6 : 4}
                      fill="#FFFFFF"
                      stroke="#7E5747"
                      strokeWidth={isActive ? 2.8 : 2.2}
                      initial={reduced ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.35, delay: 0.25 + idx * 0.06 }}
                    />
                    <motion.circle
                      cx={expPoints[idx].x}
                      cy={expPoints[idx].y}
                      r={isActive ? 4.5 : 3}
                      fill="#FFFFFF"
                      stroke="#9F9087"
                      strokeWidth="1.8"
                      initial={reduced ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.35, delay: 0.3 + idx * 0.06 }}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Month Labels + Full-Height Interactive Hover Zones */}
          {series.map((point, idx) => {
            const cx = padLeft + groupWidth * idx + groupWidth / 2;
            const isActive = hoveredIdx === idx;
            return (
              <g key={`axis-${point.monthKey}`}>
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fill={isActive ? '#1C1513' : '#7A6C64'}
                  fontSize="11"
                  fontWeight={isActive ? 600 : 500}
                  fontFamily="var(--font-crm)"
                >
                  {point.label}
                </text>
                <rect
                  x={padLeft + groupWidth * idx}
                  y={padTop}
                  width={groupWidth}
                  height={plotH + padBottom}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                />
              </g>
            );
          })}
        </svg>

        {/* High-Contrast Espresso Floating Glass Tooltip */}
        <AnimatePresence>
          {hoveredPoint && (
            <motion.div
              key={hoveredPoint.monthKey}
              className="chart-tooltip"
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.16 }}
            >
              <div className="chart-tooltip__month">{hoveredPoint.label}</div>
              <div className="chart-tooltip__row">
                <span>Entradas</span>
                <strong style={{ color: '#e6c8ba' }}>{formatCurrency(hoveredPoint.revenue)}</strong>
              </div>
              <div className="chart-tooltip__row">
                <span>Saídas</span>
                <span>{formatCurrency(hoveredPoint.expenses)}</span>
              </div>
              <div className="chart-tooltip__row chart-tooltip__row--profit">
                <span>Líquido ({hoveredMargin}%)</span>
                <strong style={{ color: hoveredProfit >= 0 ? '#9ec0a5' : '#ea9e97' }}>
                  {formatCurrency(hoveredProfit)}
                </strong>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
