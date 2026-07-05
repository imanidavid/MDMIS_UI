import { useState } from 'react';
import { MineralTag } from '../components/ui/MineralTag';
import { LOTS, SITES } from '../lib/mock-data';

/* ── Regulator portal uses light theme on report views ── */
const REPORT_ITEMS = [
  {
    id: 'OECD-2026-Q2-GAT',
    type: 'OECD Due Diligence',
    site: 'GAT-003',
    period: 'Q2 2026',
    status: 'ready',
    lots: 12,
    signed: true,
  },
  {
    id: 'RMB-2026-07-RUT',
    type: 'RMB Monthly Return',
    site: 'RUT-001',
    period: 'June 2026',
    status: 'pending_signature',
    lots: 8,
    signed: false,
  },
  {
    id: 'OECD-2026-Q1-ALL',
    type: 'OECD Due Diligence',
    site: 'All Sites',
    period: 'Q1 2026',
    status: 'submitted',
    lots: 31,
    signed: true,
  },
  {
    id: 'RMB-2026-06-GAT',
    type: 'RMB Monthly Return',
    site: 'GAT-003',
    period: 'May 2026',
    status: 'submitted',
    lots: 10,
    signed: true,
  },
];

const AUDIT_TRAIL = [
  { ts: '2026-07-03T16:22:00Z', actor: 'Mukeshimana Grace', action: 'Exported OECD-2026-Q2-GAT as PDF', hash: 'sha256:a8f2c…' },
  { ts: '2026-07-03T14:11:00Z', actor: 'Mugisha Daniel (RMB)', action: 'Stamped and returned OECD-2026-Q2-GAT', hash: 'sha256:3e1b9…' },
  { ts: '2026-07-02T09:04:00Z', actor: 'System', action: 'Auto-generated OECD-2026-Q2-GAT from lot records', hash: 'sha256:f7d44…' },
  { ts: '2026-07-01T18:30:00Z', actor: 'Habimana Eric', action: 'Submitted RMB-2026-07-RUT for review', hash: 'sha256:c92a1…' },
  { ts: '2026-06-28T11:15:00Z', actor: 'System', action: 'Immutable record sealed for Q2 period boundary', hash: 'sha256:88e3f…' },
];

function statusStyle(s: string): { color: string; bg: string; label: string } {
  switch (s) {
    case 'ready':             return { color: 'var(--state-verified)', bg: 'oklch(0.58 0.16 162 / 0.12)', label: 'Ready to Submit' };
    case 'pending_signature': return { color: 'var(--state-warning)',  bg: 'oklch(0.78 0.18 78 / 0.10)',  label: 'Awaiting Signature' };
    case 'submitted':         return { color: 'var(--state-syncing)', bg: 'oklch(0.65 0.14 228 / 0.10)',  label: 'Submitted' };
    default:                  return { color: 'var(--ink-muted)',       bg: 'transparent',                  label: s };
  }
}

/* ── Report builder sidebar ──────────────────────────────── */
function ReportBuilder({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [reportType, setReportType] = useState('OECD');
  const [sites, setSites] = useState<string[]>(['GAT-003']);
  const [period, setPeriod] = useState('Q2 2026');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report builder"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-overlay)',
        zIndex: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{
        background: 'var(--bg-surface)',
        border: 'var(--border-default)',
        borderRadius: 'var(--radius-xl)',
        width: 560,
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: 'var(--shadow-xl)',
        animation: 'drill-in var(--duration-normal) var(--ease-out-quart)',
      }}>
        {/* Header */}
        <div style={{
          padding: 'var(--space-6) var(--space-8)',
          borderBottom: 'var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <div style={{
              fontFamily: "'Barlow Condensed', var(--font-display)",
              fontSize: 'var(--text-xl)',
              fontWeight: 700,
              color: 'var(--ink-primary)',
            }}>
              Build Compliance Report
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: 3 }}>
              Step {step} of 3 — {['', 'Report type', 'Site & period', 'Review & generate'][step]}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none',
              color: 'var(--ink-muted)', cursor: 'pointer', fontSize: '18px',
            }}
            aria-label="Close report builder"
          >
            ✕
          </button>
        </div>

        {/* Step progress */}
        <div style={{
          display: 'flex',
          height: 3,
          background: 'var(--bg-edge)',
        }}>
          <div style={{
            width: `${(step / 3) * 100}%`,
            background: 'var(--accent-primary)',
            transition: 'width var(--duration-slow) var(--ease-stratum)',
          }} />
        </div>

        <div style={{ padding: 'var(--space-8)' }}>
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ fontSize: 'var(--text-base)', color: 'var(--ink-secondary)', marginBottom: 'var(--space-2)' }}>
                Select report framework:
              </div>
              {['OECD', 'RMB'].map(t => (
                <button
                  key={t}
                  onClick={() => setReportType(t)}
                  style={{
                    background: reportType === t ? 'oklch(0.62 0.13 62 / 0.10)' : 'var(--bg-raised)',
                    border: `1px solid ${reportType === t ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-5)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all var(--duration-fast)',
                  }}
                  aria-pressed={reportType === t}
                >
                  <div style={{ fontWeight: 700, color: 'var(--ink-primary)', marginBottom: 4 }}>
                    {t === 'OECD' ? 'OECD Due Diligence (Form 3)' : 'Rwanda Mines Board Monthly Return'}
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                    {t === 'OECD'
                      ? 'OECD Guidance for Responsible Supply Chains — 3TG minerals. International standard.'
                      : 'RMB statutory return for licensed ASM operators. Required monthly.'}
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              <div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginBottom: 'var(--space-3)', fontWeight: 500 }}>
                  Sites to include
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {SITES.map(s => (
                    <label
                      key={s.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        padding: 'var(--space-3)',
                        background: sites.includes(s.id) ? 'oklch(0.62 0.13 62 / 0.06)' : 'transparent',
                        border: 'var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={sites.includes(s.id)}
                        onChange={e => setSites(prev =>
                          e.target.checked ? [...prev, s.id] : prev.filter(id => id !== s.id)
                        )}
                        style={{ accentColor: 'var(--accent-primary)' }}
                      />
                      <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-primary)' }}>{s.id}</span>
                      <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{s.name}</span>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
                        {s.minerals.map(m => <MineralTag key={m} mineral={m} size="sm" />)}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginBottom: 'var(--space-2)', fontWeight: 500 }}>
                  Reporting period
                </div>
                <select
                  value={period}
                  onChange={e => setPeriod(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-raised)',
                    border: 'var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-3) var(--space-4)',
                    color: 'var(--ink-primary)',
                    fontSize: 'var(--text-sm)',
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                  }}
                >
                  {['Q2 2026', 'Q1 2026', 'Q4 2025', 'Q3 2025'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div style={{
                background: 'var(--bg-raised)',
                border: 'var(--border-default)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
                marginBottom: 'var(--space-6)',
              }}>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.1em',
                  color: 'var(--ink-muted)',
                  textTransform: 'uppercase',
                  marginBottom: 'var(--space-3)',
                }}>
                  Report Summary
                </div>
                {[
                  ['Framework', reportType === 'OECD' ? 'OECD Due Diligence (Form 3)' : 'RMB Monthly Return'],
                  ['Period', period],
                  ['Sites', sites.join(', ')],
                  ['Lots included', String(LOTS.filter(l => sites.includes(l.site_id)).length)],
                ].map(([k, v]) => (
                  <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>{k}</span>
                    <span className="mono" style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'oklch(0.58 0.16 162 / 0.08)', border: '1px solid oklch(0.58 0.16 162 / 0.25)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ color: 'var(--state-verified)', fontSize: '16px' }}>✓</span>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                  All {LOTS.filter(l => sites.includes(l.site_id)).length} lots in scope have verified custody chains. Report is compliant.
                </span>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-8)' }}>
            <button
              onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}
              style={{
                background: 'var(--bg-raised)',
                border: 'var(--border-default)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-6)',
                color: 'var(--ink-secondary)',
                cursor: 'pointer',
                fontSize: 'var(--text-sm)',
              }}
            >
              {step > 1 ? '← Back' : 'Cancel'}
            </button>
            <button
              onClick={() => step < 3 ? setStep(s => s + 1) : onClose()}
              style={{
                background: step === 3 ? 'var(--state-verified)' : 'var(--accent-primary)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-6)',
                color: step === 3 ? 'var(--bg-base)' : 'var(--bg-base)',
                cursor: 'pointer',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
              }}
            >
              {step < 3 ? 'Continue →' : '⬇ Generate Report'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function ComplianceCenter() {
  const [showBuilder, setShowBuilder] = useState(false);
  const [activeTab, setActiveTab] = useState<'reports' | 'audit'>('reports');

  return (
    /* Regulator portal — formal, trust-signaling, light theme available */
    <div
      data-portal="regulator"
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-base)',
        color: 'var(--ink-primary)',
      }}
    >
      {/* Regulator header bar — more formal than mining portal */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-4) var(--space-8)',
        background: 'var(--bg-surface)',
        borderBottom: 'var(--border-subtle)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)' }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.14em',
              color: 'var(--ink-muted)',
              textTransform: 'uppercase',
            }}>
              Government / RMB Portal
            </div>
            <div style={{
              fontFamily: "'Barlow Condensed', var(--font-display)",
              fontSize: 'var(--text-2xl)',
              fontWeight: 700,
              letterSpacing: 'var(--tracking-tight)',
              color: 'var(--ink-primary)',
              lineHeight: 1.1,
            }}>
              Compliance Center
            </div>
          </div>
          <div style={{
            background: 'oklch(0.58 0.16 162 / 0.12)',
            border: '1px solid oklch(0.58 0.16 162 / 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '4px 12px',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--state-verified)',
            fontWeight: 600,
          }}>
            ✓ RMB Authorized Access
          </div>
        </div>
        <button
          onClick={() => setShowBuilder(true)}
          style={{
            background: 'var(--accent-primary)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3) var(--space-6)',
            color: 'var(--bg-base)',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
            fontWeight: 700,
            letterSpacing: '0.02em',
          }}
        >
          + New Report
        </button>
      </header>

      {/* Tab bar */}
      <div
        role="tablist"
        aria-label="Compliance views"
        style={{
          display: 'flex',
          borderBottom: 'var(--border-subtle)',
          background: 'var(--bg-surface)',
          flexShrink: 0,
        }}
      >
        {(['reports', 'audit'] as const).map(tab => (
          <button
            key={tab}
            role="tab"
            id={`tab-${tab}`}
            aria-controls={`panel-${tab}`}
            onClick={() => setActiveTab(tab)}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${activeTab === tab ? 'var(--accent-primary)' : 'transparent'}`,
              padding: 'var(--space-3) var(--space-6)',
              color: activeTab === tab ? 'var(--ink-primary)' : 'var(--ink-muted)',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              fontWeight: activeTab === tab ? 600 : 400,
              letterSpacing: '0.01em',
              transition: 'all var(--duration-fast)',
            }}
            aria-selected={activeTab === tab}
          >
            {tab === 'reports' ? 'Report Queue' : 'Audit Trail'}
          </button>
        ))}
      </div>

      <main
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        style={{ flex: 1, overflow: 'auto', padding: 'var(--space-8)' }}
      >
        {activeTab === 'reports' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {REPORT_ITEMS.map((item, i) => {
              const ss = statusStyle(item.status);
              return (
                <div
                  key={item.id}
                  style={{
                    background: 'var(--bg-surface)',
                    border: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-5) var(--space-6)',
                    display: 'grid',
                    gridTemplateColumns: '1fr auto auto',
                    gap: 'var(--space-6)',
                    alignItems: 'center',
                    animation: `strata-emerge var(--duration-slow) var(--ease-stratum) both`,
                    animationDelay: `${i * 60}ms`,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                      <span className="mono" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-primary)' }} data-type="id">
                        {item.id}
                      </span>
                      <span style={{
                        background: ss.bg,
                        color: ss.color,
                        border: `1px solid ${ss.color}44`,
                        borderRadius: 'var(--radius-sm)',
                        padding: '2px 8px',
                        fontSize: '10px',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}>
                        {ss.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginBottom: 4 }}>
                      {item.type}
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-5)', fontSize: '11px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                      <span>Site: {item.site}</span>
                      <span>Period: {item.period}</span>
                      <span>{item.lots} lots</span>
                      {item.signed && (
                        <span style={{ color: 'var(--state-verified)' }}>✓ Signed</span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    {item.status === 'pending_signature' && (
                      <button style={{
                        background: 'var(--state-verified)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-2) var(--space-4)',
                        color: 'var(--bg-base)',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}>
                        Sign
                      </button>
                    )}
                    <button style={{
                      background: 'var(--bg-raised)',
                      border: 'var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--space-2) var(--space-4)',
                      color: 'var(--ink-secondary)',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}>
                      Preview
                    </button>
                    {item.status !== 'pending_signature' && (
                      <button style={{
                        background: 'var(--bg-raised)',
                        border: 'var(--border-default)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-2) var(--space-4)',
                        color: 'var(--ink-secondary)',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}>
                        ⬇ PDF
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'audit' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              marginBottom: 'var(--space-6)',
              padding: 'var(--space-4) var(--space-5)',
              background: 'oklch(0.38 0.08 268 / 0.08)',
              border: '1px solid oklch(0.38 0.08 268 / 0.25)',
              borderRadius: 'var(--radius-md)',
            }}>
              <span style={{ fontSize: '14px' }}>🔒</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                7-year immutable audit trail. All records are hash-chained and tamper-evident. Last seal: 2026-06-28.
              </span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
              <thead>
                <tr style={{ background: 'var(--bg-surface)', borderBottom: 'var(--border-default)' }}>
                  {['Timestamp', 'Actor', 'Action', 'Hash'].map(h => (
                    <th
                      key={h}
                      scope="col"
                      style={{
                        padding: 'var(--space-3) var(--space-4)',
                        textAlign: 'left',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        color: 'var(--ink-muted)',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        fontWeight: 600,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {AUDIT_TRAIL.map((row, i) => (
                  <tr
                    key={row.hash}
                    style={{
                      background: i % 2 === 0 ? 'transparent' : 'oklch(0.14 0.015 258 / 0.4)',
                      borderBottom: 'var(--border-subtle)',
                    }}
                  >
                    <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                      <span className="mono" style={{ fontSize: '11px', color: 'var(--ink-secondary)' }}>
                        {new Date(row.ts).toLocaleString('en-RW', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--ink-secondary)', fontSize: '12px' }}>
                      {row.actor}
                    </td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--ink-primary)', fontSize: '12px' }}>
                      {row.action}
                    </td>
                    <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                      <span className="mono" style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>{row.hash}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {showBuilder && <ReportBuilder onClose={() => setShowBuilder(false)} />}
    </div>
  );
}
