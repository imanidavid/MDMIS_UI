import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../components/ui/Shell';
import { AlertStream } from '../components/ui/AlertStream';
import { ConfidenceBadge } from '../components/ui/ConfidenceBadge';
import { MineralTag } from '../components/ui/MineralTag';
import { SiteMiniViewport } from '../components/ui/SiteMiniViewport';
import { SITES, ORE_BODIES, ALERTS, COMMODITY_PRICES } from '../lib/mock-data';
import type { Site } from '../types';

/* ── Commodity ticker ─────────────────────────────────────── */
function CommodityTicker() {
  const [feedError, setFeedError] = useState(false);

  return (
    <div style={{
      display: 'flex',
      gap: 0,
      overflow: 'hidden',
      background: 'var(--bg-surface)',
      borderBottom: 'var(--border-subtle)',
      height: 36,
      position: 'relative',
    }}>
      {feedError ? (
        /* Price feed outage state */
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: '0 var(--space-5)',
          color: 'var(--state-offline)',
          fontSize: 'var(--text-sm)',
          fontFamily: 'var(--font-mono)',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--state-offline)',
            flexShrink: 0,
          }} />
          <span>LME price feed unavailable — last prices shown were 2026-07-04 06:00 UTC</span>
          <button
            onClick={() => setFeedError(false)}
            style={{
              background: 'none', border: '1px solid var(--bg-edge)',
              borderRadius: 'var(--radius-sm)', padding: '2px 8px',
              color: 'var(--ink-muted)', cursor: 'pointer', fontSize: '11px',
            }}
          >Retry</button>
        </div>
      ) : (
        <>
      {COMMODITY_PRICES.map((p, i) => (
        <div
          key={p.mineral}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            padding: '0 var(--space-5)',
            borderRight: i < COMMODITY_PRICES.length - 1 ? 'var(--border-subtle)' : 'none',
            fontSize: 'var(--text-sm)',
          }}
        >
          <MineralTag mineral={p.mineral} size="sm" />
          <span className="mono" style={{ color: 'var(--ink-primary)', fontWeight: 600, fontSize: '12px' }}>
            ${p.mineral === 'gold'
              ? p.price_usd_kg.toLocaleString('en-US', { minimumFractionDigits: 0 })
              : p.price_usd_kg.toFixed(2)
            }/kg
          </span>
          <span className="mono" style={{
            fontSize: '11px',
            color: p.change_pct >= 0 ? 'var(--state-verified)' : 'var(--state-error)',
            fontWeight: 600,
          }}>
            {p.change_pct >= 0 ? '▲' : '▼'} {Math.abs(p.change_pct).toFixed(1)}%
          </span>
        </div>
      ))}
      <div style={{
        marginLeft: 'auto',
        display: 'flex',
        alignItems: 'center',
        padding: '0 var(--space-4)',
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--ink-muted)',
        letterSpacing: '0.06em',
        borderLeft: 'var(--border-subtle)',
        whiteSpace: 'nowrap',
      }}>
        <button
          onClick={() => setFeedError(true)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--ink-muted)', fontSize: '10px', padding: '0 8px 0 0',
            letterSpacing: '0.06em',
          }}
          title="Simulate feed outage"
        >
          LME · 2026-07-04 08:00 UTC ↯
        </button>
      </div>
        </>
      )}
    </div>
  );
}

/* ── KPI card ─────────────────────────────────────────────── */
function KpiCard({ label, value, unit, sub, accent }: {
  label: string; value: string; unit?: string;
  sub?: string; accent?: string;
}) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: 'var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-2)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Strata texture */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 23px, oklch(0.30 0.012 258 / 0.15) 24px)',
        pointerEvents: 'none',
      }} />

      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        color: accent ?? 'var(--ink-muted)',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}>
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
        <span className="mono" style={{
          fontSize: 'var(--text-3xl)',
          fontWeight: 700,
          color: 'var(--ink-primary)',
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}>
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', fontWeight: 400 }}>
            {unit}
          </span>
        )}
      </div>
      {sub && (
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>{sub}</span>
      )}
    </div>
  );
}

/* ── Site row card ────────────────────────────────────────── */
function SiteCard({ site }: { site: Site }) {
  const navigate = useNavigate();
  const siteBodies = ORE_BODIES.filter(o => o.site_id === site.id);
  const avgConfidence = siteBodies.length > 0
    ? Math.round(siteBodies.reduce((s, o) => s + o.confidence, 0) / siteBodies.length)
    : 0;

  const statusColor: Record<string, string> = {
    active:    'var(--state-verified)',
    suspended: 'var(--state-error)',
    pending:   'var(--state-warning)',
    exhausted: 'var(--ink-muted)',
  };

  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: 'var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)',
        display: 'grid',
        gridTemplateColumns: '160px 1fr auto',
        gap: 'var(--space-5)',
        alignItems: 'start',
        animation: 'strata-emerge var(--duration-slow) var(--ease-stratum) both',
        transition: 'border-color var(--duration-fast) var(--ease-out-quart)',
        cursor: 'pointer',
      }}
      onClick={() => navigate('/explorer')}
      onKeyDown={e => e.key === 'Enter' && navigate('/explorer')}
      tabIndex={0}
      role="button"
      aria-label={`View subsurface explorer for ${site.name}`}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'oklch(0.40 0.02 258)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = '')}
    >
      {/* Mini 3D viewport */}
      {siteBodies.length > 0 ? (
        <SiteMiniViewport site={site} oreBodies={siteBodies} />
      ) : (
        <div style={{
          width: 160, height: 120,
          background: 'var(--bg-base)',
          borderRadius: 'var(--radius-md)',
          border: 'var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--ink-muted)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
        }}>
          No scan data
        </div>
      )}

      {/* Site info */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{
              fontFamily: "'Barlow Condensed', var(--font-display)",
              fontWeight: 600,
              fontSize: 'var(--text-xl)',
              letterSpacing: 'var(--tracking-tight)',
              color: 'var(--ink-primary)',
              lineHeight: 1.1,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}
              title={site.name}
            >
              {site.name}
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--ink-muted)',
              marginTop: 2,
            }}>
              {site.district} · {site.coordinates.utm}
            </div>
          </div>
          <span style={{
            marginLeft: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            fontWeight: 700,
            color: statusColor[site.status],
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusColor[site.status] }} />
            {site.status}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {site.minerals.map(m => <MineralTag key={m} mineral={m} size="sm" />)}
        </div>

        {siteBodies.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <span style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>
              AI CONFIDENCE (AVG)
            </span>
            <ConfidenceBadge value={avgConfidence} showLabel size="md" />
          </div>
        )}

        {/* Ore body quick stats */}
        {siteBodies.length > 0 && (
          <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
            {siteBodies.slice(0, 3).map(ore => (
              <div key={ore.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)', letterSpacing: '0.04em' }}>
                  {ore.grade_unit}
                </span>
                <span className="mono" style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--ink-primary)' }}>
                  {ore.grade.toFixed(2)}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>
                  at {ore.depth_m} m depth
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right column — license + area */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        alignItems: 'flex-end',
        fontSize: '11px',
        color: 'var(--ink-muted)',
        fontFamily: 'var(--font-mono)',
        whiteSpace: 'nowrap',
      }}>
        <span data-type="id">{site.license_no}</span>
        <span>{site.area_ha} ha</span>
        <span style={{ color: 'var(--ink-disabled)', fontSize: '10px' }}>
          {siteBodies.length} ore {siteBodies.length === 1 ? 'body' : 'bodies'} detected
        </span>
      </div>
    </div>
  );
}

/* ── Dashboard header ─────────────────────────────────────── */
function DashboardHeader() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-RW', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-RW', { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 'var(--space-5) var(--space-8)',
      borderBottom: 'var(--border-subtle)',
      background: 'var(--bg-surface)',
    }}>
      <div>
        <div style={{
          fontFamily: "'Barlow Condensed', var(--font-display)",
          fontSize: 'var(--text-2xl)',
          fontWeight: 700,
          letterSpacing: 'var(--tracking-tight)',
          color: 'var(--ink-primary)',
          lineHeight: 1,
        }}>
          Command Dashboard
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: 4 }}>
          Portfolio overview · Rwanda ASM Operations
        </div>
      </div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-5)',
      }}>
        <div style={{
          textAlign: 'right',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--ink-muted)',
          lineHeight: 1.4,
        }}>
          <div>{dateStr}</div>
          <div style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>{timeStr} CAT</div>
        </div>
        <button
          aria-label="Notifications"
          style={{
            background: 'var(--bg-raised)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-md)',
            width: 36, height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--state-alert)',
            position: 'relative',
          }}
        >
          <BellIcon />
          <span style={{
            position: 'absolute',
            top: 6, right: 6,
            width: 7, height: 7,
            background: 'var(--state-error)',
            borderRadius: '50%',
            border: '1.5px solid var(--bg-raised)',
          }} />
        </button>
      </div>
    </div>
  );
}

function BellIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1.5a4.5 4.5 0 014.5 4.5c0 3 1 4 1.5 4.5H2c.5-.5 1.5-1.5 1.5-4.5A4.5 4.5 0 018 1.5z" />
      <path d="M6.5 14a1.5 1.5 0 003 0" />
    </svg>
  );
}

/* ── Main export ──────────────────────────────────────────── */
export function CommandDashboard() {
  const activeSites = SITES.filter(s => s.status === 'active');
  const unacknowledged = ALERTS.filter(a => !a.acknowledged);

  return (
    <Shell portal="mining">
      <CommodityTicker />
      <DashboardHeader />

      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        overflow: 'hidden',
      }}>
        {/* ── Left: main content ── */}
        <div style={{ overflow: 'auto', padding: 'var(--space-8)' }}>
          {/* KPI row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 'var(--space-4)',
            marginBottom: 'var(--space-8)',
          }}>
            <KpiCard
              label="Active Sites"
              value={String(activeSites.length)}
              unit="/ 5 total"
              sub="3 operational today"
              accent="var(--accent-primary)"
            />
            <KpiCard
              label="Ore Bodies Mapped"
              value={String(ORE_BODIES.length)}
              unit="detections"
              sub="Across all active sites"
            />
            <KpiCard
              label="Open Alerts"
              value={String(unacknowledged.length)}
              unit="unacknowledged"
              sub={`${ALERTS.filter(a => a.severity === 'critical' && !a.acknowledged).length} critical`}
              accent="var(--state-alert)"
            />
            <KpiCard
              label="Lots In Transit"
              value="7"
              unit="active"
              sub="43.8 kg to export"
              accent="var(--state-syncing)"
            />
          </div>

          {/* Section label */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            marginBottom: 'var(--space-5)',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              fontWeight: 700,
              color: 'var(--ink-muted)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}>
              Site Portfolio
            </span>
            <div className="strata-divider" style={{ flex: 1 }} />
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--ink-muted)',
            }}>
              {SITES.length} sites · Rwanda TM / UTM 35S
            </span>
          </div>

          {/* Site cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {SITES.map((site, i) => (
              <div
                key={site.id}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <SiteCard site={site} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: alert stream ── */}
        <div style={{
          borderLeft: 'var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{
            padding: 'var(--space-4) var(--space-5)',
            borderBottom: 'var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              fontWeight: 700,
              color: 'var(--ink-muted)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}>
              Alert Stream
            </span>
            <span style={{
              background: unacknowledged.length > 0 ? 'var(--state-error)' : 'var(--bg-edge)',
              color: unacknowledged.length > 0 ? 'var(--bg-base)' : 'var(--ink-muted)',
              borderRadius: '10px',
              padding: '1px 8px',
              fontSize: '10px',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
            }}>
              {unacknowledged.length}
            </span>
          </div>

          <div style={{ flex: 1, overflow: 'auto' }}>
            <AlertStream alerts={ALERTS} maxVisible={20} />
          </div>

          {/* Production summary strip */}
          <div style={{
            padding: 'var(--space-4) var(--space-5)',
            borderTop: 'var(--border-subtle)',
            background: 'var(--bg-base)',
          }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--ink-muted)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: 'var(--space-3)',
            }}>
              Production Today
            </div>
            {[
              { site: 'RUT-001', kg: 84.2, target: 120, mineral: 'cassiterite' as const },
              { site: 'GAT-003', kg: 43.8, target: 60,  mineral: 'coltan' as const },
              { site: 'RUL-007', kg: 31.1, target: 45,  mineral: 'coltan' as const },
            ].map(row => (
              <div key={row.site} style={{ marginBottom: 'var(--space-3)' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                  fontSize: '11px',
                }}>
                  <span className="mono" style={{ color: 'var(--ink-secondary)' }}>{row.site}</span>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                    {row.kg}/{row.target} kg
                  </span>
                </div>
                <div style={{
                  height: 3,
                  background: 'var(--bg-edge)',
                  borderRadius: 2,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${(row.kg / row.target) * 100}%`,
                    background: row.mineral === 'coltan'
                      ? 'oklch(0.38 0.08 268)'
                      : 'oklch(0.62 0.13 62)',
                    borderRadius: 2,
                    transition: 'width 1s var(--ease-out-quart)',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
