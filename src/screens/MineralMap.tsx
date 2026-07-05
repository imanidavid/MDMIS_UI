import { useRef, useEffect, useState } from 'react';
import { Shell } from '../components/ui/Shell';
import { MineralTag } from '../components/ui/MineralTag';
import { ConfidenceBadge } from '../components/ui/ConfidenceBadge';
import { SITES, ORE_BODIES, MINERAL_COLORS } from '../lib/mock-data';
import type { MineralType } from '../types';

/* ── Layer toggle control ─────────────────────────────────── */
interface LayerState {
  satellite: boolean;
  classification: boolean;
  confidence: boolean;
  samples: boolean;
  sites: boolean;
}

function LayerPanel({ layers, setLayers }: {
  layers: LayerState;
  setLayers: React.Dispatch<React.SetStateAction<LayerState>>;
}) {
  const LAYER_DEFS: { key: keyof LayerState; label: string; desc: string; color: string }[] = [
    { key: 'satellite', label: 'Terrain Base', desc: 'DEM + satellite imagery', color: '#4a5a3a' },
    { key: 'classification', label: 'Classification Heat', desc: 'AI mineral class probability', color: '#c4873a' },
    { key: 'confidence', label: 'Confidence', desc: 'Per-pixel AI certainty', color: '#3da068' },
    { key: 'samples', label: 'Sample Points', desc: 'Ground-truth drill holes', color: '#5e7a8a' },
    { key: 'sites', label: 'Licensed Sites', desc: 'RMB boundary overlays', color: '#e8c84a' },
  ];

  return (
    <div style={{
      position: 'absolute',
      top: 12,
      left: 12,
      width: 220,
      background: 'oklch(0.14 0.016 258 / 0.95)',
      border: 'var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      backdropFilter: 'blur(8px)',
      zIndex: 10,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: 'var(--space-3) var(--space-4)',
        borderBottom: 'var(--border-subtle)',
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 700,
        color: 'var(--ink-muted)',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}>
        Map Layers
      </div>
      {LAYER_DEFS.map(({ key, label, desc, color }) => (
        <button
          key={key}
          onClick={() => setLayers(l => ({ ...l, [key]: !l[key] }))}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            width: '100%',
            padding: 'var(--space-3) var(--space-4)',
            background: layers[key] ? `${color}18` : 'transparent',
            border: 'none',
            borderBottom: 'var(--border-subtle)',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'background var(--duration-fast)',
          }}
          aria-pressed={layers[key]}
          aria-label={`Toggle ${label} layer`}
        >
          {/* Layer checkbox — geological slide style */}
          <div style={{
            width: 32,
            height: 4,
            borderRadius: 2,
            background: layers[key] ? color : 'var(--bg-edge)',
            transition: 'background var(--duration-normal) var(--ease-stratum)',
            flexShrink: 0,
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute',
              top: -3,
              left: layers[key] ? 20 : 0,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: layers[key] ? color : 'var(--bg-edge)',
              border: `1.5px solid ${layers[key] ? color : 'var(--ink-disabled)'}`,
              transition: 'left var(--duration-normal) var(--ease-stratum)',
            }} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: layers[key] ? 'var(--ink-primary)' : 'var(--ink-muted)', fontWeight: 500 }}>
              {label}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
              {desc}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

/* ── Legend ──────────────────────────────────────────────── */
function MapLegend({ activeMineral }: { activeMineral: MineralType | null }) {
  const minerals: MineralType[] = ['coltan', 'cassiterite', 'wolframite', 'gold'];
  return (
    <div style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      background: 'oklch(0.14 0.016 258 / 0.95)',
      border: 'var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      backdropFilter: 'blur(8px)',
      padding: 'var(--space-4)',
      zIndex: 10,
      minWidth: 180,
    }}>
      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 700,
        color: 'var(--ink-muted)',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        marginBottom: 'var(--space-3)',
      }}>
        Classification Legend
      </div>
      {minerals.map(m => (
        <div key={m} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-2)',
          opacity: activeMineral && activeMineral !== m ? 0.4 : 1,
          transition: 'opacity var(--duration-fast)',
        }}>
          <div style={{
            width: 20,
            height: 8,
            borderRadius: 2,
            background: MINERAL_COLORS[m],
            opacity: 0.8,
            flexShrink: 0,
          }} />
          <MineralTag mineral={m} size="sm" />
        </div>
      ))}
      <div className="strata-divider" style={{ margin: 'var(--space-3) 0' }} />
      <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
        <div>Confidence opacity: 28%–100%</div>
        <div>Dashed ring: &lt;70% certainty</div>
      </div>
    </div>
  );
}

/* ── Canvas map renderer ─────────────────────────────────── */
function MapCanvas({
  layers,
  onSiteClick,
  highlightMineral,
}: {
  layers: LayerState;
  onSiteClick: (id: string) => void;
  highlightMineral: MineralType | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ro = new ResizeObserver(([entry]) => {
      canvas.width = entry.contentRect.width;
      canvas.height = entry.contentRect.height;
      render();
    });
    ro.observe(container);

    function render() {
      if (!canvas) return;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      if (W === 0 || H === 0) return;

      ctx.clearRect(0, 0, W, H);

      // ── Terrain base ──
      if (layers.satellite) {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#2a3520');
        bg.addColorStop(0.4, '#3a4a28');
        bg.addColorStop(0.7, '#4a3a20');
        bg.addColorStop(1, '#3a2a1a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Topographic contour lines
        ctx.strokeStyle = 'rgba(120,140,80,0.18)';
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 20; i++) {
          ctx.beginPath();
          const y0 = (i / 20) * H;
          ctx.moveTo(0, y0);
          for (let x = 0; x <= W; x += 4) {
            const wy = y0 + Math.sin(x * 0.012 + i) * 8 + Math.sin(x * 0.005 + i * 1.3) * 14;
            ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = 'oklch(0.12 0.018 258)';
        ctx.fillRect(0, 0, W, H);
      }

      // ── Classification heat map ──
      if (layers.classification) {
        // Draw blobs per ore body
        ORE_BODIES.forEach(ore => {
          const site = SITES.find(s => s.id === ore.site_id);
          if (!site) return;

          // Map geo coords to canvas (rough Rwanda TM approximation)
          const lonRange = { min: 29.38, max: 30.05 };
          const latRange = { min: -1.95, max: -1.62 };
          const cx = ((site.coordinates.lon - lonRange.min) / (lonRange.max - lonRange.min)) * W;
          const cy = ((site.coordinates.lat - latRange.min) / (latRange.max - latRange.min)) * H;

          const hexColor = ({
            coltan:      '#2a3558',
            cassiterite: '#c4873a',
            wolframite:  '#5e7a8a',
            gold:        '#e8c84a',
          } as Record<string, string>)[ore.mineral] ?? '#888';

          const baseOpacity = 0.28 + (ore.confidence / 100) * 0.55;
          const finalOpacity = (highlightMineral && highlightMineral !== ore.mineral) ? baseOpacity * 0.15 : baseOpacity;
          const radius = Math.sqrt(ore.volume_m3) * (W / 800);

          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.8);
          grad.addColorStop(0, hexColor + Math.round(finalOpacity * 255).toString(16).padStart(2, '0'));
          grad.addColorStop(0.5, hexColor + Math.round(finalOpacity * 100).toString(16).padStart(2, '0'));
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius * 1.8, radius * 1.4, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // ── Confidence overlay ──
      if (layers.confidence) {
        ORE_BODIES.forEach(ore => {
          const site = SITES.find(s => s.id === ore.site_id);
          if (!site) return;
          const lonRange = { min: 29.38, max: 30.05 };
          const latRange = { min: -1.95, max: -1.62 };
          const cx = ((site.coordinates.lon - lonRange.min) / (lonRange.max - lonRange.min)) * W;
          const cy = ((site.coordinates.lat - latRange.min) / (latRange.max - latRange.min)) * H;

          // Confidence hatching — low confidence gets cross-hatch
          if (ore.confidence < 70) {
            const r = Math.sqrt(ore.volume_m3) * (W / 900);
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2);
            ctx.clip();
            ctx.strokeStyle = `rgba(200,200,200,${0.08 + (ore.confidence / 100) * 0.06})`;
            ctx.lineWidth = 0.4;
            for (let d = -r * 2; d < r * 2; d += 5) {
              ctx.beginPath();
              ctx.moveTo(cx - r + d, cy - r);
              ctx.lineTo(cx + r + d, cy + r);
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      }

      // ── Licensed site boundaries ──
      if (layers.sites) {
        const lonRange = { min: 29.38, max: 30.05 };
        const latRange = { min: -1.95, max: -1.62 };

        SITES.forEach(site => {
          const cx = ((site.coordinates.lon - lonRange.min) / (lonRange.max - lonRange.min)) * W;
          const cy = ((site.coordinates.lat - latRange.min) / (latRange.max - latRange.min)) * H;
          const r = Math.sqrt(site.area_ha) * (W / 120);

          const statusColors: Record<string, string> = {
            active:    '#3da068',
            suspended: '#c03830',
            pending:   '#e8c84a',
            exhausted: '#5e6a7a',
          };
          const col = statusColors[site.status] ?? '#888';

          ctx.strokeStyle = col + 'cc';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Site label
          ctx.fillStyle = col;
          ctx.font = `bold ${Math.max(9, W / 140)}px "JetBrains Mono", monospace`;
          ctx.fillText(site.id, cx + r + 3, cy + 3);
        });
      }

      // ── Sample points ──
      if (layers.samples) {
        ORE_BODIES.forEach((ore, i) => {
          const site = SITES.find(s => s.id === ore.site_id);
          if (!site) return;
          const lonRange = { min: 29.38, max: 30.05 };
          const latRange = { min: -1.95, max: -1.62 };
          const cx = ((site.coordinates.lon - lonRange.min) / (lonRange.max - lonRange.min)) * W
            + (Math.sin(i * 2.3) * 12);
          const cy = ((site.coordinates.lat - latRange.min) / (latRange.max - latRange.min)) * H
            + (Math.cos(i * 1.7) * 10);

          // Crosshair sample marker
          const s = 4;
          ctx.strokeStyle = 'rgba(200,220,255,0.8)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s, cy);
          ctx.moveTo(cx, cy - s); ctx.lineTo(cx, cy + s);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(200,220,255,0.5)';
          ctx.stroke();
        });
      }
    }

    render();
    return () => ro.disconnect();
  }, [layers, highlightMineral]);

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const W = canvas.width;
    const H = canvas.height;

    const lonRange = { min: 29.38, max: 30.05 };
    const latRange = { min: -1.95, max: -1.62 };

    for (const site of SITES) {
      const cx = ((site.coordinates.lon - lonRange.min) / (lonRange.max - lonRange.min)) * W;
      const cy = ((site.coordinates.lat - latRange.min) / (latRange.max - latRange.min)) * H;
      const r = Math.sqrt(site.area_ha) * (W / 120);
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist < r * 1.2) {
        onSiteClick(site.id);
        break;
      }
    }
  }

  return (
    <div ref={containerRef} style={{ flex: 1, position: 'relative' }}>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'crosshair' }}
        aria-label="Mineral classification map — Rwanda mining zones"
        role="img"
      />
    </div>
  );
}

/* ── Site detail popup ───────────────────────────────────── */
function SiteDetail({ siteId, onClose }: { siteId: string; onClose: () => void }) {
  const site = SITES.find(s => s.id === siteId);
  const bodies = ORE_BODIES.filter(o => o.site_id === siteId);
  if (!site) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 12,
      right: 12,
      width: 280,
      background: 'oklch(0.14 0.016 258 / 0.97)',
      border: 'var(--border-default)',
      borderRadius: 'var(--radius-lg)',
      backdropFilter: 'blur(10px)',
      zIndex: 20,
      overflow: 'hidden',
      animation: 'drill-in var(--duration-normal) var(--ease-out-quart) both',
    }}>
      <div style={{
        padding: 'var(--space-4) var(--space-5)',
        borderBottom: 'var(--border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}>
        <div>
          <div style={{
            fontFamily: "'Barlow Condensed', var(--font-display)",
            fontSize: 'var(--text-lg)',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            lineHeight: 1.2,
          }}>
            {site.name}
          </div>
          <div className="mono" style={{ fontSize: '10px', color: 'var(--ink-muted)', marginTop: 2 }}>
            {site.license_no}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--ink-muted)',
            cursor: 'pointer',
            fontSize: '14px',
            lineHeight: 1,
            padding: 4,
          }}
          aria-label="Close site detail"
        >
          ✕
        </button>
      </div>

      <div style={{ padding: 'var(--space-4) var(--space-5)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
          {site.minerals.map(m => <MineralTag key={m} mineral={m} size="sm" />)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          {[
            ['District', site.district.replace(' District','')],
            ['Area', `${site.area_ha} ha`],
            ['UTM', site.coordinates.utm.split(' ').slice(1).join(' ')],
            ['Status', site.status],
          ].map(([k, v]) => (
            <div key={k as string}>
              <div style={{ fontSize: '9px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{k}</div>
              <div className="mono" style={{ fontSize: '12px', color: 'var(--ink-primary)', fontWeight: 600, marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>

        {bodies.length > 0 && (
          <>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.1em',
              color: 'var(--ink-muted)',
              textTransform: 'uppercase',
              marginBottom: 'var(--space-3)',
            }}>
              Detected Ore Bodies
            </div>
            {bodies.map(ore => (
              <div key={ore.id} style={{
                background: 'var(--bg-base)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3)',
                marginBottom: 'var(--space-2)',
                border: 'var(--border-subtle)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <MineralTag mineral={ore.mineral} size="sm" />
                  <span className="mono" style={{ fontSize: '11px', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {ore.grade} {ore.grade_unit}
                  </span>
                </div>
                <div style={{ marginBottom: 4 }}>
                  <ConfidenceBadge value={ore.confidence} size="sm" />
                </div>
                <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                  {ore.depth_m} m depth · {ore.volume_m3} m³
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function MineralMap() {
  const [layers, setLayers] = useState<LayerState>({
    satellite: true,
    classification: true,
    confidence: true,
    samples: true,
    sites: true,
  });
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [highlightMineral, setHighlightMineral] = useState<MineralType | null>(null);

  return (
    <Shell portal="mining">
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-4) var(--space-8)',
        borderBottom: 'var(--border-subtle)',
        background: 'var(--bg-surface)',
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
            Mineral Map
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: 3 }}>
            Rwanda TM · 2D multi-layer classification view
          </div>
        </div>

        {/* Mineral filter pills */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
            Filter:
          </span>
          {(['coltan','cassiterite','wolframite','gold'] as MineralType[]).map(m => (
            <button
              key={m}
              onClick={() => setHighlightMineral(h => h === m ? null : m)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px 0',
                opacity: highlightMineral && highlightMineral !== m ? 0.35 : 1,
                transition: 'opacity var(--duration-fast)',
              }}
              aria-pressed={highlightMineral === m}
              aria-label={`Filter by ${m}`}
            >
              <MineralTag mineral={m} size="sm" />
            </button>
          ))}
        </div>
      </div>

      {/* Map area */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', overflow: 'hidden' }}>
        <MapCanvas
          layers={layers}
          onSiteClick={id => setSelectedSite(s => s === id ? null : id)}
          highlightMineral={highlightMineral}
        />

        <LayerPanel layers={layers} setLayers={setLayers} />
        <MapLegend activeMineral={highlightMineral} />

        {selectedSite && (
          <SiteDetail siteId={selectedSite} onClose={() => setSelectedSite(null)} />
        )}

        {/* UTM reference */}
        <div style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'rgba(140,160,200,0.6)',
          background: 'oklch(0.12 0.016 258 / 0.7)',
          padding: '4px 8px',
          borderRadius: 'var(--radius-sm)',
          backdropFilter: 'blur(4px)',
        }}>
          Rwanda TM · UTM Zone 35S · WGS84
        </div>
      </div>
    </Shell>
  );
}
