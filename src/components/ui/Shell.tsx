import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SyncStatus } from './SyncStatus';
import type { Portal } from '../../types';

interface NavItem {
  path: string;
  label: string;
  labelKy: string;
  icon: React.ReactNode;
}

const MINING_NAV: NavItem[] = [
  { path: '/',           label: 'Command',     labelKy: 'Amabwiriza',  icon: <GridIcon /> },
  { path: '/explorer',   label: 'Subsurface',  labelKy: 'Munsi',       icon: <LayersIcon /> },
  { path: '/map',        label: 'Mineral Map', labelKy: 'Ikarita',     icon: <MapIcon /> },
  { path: '/custody',    label: 'Custody',     labelKy: 'Ubukurikizi', icon: <ChainIcon /> },
  { path: '/compliance', label: 'Compliance',  labelKy: 'Ubukosora',   icon: <ShieldIcon /> },
];

export function Shell({ children, portal: _portal = 'mining' }: { children: React.ReactNode; portal?: Portal }) {
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const nav = MINING_NAV;

  return (
    <div style={{
      display: 'flex',
      height: '100dvh',
      overflow: 'hidden',
      background: 'var(--bg-base)',
    }}>
      {/* Skip to content — screen reader / keyboard shortcut */}
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          top: -40,
          left: 8,
          background: 'var(--accent-primary)',
          color: 'var(--bg-base)',
          padding: '8px 16px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 700,
          fontSize: 'var(--text-sm)',
          zIndex: 1000,
          textDecoration: 'none',
          transition: 'top 0.1s',
        }}
        onFocus={e => (e.currentTarget.style.top = '8px')}
        onBlur={e => (e.currentTarget.style.top = '-40px')}
      >
        Skip to main content
      </a>

      {/* ── Sidebar ── */}
      <nav
        aria-label="Primary navigation"
        style={{
          width: collapsed ? 56 : 200,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg-surface)',
          borderRight: 'var(--border-subtle)',
          transition: `width var(--duration-normal) var(--ease-out-quart)`,
          overflow: 'hidden',
          position: 'relative',
          zIndex: 'var(--z-sticky)',
        }}
      >
        {/* Wordmark */}
        <div style={{
          padding: `var(--space-5) var(--space-4)`,
          borderBottom: 'var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          minHeight: 56,
        }}>
          <Wordmark collapsed={collapsed} />
        </div>

        {/* Nav links */}
        <div style={{ flex: 1, padding: 'var(--space-3) 0', overflowY: 'auto' }}>
          {nav.map(item => {
            const active = loc.pathname === item.path ||
              (item.path !== '/' && loc.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: `var(--space-3) var(--space-4)`,
                  color: active ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  background: active ? 'oklch(0.62 0.13 62 / 0.10)' : 'transparent',
                  borderRight: active ? '2px solid var(--accent-primary)' : '2px solid transparent',
                  textDecoration: 'none',
                  fontSize: 'var(--text-sm)',
                  fontWeight: active ? 600 : 400,
                  letterSpacing: '0.01em',
                  transition: `all var(--duration-fast) var(--ease-out-quart)`,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                <span style={{ flexShrink: 0, opacity: active ? 1 : 0.7, color: active ? 'var(--accent-primary)' : 'inherit' }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span style={{ animation: 'drill-in 150ms ease both' }}>
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Bottom: sync + portal info */}
        {!collapsed && (
          <div style={{
            padding: 'var(--space-3) var(--space-4)',
            borderTop: 'var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
          }}>
            <SyncStatus status="online" lastSync="07:14" />
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--ink-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}>
              Mining Portal
            </span>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            position: 'absolute',
            bottom: collapsed ? 12 : 80,
            right: -1,
            width: 16,
            height: 28,
            background: 'var(--bg-edge)',
            border: 'var(--border-subtle)',
            borderLeft: 'none',
            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--ink-muted)',
            fontSize: '10px',
            zIndex: 1,
            transition: `bottom var(--duration-normal) var(--ease-out-quart)`,
          }}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </nav>

      {/* ── Main content ── */}
      <main
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
        id="main-content"
      >
        {children}
      </main>
    </div>
  );
}

/* ── Logo / Wordmark ── */
function Wordmark({ collapsed }: { collapsed: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
      {/* Core sample icon */}
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x={9} y={1} width={6} height={22} rx={3} stroke="oklch(0.62 0.13 62)" strokeWidth={1.5} />
        <rect x={9} y={1} width={6} height={5}  rx={2} fill="oklch(0.38 0.08 268 / 0.9)" />
        <rect x={9} y={6} width={6} height={4}       fill="oklch(0.62 0.13 62 / 0.8)"  />
        <rect x={9} y={10} width={6} height={3}      fill="oklch(0.52 0.025 228 / 0.7)" />
        <rect x={9} y={13} width={6} height={5}      fill="oklch(0.58 0.19 38 / 0.8)"  />
        <rect x={9} y={18} width={6} height={5} rx={2} fill="oklch(0.82 0.17 88 / 0.6)"  />
        {/* Scan line */}
        <line x1={6} y1={9} x2={18} y2={9} stroke="oklch(0.62 0.13 62 / 0.5)" strokeWidth={1} strokeDasharray="1 2" />
      </svg>
      {!collapsed && (
        <div style={{ overflow: 'hidden' }}>
          <div style={{
            fontFamily: "'Barlow Condensed', var(--font-display)",
            fontWeight: 700,
            fontSize: '15px',
            letterSpacing: '0.12em',
            color: 'var(--ink-primary)',
            textTransform: 'uppercase',
            lineHeight: 1.1,
          }}>
            MDMIS
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '8px',
            color: 'var(--ink-muted)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            Mineral Intelligence
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Inline icon set — survey annotation style, 1.5px stroke ── */
function GridIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
      <rect x={1} y={1} width={5.5} height={5.5} rx={0.5} />
      <rect x={9.5} y={1} width={5.5} height={5.5} rx={0.5} />
      <rect x={1} y={9.5} width={5.5} height={5.5} rx={0.5} />
      <rect x={9.5} y={9.5} width={5.5} height={5.5} rx={0.5} />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 5l7-3 7 3-7 3-7-3z" />
      <path d="M1 9l7 3 7-3" />
      <path d="M1 13l7 3 7-3" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 3l4.5 1.5 5-2L15 4v9l-4.5-1.5-5 2L1 12V3z" />
      <line x1={5.5} y1={4.5} x2={5.5} y2={13.5} />
      <line x1={10.5} y1={2} x2={10.5} y2={12} />
    </svg>
  );
}

function ChainIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
      <circle cx={4} cy={4} r={2} />
      <circle cx={12} cy={4} r={2} />
      <circle cx={4} cy={12} r={2} />
      <circle cx={12} cy={12} r={2} />
      <line x1={6} y1={4} x2={10} y2={4} />
      <line x1={4} y1={6} x2={4} y2={10} />
      <line x1={12} y1={6} x2={12} y2={10} />
      <line x1={6} y1={12} x2={10} y2={12} />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1.5L2 4v5c0 3.5 2.5 5.5 6 6.5 3.5-1 6-3 6-6.5V4L8 1.5z" />
      <path d="M5.5 8l2 2 3-3" />
    </svg>
  );
}
