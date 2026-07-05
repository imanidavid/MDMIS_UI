import { useState } from 'react';
import type { Alert } from '../../types';

interface Props {
  alerts: Alert[];
  maxVisible?: number;
}

const SEVERITY_STYLES = {
  critical: { color: 'var(--state-error)',   border: 'var(--state-error)',   icon: '⬤', label: 'CRITICAL' },
  warning:  { color: 'var(--state-alert)',   border: 'var(--state-alert)',   icon: '◆', label: 'WARNING'  },
  info:     { color: 'var(--state-syncing)', border: 'var(--state-syncing)', icon: '◉', label: 'INFO'     },
};

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m ago`;
  if (m > 0) return `${m}m ago`;
  return 'just now';
}

export function AlertStream({ alerts, maxVisible = 5 }: Props) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const visible = alerts
    .filter(a => !dismissed.has(a.id))
    .slice(0, maxVisible);

  if (visible.length === 0) {
    return (
      <div style={{
        padding: 'var(--space-6)',
        textAlign: 'center',
        color: 'var(--ink-muted)',
        fontSize: 'var(--text-sm)',
        borderTop: 'var(--border-subtle)',
      }}>
        No active alerts
      </div>
    );
  }

  return (
    <div role="log" aria-label="Alert stream" aria-live="polite">
      {visible.map((alert, i) => {
        const s = SEVERITY_STYLES[alert.severity];
        return (
          <div
            key={alert.id}
            style={{
              display: 'flex',
              gap: 'var(--space-3)',
              padding: 'var(--space-3) var(--space-4)',
              borderTop: i === 0 ? 'none' : 'var(--border-subtle)',
              background: alert.acknowledged ? 'transparent' : `${s.color.replace(')', ' / 0.04)')}`,
              animation: `strata-emerge var(--duration-normal) var(--ease-stratum) both`,
              animationDelay: `${i * 60}ms`,
              position: 'relative',
            }}
          >
            {/* Severity indicator stripe — NOT a side border, uses full left accent correctly */}
            <div style={{
              width: 2,
              borderRadius: 1,
              background: s.color,
              opacity: alert.acknowledged ? 0.4 : 1,
              flexShrink: 0,
            }} />

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                marginBottom: '2px',
              }}>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  fontWeight: 700,
                  color: s.color,
                  letterSpacing: '0.1em',
                  opacity: alert.acknowledged ? 0.6 : 1,
                }}>
                  {s.label}
                </span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: 'var(--ink-muted)',
                }}>
                  {alert.site_id}
                </span>
                {!alert.acknowledged && (
                  <span style={{
                    width: 5, height: 5,
                    borderRadius: '50%',
                    background: s.color,
                    animation: 'pulse-sync 2s infinite',
                  }} />
                )}
              </div>
              <p style={{
                fontSize: 'var(--text-sm)',
                color: alert.acknowledged ? 'var(--ink-muted)' : 'var(--ink-secondary)',
                lineHeight: 'var(--leading-tight)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {alert.message}
              </p>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '4px',
              flexShrink: 0,
            }}>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--ink-muted)',
                whiteSpace: 'nowrap',
              }}>
                {timeAgo(alert.timestamp)}
              </span>
              {!alert.acknowledged && (
                <button
                  onClick={() => setDismissed(d => new Set([...d, alert.id]))}
                  aria-label="Dismiss alert"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--ink-muted)',
                    cursor: 'pointer',
                    fontSize: '11px',
                    padding: '2px 4px',
                    borderRadius: 'var(--radius-sm)',
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
