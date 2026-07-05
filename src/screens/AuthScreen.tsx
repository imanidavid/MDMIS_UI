import { useState } from 'react';

type AuthStep = 'login' | 'mfa' | 'portal';

/* ── Stratigraphy core sample — animated background ── */
function CoreSampleBg() {
  const layers = [
    { color: 'oklch(0.22 0.02 258)',  height: '12%' },
    { color: 'oklch(0.25 0.05 268)',  height: '8%'  },  // coltan vein
    { color: 'oklch(0.20 0.018 258)', height: '15%' },
    { color: 'oklch(0.50 0.12 60)',   height: '6%'  },  // cassiterite
    { color: 'oklch(0.18 0.016 258)', height: '18%' },
    { color: 'oklch(0.45 0.02 228)',  height: '10%' },  // wolframite
    { color: 'oklch(0.15 0.014 258)', height: '20%' },
    { color: 'oklch(0.70 0.16 88)',   height: '4%'  },  // gold trace
    { color: 'oklch(0.12 0.012 258)', height: '7%'  },
  ];

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {layers.map((layer, i) => (
        <div
          key={i}
          style={{
            height: layer.height,
            background: layer.color,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {/* Subtle texture grain */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(255,255,255,0.015) 4px)',
          }} />
        </div>
      ))}
      {/* Depth ruler line */}
      <div style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 60,
        width: 1,
        background: 'rgba(140,160,200,0.15)',
      }} />
      {['0 m', '10 m', '20 m', '30 m', '40 m'].map((label, i) => (
        <div
          key={label}
          style={{
            position: 'absolute',
            right: 64,
            top: `${i * 20 + 4}%`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '9px',
            color: 'rgba(140,160,200,0.4)',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

/* ── MFA step — 6-digit code ─────────────────────────────── */
function MfaStep({ onSuccess }: { onSuccess: () => void }) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const filled = code.every(c => c !== '');

  function handleDigit(i: number, val: string) {
    if (!/^\d?$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    if (val && i < 5) {
      const el = document.getElementById(`mfa-${i + 1}`);
      el?.focus();
    }
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      document.getElementById(`mfa-${i - 1}`)?.focus();
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <div style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 700,
          color: 'var(--ink-primary)',
          marginBottom: 'var(--space-2)',
        }}>
          Two-Factor Authentication
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', lineHeight: 'var(--leading-relaxed)' }}>
          Enter the 6-digit code from your authenticator app.
          <br />All MDMIS sessions require MFA.
        </div>
      </div>

      {/* OTP input */}
      <div
        style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'center' }}
        role="group"
        aria-label="One-time password"
      >
        {code.map((digit, i) => (
          <input
            key={i}
            id={`mfa-${i}`}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={digit}
            onChange={e => handleDigit(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            aria-label={`Digit ${i + 1} of 6`}
            style={{
              width: 44,
              height: 52,
              background: 'var(--bg-raised)',
              border: `1px solid ${digit ? 'var(--accent-primary)' : 'var(--border-default)'}`,
              borderRadius: 'var(--radius-md)',
              color: 'var(--ink-primary)',
              fontSize: 'var(--text-xl)',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              textAlign: 'center',
              outline: 'none',
              transition: 'border-color var(--duration-fast)',
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <button
          style={{
            flex: 1,
            height: 44,
            background: 'var(--bg-raised)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--ink-secondary)',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
          }}
        >
          ← Back
        </button>
        <button
          onClick={filled ? onSuccess : undefined}
          disabled={!filled}
          style={{
            flex: 2,
            height: 44,
            background: filled ? 'var(--accent-primary)' : 'var(--bg-edge)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            color: filled ? 'var(--bg-base)' : 'var(--ink-disabled)',
            fontWeight: 700,
            fontSize: 'var(--text-sm)',
            cursor: filled ? 'pointer' : 'not-allowed',
            transition: 'all var(--duration-fast)',
          }}
          aria-disabled={!filled}
        >
          Verify Code
        </button>
      </div>
    </div>
  );
}

/* ── Portal selector ─────────────────────────────────────── */
function PortalSelector() {
  const portals = [
    {
      id: 'mining',
      label: 'Mining Portal',
      sublabel: 'Geologists · Operations · Site management',
      icon: '⊛',
      color: 'var(--accent-primary)',
      href: '/',
    },
    {
      id: 'regulator',
      label: 'Government / RMB',
      sublabel: 'Compliance · Audit · Report review',
      icon: '⊡',
      color: 'var(--state-verified)',
      href: '/compliance',
    },
    {
      id: 'field',
      label: 'Field App',
      sublabel: 'Site workers · Sample logging · QR scanning',
      icon: '⊠',
      color: 'oklch(0.70 0.06 268)',
      href: '/field',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div>
        <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: 'var(--space-2)' }}>
          Select Portal
        </div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
          Your access level determines available portals.
        </div>
      </div>
      {portals.map(p => (
        <a
          key={p.id}
          href={p.href}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            padding: 'var(--space-5)',
            background: 'var(--bg-raised)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            textDecoration: 'none',
            transition: 'all var(--duration-fast)',
            cursor: 'pointer',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = p.color)}
          onMouseLeave={e => (e.currentTarget.style.borderColor = '')}
        >
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-md)',
            background: `${p.color}20`,
            border: `1px solid ${p.color}44`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            color: p.color,
            flexShrink: 0,
          }}>
            {p.icon}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--ink-primary)', marginBottom: 2 }}>{p.label}</div>
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{p.sublabel}</div>
          </div>
          <span style={{ marginLeft: 'auto', color: 'var(--ink-muted)', fontSize: '18px' }}>›</span>
        </a>
      ))}
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function AuthScreen() {
  const [step, setStep] = useState<AuthStep>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('mfa');
    }, 900);
  }

  return (
    <div style={{
      height: '100dvh',
      display: 'grid',
      gridTemplateColumns: '1fr 480px',
      overflow: 'hidden',
    }}>
      {/* ── Left: geological illustration ── */}
      <div style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 'var(--space-12)',
      }}>
        <CoreSampleBg />

        {/* Overlay gradient */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, transparent 60%, oklch(0.10 0.018 258 / 0.85) 100%)',
        }} />

        {/* Brand statement */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            fontFamily: "'Barlow Condensed', var(--font-display)",
            fontWeight: 700,
            fontSize: 'clamp(2.5rem, 4vw, 4rem)',
            letterSpacing: '-0.02em',
            color: 'var(--ink-primary)',
            lineHeight: 1.05,
            marginBottom: 'var(--space-5)',
            textWrap: 'balance',
          }}>
            We see what's underground
            <br />before the first shovel.
          </div>
          <div style={{
            fontSize: 'var(--text-base)',
            color: 'var(--ink-muted)',
            maxWidth: '55ch',
            lineHeight: 'var(--leading-relaxed)',
          }}>
            AI-powered mineral classification, chain-of-custody traceability,
            and OECD compliance for Rwanda's artisanal mining sector.
          </div>

          {/* Mineral legend strip */}
          <div style={{
            display: 'flex',
            gap: 'var(--space-4)',
            marginTop: 'var(--space-8)',
            flexWrap: 'wrap',
          }}>
            {[
              { label: 'Coltan (Ta)', color: 'oklch(0.38 0.08 268)' },
              { label: 'Cassiterite (Sn)', color: 'oklch(0.62 0.13 62)' },
              { label: 'Wolframite (W)', color: 'oklch(0.52 0.025 228)' },
              { label: 'Gold (Au)', color: 'oklch(0.82 0.17 88)' },
            ].map(m => (
              <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 8, height: 8,
                  borderRadius: '50%',
                  background: m.color,
                }} />
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--ink-muted)',
                }}>
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right: auth form ── */}
      <div style={{
        background: 'var(--bg-surface)',
        borderLeft: 'var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 'var(--space-12) var(--space-10)',
        overflowY: 'auto',
      }}>
        {/* Wordmark */}
        <div style={{ marginBottom: 'var(--space-10)' }}>
          <div style={{
            fontFamily: "'Barlow Condensed', var(--font-display)",
            fontWeight: 700,
            fontSize: 'var(--text-2xl)',
            letterSpacing: '0.10em',
            textTransform: 'uppercase',
            color: 'var(--ink-primary)',
            lineHeight: 1,
          }}>
            MDMIS
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--ink-muted)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginTop: 4,
          }}>
            Mineral Detection &amp; Mining Intelligence System
          </div>
        </div>

        {step === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: 'var(--space-2)' }}>
                Sign in
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                Authorized personnel only · RMB-regulated access
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@mining-company.rw"
                required
                autoComplete="email"
                style={{
                  width: '100%',
                  height: 44,
                  background: 'var(--bg-raised)',
                  border: 'var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0 var(--space-4)',
                  color: 'var(--ink-primary)',
                  fontSize: 'var(--text-base)',
                  outline: 'none',
                  transition: 'border-color var(--duration-fast)',
                  boxSizing: 'border-box',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--accent-focus)')}
                onBlur={e => (e.target.style.borderColor = '')}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  height: 44,
                  background: 'var(--bg-raised)',
                  border: 'var(--border-default)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0 var(--space-4)',
                  color: 'var(--ink-primary)',
                  fontSize: 'var(--text-base)',
                  outline: 'none',
                  transition: 'border-color var(--duration-fast)',
                  boxSizing: 'border-box',
                  letterSpacing: '0.2em',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--accent-focus)')}
                onBlur={e => (e.target.style.borderColor = '')}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password}
              style={{
                height: 44,
                background: loading || !email || !password ? 'var(--bg-edge)' : 'var(--accent-primary)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: loading || !email || !password ? 'var(--ink-disabled)' : 'var(--bg-base)',
                fontWeight: 700,
                fontSize: 'var(--text-base)',
                cursor: loading || !email || !password ? 'not-allowed' : 'pointer',
                transition: 'all var(--duration-fast)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-3)',
              }}
              aria-busy={loading}
            >
              {loading && (
                <div style={{
                  width: 14, height: 14,
                  border: '2px solid transparent',
                  borderTopColor: 'var(--bg-base)',
                  borderRadius: '50%',
                  animation: 'spin 0.7s linear infinite',
                }} />
              )}
              {loading ? 'Verifying…' : 'Continue →'}
            </button>

            <div style={{
              paddingTop: 'var(--space-4)',
              borderTop: 'var(--border-subtle)',
              fontSize: '11px',
              color: 'var(--ink-disabled)',
              fontFamily: 'var(--font-mono)',
              textAlign: 'center',
              lineHeight: 1.6,
            }}>
              All sessions are logged and auditable.<br />
              Unauthorized access is a criminal offence under Rwandan law.
            </div>
          </form>
        )}

        {step === 'mfa' && (
          <MfaStep onSuccess={() => setStep('portal')} />
        )}

        {step === 'portal' && (
          <PortalSelector />
        )}
      </div>
    </div>
  );
}
