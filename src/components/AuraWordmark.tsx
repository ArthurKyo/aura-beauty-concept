import { assetUrl } from '../lib/assets';

interface AuraWordmarkProps {
  compact?: boolean;
  showSeal?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Official Aura Beauty Concept brand lockup recreating the calligraphic
 * arched swashes across A-U-R-A from @aurabeautyconcept_, optionally paired
 * with the authentic circular Instagram seal.
 */
export function AuraWordmark({
  compact = false,
  showSeal = false,
  tone = 'light',
  className = '',
}: AuraWordmarkProps) {
  const mainInk = tone === 'dark' ? '#231714' : '#F4EDE8';
  const accentInk = tone === 'dark' ? '#8C6759' : '#B59587';

  return (
    <span
      className={`aura-logo-lockup ${compact ? 'aura-logo-lockup--compact' : ''} ${className}`}
      aria-label="Aura Beauty Concept"
    >
      {showSeal && (
        <img
          src={assetUrl('/images/curated/logo-official.jpg')}
          alt=""
          aria-hidden="true"
          className="aura-logo-seal"
        />
      )}
      <svg
        viewBox={compact ? '0 0 210 56' : '0 0 240 84'}
        className="aura-logo-svg"
        role="img"
        aria-label="Aura Beauty Concept"
      >
        {/* Calligraphic arched swash entering the left A */}
        <path
          d="M 6 39 Q 28 28 52 38"
          fill="none"
          stroke={accentInk}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Calligraphic arched swash sweeping across the right A */}
        <path
          d={compact ? 'M 152 40 Q 180 28 205 37' : 'M 176 41 Q 206 28 234 38'}
          fill="none"
          stroke={accentInk}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <text
          x={compact ? '105' : '120'}
          y="42"
          textAnchor="middle"
          fill={mainInk}
          fontFamily="'Instrument Serif', Georgia, serif"
          fontSize={compact ? '38' : '44'}
          fontWeight="400"
          letterSpacing="6"
        >
          AURA
        </text>
        {!compact && (
          <>
            <line x1="28" y1="60" x2="74" y2="60" stroke={accentInk} strokeWidth="0.7" opacity="0.7" />
            <text
              x="120"
              y="64"
              textAnchor="middle"
              fill={accentInk}
              fontFamily="'Instrument Sans', sans-serif"
              fontSize="10.5"
              fontWeight="500"
              letterSpacing="5"
            >
              BEAUTY
            </text>
            <line x1="166" y1="60" x2="212" y2="60" stroke={accentInk} strokeWidth="0.7" opacity="0.7" />
            <text
              x="120"
              y="79"
              textAnchor="middle"
              fill={accentInk}
              fontFamily="'Instrument Sans', sans-serif"
              fontSize="7.4"
              fontWeight="500"
              letterSpacing="4.6"
              opacity="0.88"
            >
              CONCEPT
            </text>
          </>
        )}
      </svg>
    </span>
  );
}
