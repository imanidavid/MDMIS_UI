import type { ConfidenceLevel } from '../../types';

interface Props {
  value: ConfidenceLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

function confidenceColor(v: number): string {
  if (v >= 90) return 'oklch(0.58 0.16 162)';     // malachite — high
  if (v >= 75) return 'oklch(0.62 0.13 62)';      // cassiterite — good
  if (v >= 60) return 'oklch(0.78 0.18 78)';      // amber — moderate
  if (v >= 45) return 'oklch(0.58 0.19 38)';      // laterite — low
  return 'oklch(0.52 0.025 228)';                  // wolframite grey — very low
}

function confidenceLabel(v: number): string {
  if (v >= 90) return 'High';
  if (v >= 75) return 'Good';
  if (v >= 60) return 'Moderate';
  if (v >= 45) return 'Low';
  return 'Very Low';
}

export function ConfidenceBadge({ value, showLabel = false, size = 'md' }: Props) {
  const color = confidenceColor(value);
  const opacity = 0.28 + (value / 100) * 0.72; // 0.28–1.0
  const radius = size === 'sm' ? 3 : size === 'lg' ? 6 : 4;
  const barW = size === 'sm' ? 36 : size === 'lg' ? 64 : 48;
  const barH = size === 'sm' ? 3 : size === 'lg' ? 6 : 4;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      {/* Confidence bar — opacity encodes certainty */}
      <svg
        width={barW}
        height={barH + 2}
        role="img"
        aria-label={`AI confidence: ${value}%`}
        style={{ flexShrink: 0 }}
      >
        {/* Track */}
        <rect
          x={0} y={1}
          width={barW} height={barH}
          rx={radius}
          fill={color}
          opacity={0.18}
        />
        {/* Fill — opacity varies with confidence (the material encoding) */}
        <rect
          x={0} y={1}
          width={(value / 100) * barW} height={barH}
          rx={radius}
          fill={color}
          opacity={opacity}
        />
        {/* Ripple on low confidence */}
        {value < 60 && (
          <rect
            x={0} y={1}
            width={(value / 100) * barW} height={barH}
            rx={radius}
            fill={color}
            opacity={0.25}
            style={{
              animation: 'confidence-ripple 2s ease-out infinite',
              transformOrigin: 'left center',
            }}
          />
        )}
      </svg>

      <span
        className="mono"
        style={{
          fontSize: size === 'sm' ? '11px' : size === 'lg' ? '14px' : '12px',
          color,
          opacity,
          fontWeight: 600,
          letterSpacing: '0.01em',
        }}
      >
        {value}%
      </span>

      {showLabel && (
        <span
          style={{
            fontSize: '11px',
            color: 'var(--ink-muted)',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          {confidenceLabel(value)}
        </span>
      )}
    </span>
  );
}
