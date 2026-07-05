import { useRef, useEffect } from 'react';
import type { OreBody, Site } from '../../types';
import { MINERAL_COLORS } from '../../lib/mock-data';

interface Props {
  site: Site;
  oreBodies: OreBody[];
  onClick?: () => void;
}

/* Canvas-based 2.5D mini-preview — orthographic cross-section drawing */
export function SiteMiniViewport({ site: _site, oreBodies, onClick }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const angleRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    function parseOKLCH(oklch: string): string {
      // Convert OKLCH strings to approximate hex for canvas
      const map: Record<string, string> = {
        'oklch(0.38 0.08 268)': '#2a3558',
        'oklch(0.62 0.13 62)':  '#c4873a',
        'oklch(0.52 0.025 228)':'#5e7a8a',
        'oklch(0.82 0.17 88)':  '#e8c84a',
      };
      return map[oklch] ?? '#888';
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Background — deep earth
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#171a24');
      bg.addColorStop(1, '#0d0f18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Strata lines (topographic contours)
      ctx.strokeStyle = 'rgba(100,120,160,0.12)';
      ctx.lineWidth = 0.5;
      for (let y = 8; y < H; y += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        // slight undulation
        for (let x = 0; x <= W; x += 4) {
          const wy = y + Math.sin((x + angleRef.current * 0.3) * 0.08) * 1.5;
          ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      // Terrain surface
      ctx.beginPath();
      ctx.moveTo(0, 20);
      for (let x = 0; x <= W; x += 2) {
        const surf = 18 + Math.sin(x * 0.06 + angleRef.current * 0.01) * 4
                       + Math.sin(x * 0.02) * 6;
        ctx.lineTo(x, surf);
      }
      ctx.lineTo(W, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      const terrainGrad = ctx.createLinearGradient(0, 0, 0, 24);
      terrainGrad.addColorStop(0, 'rgba(80, 90, 70, 0.7)');
      terrainGrad.addColorStop(1, 'rgba(50, 60, 45, 0.4)');
      ctx.fillStyle = terrainGrad;
      ctx.fill();

      // Ore bodies — positioned by depth, colored by mineral
      const maxDepth = Math.max(...oreBodies.map(o => o.depth_m), 50);
      oreBodies.forEach(ore => {
        const x = W / 2 + ore.position.x * (W / 80);
        const y = 20 + (ore.depth_m / maxDepth) * (H - 30);
        const r = Math.sqrt(ore.volume_m3) * 0.18;
        const color = parseOKLCH(MINERAL_COLORS[ore.mineral]);
        const opacity = 0.28 + (ore.confidence / 100) * 0.72;

        // Outer haze (low confidence = more diffuse)
        const hazeFactor = 1 + (1 - ore.confidence / 100) * 1.5;
        const haze = ctx.createRadialGradient(x, y, 0, x, y, r * hazeFactor);
        haze.addColorStop(0, color + Math.round(opacity * 80).toString(16).padStart(2, '0'));
        haze.addColorStop(1, 'transparent');
        ctx.fillStyle = haze;
        ctx.beginPath();
        ctx.ellipse(x, y, r * hazeFactor, r * hazeFactor * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Core body
        const core = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
        core.addColorStop(0, color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
        core.addColorStop(1, color + Math.round(opacity * 60).toString(16).padStart(2, '0'));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Confidence ring (dashed for low confidence)
        ctx.strokeStyle = color + Math.round(opacity * 180).toString(16).padStart(2, '0');
        ctx.lineWidth = ore.confidence >= 80 ? 0.8 : 0.4;
        if (ore.confidence < 70) ctx.setLineDash([2, 3]);
        else ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(x, y, r + 2, (r + 2) * 0.7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Drill-hole column
        ctx.strokeStyle = 'rgba(200,200,220,0.25)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, y - r * 0.7);
        ctx.stroke();

        // Depth tick
        ctx.fillStyle = 'rgba(200,200,220,0.5)';
        ctx.font = `8px JetBrains Mono, monospace`;
        ctx.fillText(`${ore.depth_m}m`, x + r + 2, y + 3);
      });

      // Depth ruler on left
      ctx.strokeStyle = 'rgba(100,120,160,0.35)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(6, 20);
      ctx.lineTo(6, H - 4);
      ctx.stroke();
      for (let i = 0; i <= 4; i++) {
        const ry = 20 + i * ((H - 24) / 4);
        ctx.beginPath();
        ctx.moveTo(4, ry); ctx.lineTo(8, ry);
        ctx.stroke();
        if (i > 0) {
          const depthLabel = Math.round((i / 4) * maxDepth);
          ctx.fillStyle = 'rgba(100,120,160,0.7)';
          ctx.font = '7px JetBrains Mono, monospace';
          ctx.fillText(`${depthLabel}`, 10, ry + 3);
        }
      }

      angleRef.current += 1;
      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [oreBodies]);

  return (
    <canvas
      ref={canvasRef}
      width={160}
      height={120}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? 'Open subsurface explorer' : 'Ore body cross-section preview'}
      style={{
        display: 'block',
        borderRadius: 'var(--radius-md)',
        cursor: onClick ? 'pointer' : 'default',
        border: 'var(--border-mineral)',
      }}
    />
  );
}
