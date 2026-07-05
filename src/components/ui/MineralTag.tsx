import type { MineralType } from '../../types';
import { MINERAL_LABELS } from '../../lib/mock-data';

const MINERAL_STYLES: Record<MineralType, { bg: string; border: string; color: string }> = {
  coltan:      { bg: 'oklch(0.38 0.08 268 / 0.18)', border: 'oklch(0.38 0.08 268 / 0.5)', color: 'oklch(0.70 0.06 268)' },
  cassiterite: { bg: 'oklch(0.62 0.13 62 / 0.16)',  border: 'oklch(0.62 0.13 62 / 0.5)',  color: 'oklch(0.78 0.11 62)'  },
  wolframite:  { bg: 'oklch(0.52 0.025 228 / 0.16)',border: 'oklch(0.52 0.025 228 / 0.5)',color: 'oklch(0.72 0.02 228)' },
  gold:        { bg: 'oklch(0.82 0.17 88 / 0.14)',  border: 'oklch(0.82 0.17 88 / 0.5)',  color: 'oklch(0.86 0.14 88)'  },
};

interface Props {
  mineral: MineralType;
  size?: 'sm' | 'md';
}

export function MineralTag({ mineral, size = 'md' }: Props) {
  const s = MINERAL_STYLES[mineral];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: size === 'sm' ? '2px 6px' : '3px 9px',
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: '2px',
        fontSize: size === 'sm' ? '10px' : '11px',
        fontWeight: 600,
        color: s.color,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        fontFamily: 'var(--font-mono)',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: size === 'sm' ? 5 : 6,
          height: size === 'sm' ? 5 : 6,
          borderRadius: '50%',
          background: s.color,
          flexShrink: 0,
        }}
      />
      {MINERAL_LABELS[mineral]}
    </span>
  );
}
