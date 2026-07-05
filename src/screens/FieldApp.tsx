import { useState } from 'react';
import { SyncStatus } from '../components/ui/SyncStatus';
import { MineralTag } from '../components/ui/MineralTag';
import type { MineralType, SyncStatus as SyncStatusType } from '../types';

/* ── Field app uses 360–430px viewport, glove-sized targets ─ */

type FieldView = 'home' | 'scan' | 'sample' | 'incident' | 'confirm';

const PENDING_SYNC = 3;

/* ── Tab bar ─────────────────────────────────────────────── */
function TabBar({ active, setView }: { active: FieldView; setView: (v: FieldView) => void }) {
  const tabs: { id: FieldView; label: string; labelKy: string; icon: string }[] = [
    { id: 'home',     label: 'Dashboard', labelKy: 'Imbago',    icon: '⊟' },
    { id: 'scan',     label: 'Scan QR',   labelKy: 'Skani',     icon: '⊡' },
    { id: 'sample',   label: 'Log Sample',labelKy: 'Icyitegererezo', icon: '⊛' },
    { id: 'incident', label: 'Incident',  labelKy: 'Impanuka',  icon: '⚠' },
  ];

  return (
    <nav
      aria-label="Field app navigation"
      style={{
        display: 'flex',
        borderTop: 'var(--border-default)',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}
    >
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setView(tab.id)}
          aria-current={active === tab.id ? 'page' : undefined}
          style={{
            flex: 1,
            minHeight: 'var(--touch-min)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            background: active === tab.id ? 'oklch(0.62 0.13 62 / 0.12)' : 'transparent',
            border: 'none',
            borderTop: `2px solid ${active === tab.id ? 'var(--accent-primary)' : 'transparent'}`,
            cursor: 'pointer',
            color: active === tab.id ? 'var(--accent-primary)' : 'var(--ink-muted)',
            padding: 'var(--space-2)',
            transition: 'all var(--duration-fast)',
          }}
        >
          <span style={{ fontSize: '18px', lineHeight: 1 }}>{tab.icon}</span>
          <span style={{ fontSize: '10px', fontWeight: active === tab.id ? 700 : 400, letterSpacing: '0.04em' }}>
            {tab.label}
          </span>
        </button>
      ))}
    </nav>
  );
}

/* ── Field header ────────────────────────────────────────── */
function FieldHeader({ syncStatus }: { syncStatus: SyncStatusType }) {
  return (
    <header style={{
      background: 'var(--bg-surface)',
      borderBottom: 'var(--border-default)',
      padding: 'var(--space-3) var(--space-4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
      minHeight: 52,
    }}>
      <div style={{
        fontFamily: "'Barlow Condensed', var(--font-display)",
        fontWeight: 700,
        fontSize: 'var(--text-lg)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--ink-primary)',
      }}>
        MDMIS
      </div>
      <SyncStatus
        status={syncStatus}
        pendingCount={syncStatus === 'offline' ? PENDING_SYNC : undefined}
        lastSync="07:14"
      />
    </header>
  );
}

/* ── Offline banner ──────────────────────────────────────── */
function OfflineBanner({ status, pendingCount }: { status: SyncStatusType; pendingCount: number }) {
  if (status === 'online') return null;
  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        background: status === 'offline' ? 'oklch(0.52 0.025 228 / 0.15)' : 'oklch(0.78 0.18 78 / 0.10)',
        border: `1px solid ${status === 'offline' ? 'var(--state-offline)' : 'var(--state-warning)'}`,
        padding: 'var(--space-3) var(--space-4)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        fontSize: 'var(--text-sm)',
        flexShrink: 0,
      }}
    >
      <span style={{ fontSize: '20px' }}>{status === 'offline' ? '📶' : '⟳'}</span>
      <div>
        <div style={{ fontWeight: 700, color: status === 'offline' ? 'var(--state-offline)' : 'var(--state-warning)' }}>
          {status === 'offline' ? 'You are offline' : 'Syncing…'}
        </div>
        {status === 'offline' && (
          <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
            {pendingCount} record{pendingCount !== 1 ? 's' : ''} queued — will sync when connected
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Large action button (glove-safe) ───────────────────── */
function BigButton({
  icon, label, sublabel, color, onClick, disabled,
}: {
  icon: string; label: string; sublabel?: string;
  color?: string; onClick: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        minHeight: 72,
        background: disabled
          ? 'var(--bg-raised)'
          : color ?? 'var(--bg-surface)',
        border: `2px solid ${disabled ? 'var(--bg-edge)' : color ? 'transparent' : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-xl)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-4)',
        padding: 'var(--space-4) var(--space-5)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        opacity: disabled ? 0.5 : 1,
        transition: 'all var(--duration-fast)',
      }}
    >
      <span style={{ fontSize: '28px', flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{
          fontSize: 'var(--text-md)',
          fontWeight: 700,
          color: disabled ? 'var(--ink-disabled)' : 'var(--ink-primary)',
          lineHeight: 1.2,
        }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontSize: '12px', color: disabled ? 'var(--ink-disabled)' : 'var(--ink-muted)', marginTop: 2 }}>
            {sublabel}
          </div>
        )}
      </div>
      <span style={{ marginLeft: 'auto', color: 'var(--ink-muted)', fontSize: '20px' }}>›</span>
    </button>
  );
}

/* ── HOME view ───────────────────────────────────────────── */
function HomeView({ setView }: { setView: (v: FieldView) => void }) {
  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Site info */}
      <div style={{
        background: 'var(--bg-surface)',
        border: 'var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-5)',
      }}>
        <div style={{ fontSize: '11px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-2)' }}>
          CURRENT SITE
        </div>
        <div style={{
          fontFamily: "'Barlow Condensed', var(--font-display)",
          fontSize: 'var(--text-xl)',
          fontWeight: 700,
          color: 'var(--ink-primary)',
          marginBottom: 'var(--space-3)',
        }}>
          Gatumba Sector B
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <MineralTag mineral="coltan" size="sm" />
          <span className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>GAT-003 · Pit 3</span>
        </div>

        {/* Today's log stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 'var(--space-3)',
          marginTop: 'var(--space-5)',
          paddingTop: 'var(--space-4)',
          borderTop: 'var(--border-subtle)',
        }}>
          {[
            { label: 'Logged', value: '4', unit: 'samples' },
            { label: 'Lots', value: '1', unit: 'active' },
            { label: 'Weight', value: '48.3', unit: 'kg' },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center' }}>
              <div className="mono" style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--ink-primary)', lineHeight: 1 }}>
                {item.value}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--ink-muted)', marginTop: 4 }}>{item.label}</div>
              <div style={{ fontSize: '10px', color: 'var(--ink-disabled)' }}>{item.unit}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ink-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        Quick Actions
      </div>

      <BigButton icon="⊡" label="Scan QR Tag" sublabel="Scan a lot or checkpoint" onClick={() => setView('scan')} />
      <BigButton icon="⊛" label="Log Sample" sublabel="Record new mineral sample" onClick={() => setView('sample')} />
      <BigButton
        icon="⚠"
        label="Safety Incident"
        sublabel="Report immediately"
        color="oklch(0.58 0.22 25 / 0.15)"
        onClick={() => setView('incident')}
      />
    </div>
  );
}

/* ── QR SCAN view ────────────────────────────────────────── */
function ScanView({ setView }: { setView: (v: FieldView) => void }) {
  const [scanned, setScanned] = useState(false);

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--ink-primary)' }}>
        Scan QR Tag
      </div>

      {/* QR viewfinder */}
      <div
        style={{
          width: '100%',
          aspectRatio: '1',
          maxWidth: 320,
          margin: '0 auto',
          background: 'var(--bg-base)',
          border: '2px solid var(--border-default)',
          borderRadius: 'var(--radius-xl)',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Corner brackets */}
        {[
          { top: 12, left: 12, borderTop: '3px solid var(--accent-primary)', borderLeft: '3px solid var(--accent-primary)' },
          { top: 12, right: 12, borderTop: '3px solid var(--accent-primary)', borderRight: '3px solid var(--accent-primary)' },
          { bottom: 12, left: 12, borderBottom: '3px solid var(--accent-primary)', borderLeft: '3px solid var(--accent-primary)' },
          { bottom: 12, right: 12, borderBottom: '3px solid var(--accent-primary)', borderRight: '3px solid var(--accent-primary)' },
        ].map((s, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 28,
            height: 28,
            borderRadius: 3,
            ...s,
          }} />
        ))}

        {/* Scan line */}
        {!scanned && (
          <div style={{
            position: 'absolute',
            left: 20,
            right: 20,
            height: 2,
            background: 'var(--accent-primary)',
            opacity: 0.7,
            animation: 'drill-in 1.5s ease-in-out infinite alternate',
            top: '45%',
          }} />
        )}

        {scanned ? (
          <div style={{
            textAlign: 'center',
            animation: 'drill-in var(--duration-normal) var(--ease-out-quart)',
          }}>
            <div style={{ fontSize: '40px', marginBottom: 'var(--space-3)' }}>✓</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--state-verified)', fontWeight: 700 }}>
              MDMIS-GAT-003-2026-0441
            </div>
            <MineralTag mineral="coltan" />
            <div style={{ marginTop: 'var(--space-3)', fontSize: '12px', color: 'var(--ink-muted)' }}>
              LOT-GAT-2026-0441 · 43.8 kg
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
            <div style={{ fontSize: '24px', marginBottom: 'var(--space-3)' }}>⊡</div>
            <div style={{ fontSize: '13px' }}>Point camera at QR tag</div>
          </div>
        )}
      </div>

      {!scanned ? (
        <button
          onClick={() => setScanned(true)}
          style={{
            minHeight: 'var(--touch-min)',
            background: 'var(--accent-primary)',
            border: 'none',
            borderRadius: 'var(--radius-xl)',
            color: 'var(--bg-base)',
            fontWeight: 700,
            fontSize: 'var(--text-md)',
            cursor: 'pointer',
            width: '100%',
          }}
        >
          Simulate Scan
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <button
            onClick={() => setView('confirm')}
            style={{
              minHeight: 'var(--touch-min)',
              background: 'var(--state-verified)',
              border: 'none',
              borderRadius: 'var(--radius-xl)',
              color: 'var(--bg-base)',
              fontWeight: 700,
              fontSize: 'var(--text-md)',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Confirm Checkpoint
          </button>
          <button
            onClick={() => setScanned(false)}
            style={{
              minHeight: 'var(--touch-min)',
              background: 'var(--bg-surface)',
              border: 'var(--border-default)',
              borderRadius: 'var(--radius-xl)',
              color: 'var(--ink-secondary)',
              fontSize: 'var(--text-md)',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            Scan Again
          </button>
        </div>
      )}
    </div>
  );
}

/* ── LOG SAMPLE view ─────────────────────────────────────── */
function SampleView() {
  const [mineral, setMineral] = useState<MineralType>('coltan');
  const [depth, setDepth] = useState('');
  const [weight, setWeight] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const minerals: MineralType[] = ['coltan', 'cassiterite', 'wolframite', 'gold'];

  if (submitted) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-5)',
        padding: 'var(--space-8)',
        textAlign: 'center',
      }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'var(--state-verified)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px',
          animation: 'drill-in var(--duration-normal) var(--ease-out-quart)',
        }}>
          ✓
        </div>
        <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--ink-primary)' }}>
          Sample Logged
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
          Queued for sync · ID: SMP-{Date.now().toString().slice(-6)}
        </div>
        <button
          onClick={() => { setSubmitted(false); setDepth(''); setWeight(''); }}
          style={{
            minHeight: 'var(--touch-min)',
            background: 'var(--bg-surface)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-xl)',
            color: 'var(--ink-secondary)',
            fontSize: 'var(--text-md)',
            cursor: 'pointer',
            padding: '0 var(--space-8)',
          }}
        >
          Log Another
        </button>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--ink-primary)' }}>
        Log Sample
      </div>

      {/* Mineral selector */}
      <div>
        <div style={{ fontSize: '12px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-3)', letterSpacing: '0.06em' }}>
          MINERAL TYPE
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          {minerals.map(m => (
            <button
              key={m}
              onClick={() => setMineral(m)}
              style={{
                minHeight: 'var(--touch-min)',
                background: mineral === m ? 'oklch(0.62 0.13 62 / 0.12)' : 'var(--bg-surface)',
                border: `2px solid ${mineral === m ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-3)',
              }}
              aria-pressed={mineral === m}
            >
              <MineralTag mineral={m} size="sm" />
            </button>
          ))}
        </div>
      </div>

      {/* Depth input */}
      <div>
        <label style={{ display: 'block', fontSize: '12px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-2)', letterSpacing: '0.06em' }}>
          DEPTH (metres)
        </label>
        <input
          type="number"
          value={depth}
          onChange={e => setDepth(e.target.value)}
          placeholder="0–150 m"
          min={0}
          max={300}
          inputMode="decimal"
          autoComplete="off"
          style={{
            width: '100%',
            height: 'var(--touch-min)',
            background: 'var(--bg-surface)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            padding: '0 var(--space-4)',
            color: 'var(--ink-primary)',
            fontSize: 'var(--text-md)',
            fontFamily: 'var(--font-mono)',
            outline: 'none',
          }}
          aria-label="Sample depth in metres (0 to 300)"
        />
      </div>

      {/* Weight input */}
      <div>
        <label style={{ display: 'block', fontSize: '12px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-2)', letterSpacing: '0.06em' }}>
          SAMPLE WEIGHT (kg)
        </label>
        <input
          type="number"
          value={weight}
          onChange={e => setWeight(e.target.value)}
          placeholder="kg (e.g. 1.25)"
          min={0}
          inputMode="decimal"
          autoComplete="off"
          style={{
            width: '100%',
            height: 'var(--touch-min)',
            background: 'var(--bg-surface)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            padding: '0 var(--space-4)',
            color: 'var(--ink-primary)',
            fontSize: 'var(--text-md)',
            fontFamily: 'var(--font-mono)',
            outline: 'none',
          }}
          aria-label="Sample weight in kilograms"
        />
      </div>

      <button
        onClick={() => setSubmitted(true)}
        disabled={!depth || !weight}
        style={{
          minHeight: 'var(--touch-min)',
          background: depth && weight ? 'var(--accent-primary)' : 'var(--bg-edge)',
          border: 'none',
          borderRadius: 'var(--radius-xl)',
          color: depth && weight ? 'var(--bg-base)' : 'var(--ink-disabled)',
          fontWeight: 700,
          fontSize: 'var(--text-md)',
          cursor: depth && weight ? 'pointer' : 'not-allowed',
          width: '100%',
          marginTop: 'auto',
          transition: 'all var(--duration-fast)',
        }}
        aria-disabled={!depth || !weight}
      >
        Submit Sample
      </button>
    </div>
  );
}

/* ── INCIDENT view ───────────────────────────────────────── */
function IncidentView() {
  const [type, setType] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const types = [
    { id: 'injury', label: 'Worker Injury', icon: '🩺', urgent: true },
    { id: 'collapse', label: 'Ground Collapse', icon: '🪨', urgent: true },
    { id: 'flood', label: 'Water Infiltration', icon: '💧', urgent: true },
    { id: 'equipment', label: 'Equipment Failure', icon: '🔧', urgent: false },
    { id: 'security', label: 'Security Event', icon: '🔒', urgent: true },
    { id: 'environmental', label: 'Environmental', icon: '🌿', urgent: false },
  ];

  if (submitted) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-5)',
        padding: 'var(--space-8)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '48px', animation: 'pulse-sync 1s infinite' }}>🚨</div>
        <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--state-error)' }}>
          Incident Reported
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
          Site supervisor and RMB emergency line have been notified. Report will sync immediately when online.
        </div>
        <div className="mono" style={{
          fontSize: '11px',
          color: 'var(--ink-muted)',
          background: 'var(--bg-surface)',
          padding: 'var(--space-3) var(--space-5)',
          borderRadius: 'var(--radius-md)',
          border: 'var(--border-subtle)',
        }}>
          INC-{Date.now().toString().slice(-6)} · {new Date().toLocaleTimeString()}
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <span style={{ fontSize: '22px' }}>⚠</span>
        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--state-error)' }}>
          Report Incident
        </div>
      </div>

      <div style={{
        background: 'oklch(0.58 0.22 25 / 0.08)',
        border: '1px solid oklch(0.58 0.22 25 / 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-4)',
        fontSize: 'var(--text-sm)',
        color: 'var(--ink-secondary)',
      }}>
        This will alert your site supervisor and log an immutable record. For life-threatening emergencies, call 112 first.
      </div>

      <div
        role="radiogroup"
        aria-label="Incident type"
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}
      >
        {types.map(t => (
          <button
            key={t.id}
            role="radio"
            aria-checked={type === t.id}
            onClick={() => setType(t.id)}
            onKeyDown={e => {
              if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setType(t.id); }
            }}
            style={{
              minHeight: 72,
              background: type === t.id
                ? t.urgent ? 'oklch(0.58 0.22 25 / 0.15)' : 'oklch(0.62 0.13 62 / 0.12)'
                : 'var(--bg-surface)',
              border: `2px solid ${type === t.id
                ? t.urgent ? 'var(--state-error)' : 'var(--accent-primary)'
                : 'var(--border-subtle)'}`,
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-2)',
              cursor: 'pointer',
              transition: 'all var(--duration-fast)',
            }}
          >
            <span style={{ fontSize: '22px' }}>{t.icon}</span>
            <span style={{
              fontSize: '12px',
              fontWeight: 600,
              color: type === t.id && t.urgent ? 'var(--state-error)' : 'var(--ink-secondary)',
              textAlign: 'center',
              lineHeight: 1.2,
            }}>
              {t.label}
            </span>
          </button>
        ))}
      </div>

      <button
        onClick={() => setSubmitted(true)}
        disabled={!type}
        style={{
          minHeight: 'var(--touch-min)',
          background: type ? 'var(--state-error)' : 'var(--bg-edge)',
          border: 'none',
          borderRadius: 'var(--radius-xl)',
          color: type ? '#fff' : 'var(--ink-disabled)',
          fontWeight: 700,
          fontSize: 'var(--text-md)',
          cursor: type ? 'pointer' : 'not-allowed',
          width: '100%',
          marginTop: 'auto',
          transition: 'all var(--duration-fast)',
        }}
        aria-disabled={!type}
      >
        🚨 Report Now
      </button>
    </div>
  );
}

/* ── CONFIRM view ────────────────────────────────────────── */
function ConfirmView({ setView }: { setView: (v: FieldView) => void }) {
  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--ink-primary)' }}>
        Checkpoint Confirmation
      </div>

      {/* Lot summary */}
      <div style={{
        background: 'var(--bg-surface)',
        border: 'var(--border-default)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-5)',
      }}>
        <div className="mono" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: 'var(--space-3)' }} data-type="id">
          LOT-GAT-2026-0441
        </div>
        <MineralTag mineral="coltan" />
        <div style={{ marginTop: 'var(--space-4)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          {[
            ['Weight at scan', '43.8 kg'],
            ['Site', 'GAT-003'],
            ['Status', 'In Transit'],
            ['Last event', '09:47 CAT'],
          ].map(([k, v]) => (
            <div key={k as string}>
              <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>{k}</div>
              <div className="mono" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink-primary)', marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Weight input */}
      <div>
        <label style={{ display: 'block', fontSize: '12px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginBottom: 'var(--space-2)' }}>
          WEIGHT AT THIS CHECKPOINT (kg)
        </label>
        <input
          type="number"
          placeholder="43.8"
          inputMode="decimal"
          autoComplete="off"
          style={{
            width: '100%',
            height: 'var(--touch-min)',
            background: 'var(--bg-surface)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            padding: '0 var(--space-4)',
            color: 'var(--ink-primary)',
            fontSize: 'var(--text-xl)',
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            outline: 'none',
          }}
          aria-label="Current weight in kilograms"
        />
      </div>

      <button
        style={{
          minHeight: 'var(--touch-min)',
          background: 'var(--state-verified)',
          border: 'none',
          borderRadius: 'var(--radius-xl)',
          color: 'var(--bg-base)',
          fontWeight: 700,
          fontSize: 'var(--text-md)',
          cursor: 'pointer',
          width: '100%',
        }}
        onClick={() => setView('home')}
      >
        ✓ Confirm &amp; Sign
      </button>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function FieldApp() {
  const [view, setView] = useState<FieldView>('home');
  const [syncStatus] = useState<SyncStatusType>('offline');

  return (
    /* Field app wrapper — narrow viewport simulation */
    <div style={{
      height: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'oklch(0.08 0.015 258)',
      padding: 'var(--space-4)',
    }}>
      <div
        role="main"
        aria-label="MDMIS Field App"
        style={{
          width: '100%',
          maxWidth: 430,
          height: '100%',
          maxHeight: 844,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg-base)',
          border: 'var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        <FieldHeader syncStatus={syncStatus} />
        <OfflineBanner status={syncStatus} pendingCount={PENDING_SYNC} />

        {view === 'home'     && <HomeView    setView={setView} />}
        {view === 'scan'     && <ScanView    setView={setView} />}
        {view === 'sample'   && <SampleView />}
        {view === 'incident' && <IncidentView />}
        {view === 'confirm'  && <ConfirmView setView={setView} />}

        <TabBar active={view === 'confirm' ? 'scan' : view} setView={setView} />
      </div>
    </div>
  );
}
