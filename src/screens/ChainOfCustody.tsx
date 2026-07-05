import { useState, useEffect } from 'react';
import { Shell } from '../components/ui/Shell';
import { MineralTag } from '../components/ui/MineralTag';
import { LOTS, SITES } from '../lib/mock-data';
import type { Lot, LotEvent } from '../types';

/* ── Timeline event node ──────────────────────────────────── */
function EventNode({ event, index, isLast }: {
  event: LotEvent; index: number; total?: number; isLast: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const ts = new Date(event.timestamp);
  const dateStr = ts.toLocaleDateString('en-RW', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = ts.toLocaleTimeString('en-RW', { hour: '2-digit', minute: '2-digit' });
  const isFlagged = event.flagged;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '80px 24px 1fr',
      gap: 'var(--space-4)',
      animation: `strata-emerge var(--duration-slow) var(--ease-stratum) both`,
      animationDelay: `${index * 60}ms`,
    }}>
      {/* Timestamp */}
      <div style={{ textAlign: 'right', paddingTop: 4 }}>
        <div className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)', lineHeight: 1.3 }}>
          {dateStr}
        </div>
        <div className="mono" style={{ fontSize: '10px', color: 'var(--ink-disabled)', lineHeight: 1.3 }}>
          {timeStr}
        </div>
      </div>

      {/* Timeline track */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Connector line from above */}
        <div style={{
          width: 1,
          height: 12,
          background: index === 0 ? 'transparent' : (isFlagged ? 'var(--state-error)' : 'var(--bg-edge)'),
        }} />
        {/* Node dot */}
        <div style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          border: `2px solid ${isFlagged ? 'var(--state-error)' : event.signature ? 'var(--state-verified)' : 'var(--bg-edge)'}`,
          background: isFlagged
            ? 'var(--state-error)'
            : event.signature
              ? 'var(--state-verified)'
              : 'var(--bg-raised)',
          flexShrink: 0,
          zIndex: 1,
          boxShadow: event.signature ? `0 0 8px var(--state-verified)33` : 'none',
        }} />
        {/* Connector line below */}
        {!isLast && (
          <div style={{
            width: 1,
            flex: 1,
            minHeight: 24,
            background: isFlagged ? 'var(--state-error)' : 'var(--bg-edge)',
          }} />
        )}
      </div>

      {/* Event content */}
      <div style={{ paddingBottom: 'var(--space-5)' }}>
        <button
          onClick={() => setExpanded(e => !e)}
          style={{
            width: '100%',
            background: isFlagged
              ? 'oklch(0.58 0.22 25 / 0.08)'
              : 'var(--bg-surface)',
            border: `1px solid ${isFlagged ? 'var(--state-error)' : 'var(--border-subtle)'}`,
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4)',
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'all var(--duration-fast)',
          }}
          aria-expanded={expanded}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: 'var(--text-base)',
                color: isFlagged ? 'var(--state-error)' : 'var(--ink-primary)',
                fontWeight: 500,
                marginBottom: 'var(--space-2)',
                lineHeight: 'var(--leading-tight)',
              }}>
                {isFlagged && <span style={{ marginRight: 6 }}>⚠</span>}
                {event.action}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'center' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--ink-muted)',
                }}>
                  📍 {event.location}
                </span>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div className="mono" style={{
                fontSize: 'var(--text-md)',
                fontWeight: 700,
                color: 'var(--ink-primary)',
              }} data-type="weight">
                {event.weight_kg.toFixed(1)} kg
              </div>
              {index > 0 && event.weight_kg !== LOTS[0].weight_initial_kg && (
                <div className="mono" style={{
                  fontSize: '10px',
                  color: event.weight_kg < LOTS[0].events[index - 1]?.weight_kg
                    ? 'var(--state-alert)'
                    : 'var(--state-verified)',
                }}>
                  {event.weight_kg < (LOTS[0].events[index - 1]?.weight_kg ?? event.weight_kg)
                    ? '▼'
                    : '▲'} processing loss
                </div>
              )}
            </div>
          </div>

          {/* Signature badge */}
          {event.signature && (
            <div style={{
              marginTop: 'var(--space-3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              background: 'var(--state-verified)18',
              border: '1px solid var(--state-verified)44',
              borderRadius: 'var(--radius-sm)',
              padding: '3px 8px',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--state-verified)',
            }}>
              <span>✓</span>
              <span>Digitally signed · {event.signature.slice(0, 14)}…</span>
            </div>
          )}
        </button>

        {/* Expanded detail */}
        {expanded && (
          <div style={{
            background: 'var(--bg-base)',
            border: 'var(--border-subtle)',
            borderTop: 'none',
            borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
            padding: 'var(--space-4)',
            animation: 'drill-in var(--duration-fast) var(--ease-out-quart)',
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              {[
                ['Actor', event.actor],
                ['Role', event.actor_role],
                ['Coordinates', event.coordinates
                  ? `${event.coordinates.lat.toFixed(4)}, ${event.coordinates.lon.toFixed(4)}`
                  : 'Not recorded'],
                ['Event ID', event.id],
              ].map(([k, v]) => (
                <div key={k as string}>
                  <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>{k}</div>
                  <div className="mono" style={{ fontSize: '12px', color: 'var(--ink-secondary)', fontWeight: 500, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
            {event.signature && (
              <div style={{ marginTop: 'var(--space-3)', borderTop: 'var(--border-subtle)', paddingTop: 'var(--space-3)' }}>
                <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>Full Signature</div>
                <div className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)', marginTop: 2, wordBreak: 'break-all' }}>
                  {event.signature}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Lot selector ────────────────────────────────────────── */
function LotSummaryCard({ lot, active, onClick }: { lot: Lot; active: boolean; onClick: () => void }) {
  const site = SITES.find(s => s.id === lot.site_id);
  const statusColors: Record<string, string> = {
    verified:   'var(--state-verified)',
    pending:    'var(--state-warning)',
    flagged:    'var(--state-error)',
    transferred:'var(--state-syncing)',
  };

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        background: active ? 'oklch(0.62 0.13 62 / 0.10)' : 'var(--bg-surface)',
        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-4)',
        textAlign: 'left',
        cursor: 'pointer',
        marginBottom: 'var(--space-3)',
        transition: 'all var(--duration-fast)',
      }}
      aria-pressed={active}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="mono" style={{
            fontSize: '13px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            marginBottom: 4,
          }} data-type="id">
            {lot.id}
          </div>
          <MineralTag mineral={lot.mineral} size="sm" />
        </div>
        <span style={{
          fontSize: '10px',
          fontWeight: 700,
          color: statusColors[lot.status] ?? 'var(--ink-muted)',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}>
          {lot.status}
        </span>
      </div>
      <div style={{ marginTop: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
        <span style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
          {site?.name ?? lot.site_id}
        </span>
        <span className="mono" style={{ color: 'var(--ink-secondary)', fontWeight: 600 }} data-type="weight">
          {lot.weight_current_kg.toFixed(1)} kg
        </span>
      </div>
    </button>
  );
}

/* ── Lot detail header ───────────────────────────────────── */
function LotDetailHeader({ lot }: { lot: Lot }) {
  const site = SITES.find(s => s.id === lot.site_id);
  const loss = lot.weight_initial_kg - lot.weight_current_kg;
  const lossPct = (loss / lot.weight_initial_kg) * 100;

  return (
    <div style={{
      background: 'var(--bg-surface)',
      borderBottom: 'var(--border-subtle)',
      padding: 'var(--space-6) var(--space-8)',
    }}>
      <div style={{ display: 'flex', gap: 'var(--space-8)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', marginBottom: 'var(--space-2)' }}>
            LOT ID
          </div>
          <div className="mono" style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            letterSpacing: '-0.01em',
          }} data-type="id">
            {lot.id}
          </div>
          <div style={{ marginTop: 'var(--space-3)', display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <MineralTag mineral={lot.mineral} />
            <span className="mono" style={{
              fontSize: '13px',
              color: 'var(--accent-primary)',
              fontWeight: 600,
              background: 'var(--accent-glow)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
            }}>
              {lot.grade} {lot.grade_unit}
            </span>
          </div>
        </div>

        {/* QR code placeholder */}
        <div style={{
          width: 80,
          height: 80,
          background: 'var(--bg-raised)',
          border: 'var(--border-default)',
          borderRadius: 'var(--radius-md)',
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gridTemplateRows: 'repeat(7, 1fr)',
          gap: 1,
          padding: 6,
        }}>
          {/* Schematic QR pattern */}
          {Array.from({ length: 49 }, (_, i) => {
            const r = Math.floor(i / 7);
            const c = i % 7;
            const edge = r < 2 || r > 4 || c < 2 || c > 4;
            const fill = (r === 0 || r === 6 || (r >= 0 && r <= 2 && (c === 0 || c === 2)) ||
              (r >= 4 && r <= 6 && (c === 4 || c === 6)) ||
              Math.random() > 0.55) && edge;
            return (
              <div key={i} style={{
                background: fill ? 'var(--ink-secondary)' : 'transparent',
                borderRadius: '0.5px',
              }} />
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-5)' }}>
          {[
            { label: 'Initial Weight', value: `${lot.weight_initial_kg.toFixed(1)} kg`, sub: 'at extraction' },
            { label: 'Current Weight', value: `${lot.weight_current_kg.toFixed(1)} kg`, sub: site?.name ?? '' },
            { label: 'Processing Loss', value: `${loss.toFixed(1)} kg`, sub: `${lossPct.toFixed(1)}% expected`, warn: lossPct > 15 },
          ].map(item => (
            <div key={item.label}>
              <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>
                {item.label}
              </div>
              <div className="mono" style={{
                fontSize: 'var(--text-xl)',
                fontWeight: 700,
                color: 'item' in item && (item as any).warn ? 'var(--state-alert)' : 'var(--ink-primary)',
                marginTop: 2,
              }} data-type="weight">
                {item.value}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--ink-muted)', marginTop: 2 }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Custody progress bar */}
      <div style={{ marginTop: 'var(--space-5)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-2)',
          fontSize: '10px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--ink-muted)',
        }}>
          <span>PIT EXTRACTION</span>
          <span>WASHING</span>
          <span>TRANSIT DEPOT</span>
          <span>INSPECTION</span>
          <span>EXPORT</span>
        </div>
        <div style={{ height: 4, background: 'var(--bg-edge)', borderRadius: 2, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${(lot.events.length / 5) * 100}%`,
            background: lot.status === 'verified'
              ? 'var(--state-verified)'
              : lot.status === 'flagged'
                ? 'var(--state-error)'
                : 'var(--accent-primary)',
            borderRadius: 2,
            transition: 'width 1.2s var(--ease-stratum)',
          }} />
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 25;

/* ── Timeline pagination controls ──────────────────────────── */
function TimelinePagination({ page, totalPages, totalEvents, onPage }: {
  page: number; totalPages: number; totalEvents: number; onPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const start = page * PAGE_SIZE + 1;
  const end = Math.min((page + 1) * PAGE_SIZE, totalEvents);
  const windowStart = Math.max(0, Math.min(page - 2, totalPages - 5));
  const pageNums = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => windowStart + i);

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
      padding: 'var(--space-4) 0', borderTop: 'var(--border-subtle)',
      marginTop: 'var(--space-4)', fontFamily: 'var(--font-mono)', fontSize: '12px',
    }}>
      <button onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page"
        style={{
          background: 'var(--bg-surface)', border: 'var(--border-default)',
          borderRadius: 'var(--radius-sm)', padding: '4px 12px',
          color: page === 0 ? 'var(--ink-disabled)' : 'var(--ink-secondary)',
          cursor: page === 0 ? 'default' : 'pointer', fontSize: '12px',
        }}
      >← Prev</button>

      <span style={{ flex: 1, textAlign: 'center', color: 'var(--ink-muted)' }}>
        Events {start}–{end} of {totalEvents}
        &ensp;·&ensp;
        <span style={{ color: 'var(--ink-disabled)' }}>Page {page + 1} / {totalPages}</span>
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        {pageNums.map(p => (
          <button key={p} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined}
            style={{
              width: 28, height: 28, borderRadius: 'var(--radius-sm)',
              border: p === page ? '1px solid var(--accent-primary)' : 'var(--border-subtle)',
              background: p === page ? 'oklch(0.62 0.13 62 / 0.12)' : 'var(--bg-surface)',
              color: p === page ? 'var(--accent-primary)' : 'var(--ink-muted)',
              cursor: 'pointer', fontSize: '11px', fontWeight: p === page ? 700 : 400,
            }}
          >{p + 1}</button>
        ))}
      </div>

      <button onClick={() => onPage(page + 1)} disabled={page >= totalPages - 1} aria-label="Next page"
        style={{
          background: 'var(--bg-surface)', border: 'var(--border-default)',
          borderRadius: 'var(--radius-sm)', padding: '4px 12px',
          color: page >= totalPages - 1 ? 'var(--ink-disabled)' : 'var(--ink-secondary)',
          cursor: page >= totalPages - 1 ? 'default' : 'pointer', fontSize: '12px',
        }}
      >Next →</button>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function ChainOfCustody() {
  const [selectedLotId, setSelectedLotId] = useState(LOTS[0].id);
  const [eventPage, setEventPage] = useState(0);
  const lot = LOTS.find(l => l.id === selectedLotId) ?? LOTS[0];

  useEffect(() => { setEventPage(0); }, [selectedLotId]);

  return (
    <Shell portal="mining">
      {/* Header */}
      <div style={{
        padding: 'var(--space-4) var(--space-8)',
        borderBottom: 'var(--border-subtle)',
        background: 'var(--bg-surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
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
            Chain of Custody
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: 3 }}>
            Full traceability — pit to export · tamper-evident record
          </div>
        </div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--ink-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
        }}>
          <span>OECD Form 3</span>
          <span style={{ color: 'var(--bg-edge)' }}>|</span>
          <span style={{ color: 'var(--state-verified)' }}>✓ Compliant</span>
        </div>
      </div>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '280px 1fr', overflow: 'hidden' }}>
        {/* Lot list */}
        <div style={{
          borderRight: 'var(--border-subtle)',
          padding: 'var(--space-5)',
          overflowY: 'auto',
          background: 'var(--bg-base)',
        }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.12em',
            color: 'var(--ink-muted)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-4)',
          }}>
            Active Lots
          </div>
          {LOTS.map(l => (
            <LotSummaryCard
              key={l.id}
              lot={l}
              active={l.id === selectedLotId}
              onClick={() => setSelectedLotId(l.id)}
            />
          ))}

          {/* Empty lot slot */}
          <div style={{
            border: 'var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            textAlign: 'center',
            color: 'var(--ink-disabled)',
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-mono)',
            borderStyle: 'dashed',
          }}>
            <div style={{ fontSize: '20px', marginBottom: 'var(--space-2)', opacity: 0.3 }}>+</div>
            Scan QR to add lot
          </div>
        </div>

        {/* Timeline */}
        <div style={{ overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          {lot.events.length > 0 ? (
            <>
              <LotDetailHeader lot={lot} />
              <div style={{ flex: 1, padding: 'var(--space-8)', overflow: 'auto' }}>
                {(() => {
                  const totalPages = Math.ceil(lot.events.length / PAGE_SIZE);
                  const safePage = Math.min(eventPage, totalPages - 1);
                  const pageEvents = lot.events.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
                  return (
                    <>
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        marginBottom: 'var(--space-6)',
                      }}>
                        <div style={{
                          fontFamily: 'var(--font-mono)', fontSize: '9px',
                          letterSpacing: '0.12em', color: 'var(--ink-muted)', textTransform: 'uppercase',
                        }}>
                          Custody Timeline · {lot.events.length} {lot.events.length === 1 ? 'event' : 'events'}
                        </div>
                        {totalPages > 1 && (
                          <div style={{
                            fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ink-disabled)',
                          }}>
                            Showing {safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, lot.events.length)}
                          </div>
                        )}
                      </div>
                      {pageEvents.map((ev, i) => (
                        <EventNode
                          key={ev.id}
                          event={ev}
                          index={safePage * PAGE_SIZE + i}
                          total={lot.events.length}
                          isLast={safePage * PAGE_SIZE + i === lot.events.length - 1}
                        />
                      ))}
                      <TimelinePagination
                        page={safePage}
                        totalPages={totalPages}
                        totalEvents={lot.events.length}
                        onPage={p => setEventPage(p)}
                      />
                    </>
                  );
                })()}
              </div>
            </>
          ) : (
            /* Empty state */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink-muted)',
              gap: 'var(--space-4)',
            }}>
              <div style={{
                width: 48,
                height: 48,
                border: '2px solid var(--bg-edge)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                opacity: 0.4,
              }}>
                ◎
              </div>
              <div style={{ fontSize: 'var(--text-md)', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                No custody events yet
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-disabled)', maxWidth: 280, textAlign: 'center' }}>
                Scan the QR tag at the first checkpoint to begin tracking.
              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
