import type { SyncStatus } from '../../types';

interface Props {
  status: SyncStatus;
  pendingCount?: number;
  lastSync?: string;
}

const STATUS_CONFIG: Record<SyncStatus, { label: string; color: string; pulse: boolean }> = {
  online:   { label: 'Live',     color: 'var(--state-verified)', pulse: false },
  syncing:  { label: 'Syncing',  color: 'var(--state-syncing)',  pulse: true  },
  offline:  { label: 'Offline',  color: 'var(--state-offline)',  pulse: false },
  conflict: { label: 'Conflict', color: 'var(--state-error)',    pulse: true  },
};

/* Seismograph bar cluster — each bar is a phase of the waveform */
function SeismoBars({ color }: { color: string }) {
  const heights = [4, 10, 6, 14, 8, 12, 5, 9];
  return (
    <svg width={24} height={16} aria-hidden="true">
      {heights.map((h, i) => (
        <rect
          key={i}
          x={i * 3}
          y={(16 - h) / 2}
          width={2}
          height={h}
          rx={1}
          fill={color}
          className="anim-seismograph"
          style={{
            animation: `seismograph ${0.8 + i * 0.1}s ease-in-out infinite`,
            transformOrigin: `${i * 3 + 1}px 8px`,
            animationDelay: `${i * 0.08}s`,
          }}
        />
      ))}
    </svg>
  );
}

export function SyncStatus({ status, pendingCount, lastSync }: Props) {
  const cfg = STATUS_CONFIG[status];

  return (
    <div
      role="status"
      aria-label={`Sync status: ${cfg.label}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 10px',
        background: 'var(--bg-surface)',
        border: `1px solid ${cfg.color}33`,
        borderRadius: 'var(--radius-md)',
        fontSize: '12px',
        color: cfg.color,
        fontWeight: 600,
        letterSpacing: '0.04em',
      }}
    >
      {status === 'syncing' ? (
        <SeismoBars color={cfg.color} />
      ) : (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: cfg.color,
            flexShrink: 0,
            animation: cfg.pulse ? 'pulse-sync 1.4s ease-in-out infinite' : undefined,
          }}
        />
      )}

      <span>{cfg.label}</span>

      {status === 'offline' && pendingCount !== undefined && pendingCount > 0 && (
        <span
          style={{
            background: 'var(--state-alert)',
            color: 'var(--bg-base)',
            borderRadius: '10px',
            padding: '1px 6px',
            fontSize: '10px',
            fontWeight: 700,
          }}
        >
          {pendingCount} pending
        </span>
      )}

      {status === 'online' && lastSync && (
        <span style={{ color: 'var(--ink-muted)', fontWeight: 400, fontSize: '11px' }}>
          {lastSync}
        </span>
      )}
    </div>
  );
}
