import { Suspense, useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Text,
  Line,
  GizmoHelper,
  GizmoViewport,
  Html,
} from '@react-three/drei';
import * as THREE from 'three';
import { Shell } from '../components/ui/Shell';
import { ConfidenceBadge } from '../components/ui/ConfidenceBadge';
import { MineralTag } from '../components/ui/MineralTag';
import { ORE_BODIES, SITES } from '../lib/mock-data';
import type { OreBody, MineralType } from '../types';

/* ── Color table (THREE.Color) ── */
const MINERAL_THREE_COLORS: Record<MineralType, string> = {
  coltan:      '#2a3558',
  cassiterite: '#c4873a',
  wolframite:  '#5e7a8a',
  gold:        '#e8c84a',
};

/* ── Terrain mesh ─────────────────────────────────────────── */
function TerrainMesh({ opacity }: { opacity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80, 64, 64);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getY(i);
      const elevation =
        Math.sin(x * 0.08) * 4 +
        Math.sin(z * 0.06) * 3 +
        Math.sin((x + z) * 0.04) * 2 +
        (Math.random() - 0.5) * 0.5;
      pos.setZ(i, elevation);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh ref={meshRef} geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <meshStandardMaterial
        color="#3d4a30"
        roughness={0.92}
        metalness={0.02}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        wireframe={opacity < 0.3}
      />
    </mesh>
  );
}

/* ── Ore body volumetric blob ─────────────────────────────── */
function OreBlobMesh({ ore, selected, onClick }: {
  ore: OreBody; selected: boolean; onClick: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const color = MINERAL_THREE_COLORS[ore.mineral];
  const opacity = 0.28 + (ore.confidence / 100) * 0.62;
  const radius = Math.cbrt(ore.volume_m3) * 0.38;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    // Gentle float
    meshRef.current.position.y = ore.position.y + Math.sin(clock.elapsedTime * 0.5 + ore.depth_m) * 0.3;
    if (selected) {
      meshRef.current.rotation.y += 0.008;
    }
  });

  return (
    <group position={[ore.position.x, ore.position.y, ore.position.z]}>
      {/* Haze shell — low confidence = larger, more diffuse */}
      <mesh scale={[1 + (1 - ore.confidence / 100) * 0.8, 0.7, 1 + (1 - ore.confidence / 100) * 0.8]}>
        <sphereGeometry args={[radius * 1.5, 16, 12]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity * 0.15}
          depthWrite={false}
        />
      </mesh>

      {/* Core body */}
      <mesh
        ref={meshRef}
        onClick={onClick}
        scale={[1, 0.65, 1]}
      >
        <sphereGeometry args={[radius, 24, 18]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.3}
          metalness={0.4}
          emissive={color}
          emissiveIntensity={selected ? 0.35 : 0.12}
        />
      </mesh>

      {/* Selection ring */}
      {selected && (
        <mesh scale={[1.4, 0.2, 1.4]}>
          <torusGeometry args={[radius * 1.1, radius * 0.04, 8, 32]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.7}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {/* Confidence dashes — dashed ring for low confidence */}
      {ore.confidence < 70 && (
        <group>
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * radius * 1.2,
                  0,
                  Math.sin(angle) * radius * 1.2,
                ]}
                scale={[0.15, 0.15, 0.4]}
              >
                <sphereGeometry args={[1, 4, 4]} />
                <meshStandardMaterial color={color} transparent opacity={opacity * 0.5} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Drill-hole column */}
      <Line
        points={[[0, -ore.position.y, 0], [0, 0, 0]]}
        color="rgba(200,220,255,0.3)"
        lineWidth={0.5}
        dashed
        dashSize={0.5}
        gapSize={0.5}
      />

      {/* HTML label — always faces camera */}
      {selected && (
        <Html center distanceFactor={60}>
          <div style={{
            background: 'oklch(0.17 0.015 258 / 0.95)',
            border: `1px solid ${color}66`,
            borderRadius: '4px',
            padding: '6px 10px',
            fontSize: '11px',
            color: '#e8eaf0',
            fontFamily: 'JetBrains Mono, monospace',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            backdropFilter: 'blur(4px)',
          }}>
            <div style={{ fontWeight: 700, marginBottom: 2, color: '#fff' }}>
              {ore.mineral.toUpperCase()} · {ore.grade} {ore.grade_unit}
            </div>
            <div style={{ color: '#9ca3c0' }}>
              Depth: {ore.depth_m} m · Vol: {ore.volume_m3} m³
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <span style={{ opacity: 0.7 }}>Confidence:</span>
              <span style={{ color: ore.confidence >= 80 ? '#3da068' : '#c47c38', fontWeight: 600 }}>
                {ore.confidence}%
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

/* ── Depth ruler ─────────────────────────────────────────── */
function DepthRuler({ maxDepth }: { maxDepth: number }) {
  const ticks = Array.from({ length: 6 }, (_, i) => i * (maxDepth / 5));
  return (
    <group position={[-42, 0, 0]}>
      <Line points={[[0, 0, 0], [0, -maxDepth, 0]]} color="rgba(100,140,200,0.4)" lineWidth={0.5} />
      {ticks.map(depth => (
        <group key={depth} position={[0, -depth, 0]}>
          <Line points={[[-0.5, 0, 0], [0.5, 0, 0]]} color="rgba(100,140,200,0.6)" lineWidth={0.5} />
          <Text
            position={[-2, 0, 0]}
            fontSize={1.2}
            color="rgba(140,160,200,0.8)"
            anchorX="right"
            font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxTR1q.woff2"
          >
            {depth === 0 ? '0 m' : `-${depth} m`}
          </Text>
        </group>
      ))}
    </group>
  );
}

/* ── North arrow ─────────────────────────────────────────── */
function NorthIndicator() {
  return (
    <group position={[38, 0, -38]}>
      <Line points={[[0, 0, 0], [0, 0, -3]]} color="#e8c84a" lineWidth={1.5} />
      <Text position={[0, 0, -4.5]} fontSize={1.5} color="#e8c84a" anchorX="center">
        N
      </Text>
    </group>
  );
}

/* ── Clip plane control ──────────────────────────────────── */
function ClipPlaneVis({ axis, pos }: { axis: 'x'|'y'|'z'; pos: number }) {
  const planeColor = { x: '#e87a38', y: '#3d88e8', z: '#38c880' }[axis];
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80);
    if (axis === 'x') g.rotateY(Math.PI / 2);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    return g;
  }, [axis]);

  return (
    <mesh geometry={geo} position={[
      axis === 'x' ? pos : 0,
      axis === 'y' ? pos : 0,
      axis === 'z' ? pos : 0,
    ]}>
      <meshStandardMaterial color={planeColor} transparent opacity={0.08} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ── Scene ───────────────────────────────────────────────── */
function Scene({
  selectedId, onSelect, terrainOpacity, clipAxis, clipPos, filterMineral,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  terrainOpacity: number;
  clipAxis: 'x' | 'y' | 'z' | null;
  clipPos: number;
  filterMineral: MineralType | null;
}) {
  const { gl } = useThree();
  const maxDepth = 50;

  // Apply clip plane to renderer
  useEffect(() => {
    if (clipAxis) {
      const dir = clipAxis === 'x' ? new THREE.Vector3(-1, 0, 0)
                : clipAxis === 'y' ? new THREE.Vector3(0, -1, 0)
                                   : new THREE.Vector3(0, 0, -1);
      gl.clippingPlanes = [new THREE.Plane(dir, clipPos)];
      gl.localClippingEnabled = true;
    } else {
      gl.clippingPlanes = [];
      gl.localClippingEnabled = false;
    }
    return () => { gl.clippingPlanes = []; };
  }, [gl, clipAxis, clipPos]);

  const visibleBodies = ORE_BODIES.filter(ore =>
    !filterMineral || ore.mineral === filterMineral
  );

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[20, 30, 15]} intensity={0.8} castShadow />
      <pointLight position={[0, -20, 0]} intensity={0.5} color="#3a4a80" />

      <TerrainMesh opacity={terrainOpacity} />

      {visibleBodies.map(ore => (
        <OreBlobMesh
          key={ore.id}
          ore={ore}
          selected={ore.id === selectedId}
          onClick={() => onSelect(ore.id === selectedId ? null : ore.id)}
        />
      ))}

      {clipAxis && <ClipPlaneVis axis={clipAxis} pos={clipPos} />}

      <DepthRuler maxDepth={maxDepth} />
      <NorthIndicator />

      {/* Strata grid lines */}
      {Array.from({ length: 6 }, (_, i) => -(i + 1) * 8).map(y => (
        <Line
          key={y}
          points={[[-40, y, -40], [40, y, -40], [40, y, 40], [-40, y, 40], [-40, y, -40]]}
          color={`rgba(80,100,160,${0.06 + (Math.abs(y) / 48) * 0.04})`}
          lineWidth={0.3}
        />
      ))}

      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={10}
        maxDistance={120}
        maxPolarAngle={Math.PI * 0.75}
      />
      <GizmoHelper alignment="bottom-right" margin={[60, 60]}>
        <GizmoViewport axisColors={['#e87a38', '#38c880', '#3d88e8']} labelColor="white" />
      </GizmoHelper>
    </>
  );
}

/* ── Camera presets ─────────────────────────────────────── */
const CAMERA_PRESETS = [
  { label: 'Plan View',    position: [0, 60, 0] as [number,number,number] },
  { label: 'Section A–Aʹ', position: [60, 20, 0] as [number,number,number] },
  { label: 'Ore Body 3',  position: [15, -10, 30] as [number,number,number] },
  { label: 'Free',        position: [40, 30, 40] as [number,number,number] },
];

/* ── Control Panel ───────────────────────────────────────── */
function ControlPanel({
  terrainOpacity, setTerrainOpacity,
  clipAxis, setClipAxis,
  clipPos, setClipPos,
  filterMineral, setFilterMineral,
  selectedOre,
}: {
  terrainOpacity: number; setTerrainOpacity: (v: number) => void;
  clipAxis: 'x'|'y'|'z'|null; setClipAxis: (v: 'x'|'y'|'z'|null) => void;
  clipPos: number; setClipPos: (v: number) => void;
  filterMineral: MineralType|null; setFilterMineral: (v: MineralType|null) => void;
  selectedOre: OreBody | null;
}) {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 0,
      width: 264,
      height: '100%',
      background: 'oklch(0.14 0.016 258 / 0.96)',
      borderLeft: 'var(--border-subtle)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      overflow: 'auto',
    }}>
      {/* Ore detail panel */}
      {selectedOre ? (
        <div style={{ padding: 'var(--space-5)', borderBottom: 'var(--border-subtle)' }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.12em',
            color: 'var(--ink-muted)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-3)',
          }}>
            Selected Body
          </div>
          <div style={{
            fontFamily: "'Barlow Condensed', var(--font-display)",
            fontSize: 'var(--text-xl)',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-2)',
          }}>
            {selectedOre.id}
          </div>
          <MineralTag mineral={selectedOre.mineral} />
          <div style={{ marginTop: 'var(--space-3)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            {[
              ['Grade',  `${selectedOre.grade} ${selectedOre.grade_unit}`],
              ['Depth',  `${selectedOre.depth_m} m`],
              ['Volume', `${selectedOre.volume_m3} m³`],
              ['Site',   selectedOre.site_id],
            ].map(([k, v]) => (
              <div key={k as string}>
                <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>{k}</div>
                <div className="mono" style={{ fontSize: '13px', color: 'var(--ink-primary)', fontWeight: 600, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'var(--space-4)' }}>
            <div style={{ fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', marginBottom: 4 }}>
              AI CONFIDENCE
            </div>
            <ConfidenceBadge value={selectedOre.confidence} showLabel size="lg" />
          </div>
        </div>
      ) : (
        <div style={{
          padding: 'var(--space-5)',
          borderBottom: 'var(--border-subtle)',
          color: 'var(--ink-muted)',
          fontSize: 'var(--text-sm)',
        }}>
          Click an ore body to inspect it
        </div>
      )}

      {/* Camera presets */}
      <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: 'var(--border-subtle)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
          Camera Views
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
          {CAMERA_PRESETS.map(p => (
            <button
              key={p.label}
              style={{
                background: 'var(--bg-raised)',
                border: 'var(--border-default)',
                borderRadius: 'var(--radius-sm)',
                padding: '5px 8px',
                fontSize: '11px',
                color: 'var(--ink-secondary)',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'var(--font-mono)',
                transition: 'all var(--duration-fast)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Terrain peel */}
      <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: 'var(--border-subtle)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
          Terrain Opacity
        </div>
        <input
          type="range" min={0} max={100} value={terrainOpacity * 100}
          onChange={e => setTerrainOpacity(Number(e.target.value) / 100)}
          style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
          aria-label="Terrain opacity"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
          <span>Transparent</span>
          <span>Opaque</span>
        </div>
      </div>

      {/* Clip plane */}
      <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: 'var(--border-subtle)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
          Section Slice
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          {(['x','y','z'] as const).map(ax => (
            <button
              key={ax}
              onClick={() => setClipAxis(clipAxis === ax ? null : ax)}
              style={{
                flex: 1,
                padding: '4px',
                background: clipAxis === ax
                  ? ({ x:'oklch(0.58 0.19 38)', y:'oklch(0.38 0.14 228)', z:'oklch(0.55 0.16 162)' }[ax])
                  : 'var(--bg-raised)',
                border: 'var(--border-default)',
                borderRadius: 'var(--radius-sm)',
                color: clipAxis === ax ? '#fff' : 'var(--ink-secondary)',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
              }}
            >
              {ax.toUpperCase()}
            </button>
          ))}
          <button
            onClick={() => setClipAxis(null)}
            style={{
              padding: '4px 6px',
              background: !clipAxis ? 'var(--bg-edge)' : 'var(--bg-raised)',
              border: 'var(--border-default)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--ink-muted)',
              cursor: 'pointer',
              fontSize: '11px',
            }}
          >
            Off
          </button>
        </div>
        {clipAxis && (
          <input
            type="range" min={-40} max={40} value={clipPos}
            onChange={e => setClipPos(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
            aria-label="Clip plane position"
          />
        )}
      </div>

      {/* Mineral filter */}
      <div style={{ padding: 'var(--space-4) var(--space-5)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.12em', color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
          Show Mineral
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <button
            onClick={() => setFilterMineral(null)}
            style={{
              textAlign: 'left',
              background: !filterMineral ? 'oklch(0.62 0.13 62 / 0.12)' : 'transparent',
              border: !filterMineral ? 'var(--border-accent)' : 'var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              padding: '5px 8px',
              color: 'var(--ink-secondary)',
              cursor: 'pointer',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
            }}
          >
            All minerals
          </button>
          {(['coltan','cassiterite','wolframite','gold'] as MineralType[]).map(m => (
            <button
              key={m}
              onClick={() => setFilterMineral(filterMineral === m ? null : m)}
              style={{
                textAlign: 'left',
                background: filterMineral === m ? `${MINERAL_THREE_COLORS[m]}22` : 'transparent',
                border: filterMineral === m
                  ? `1px solid ${MINERAL_THREE_COLORS[m]}88`
                  : 'var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '5px 8px',
                color: filterMineral === m ? '#e8eaf0' : 'var(--ink-secondary)',
                cursor: 'pointer',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{
        marginTop: 'auto',
        padding: 'var(--space-4) var(--space-5)',
        borderTop: 'var(--border-subtle)',
        fontSize: '10px',
        color: 'var(--ink-muted)',
        fontFamily: 'var(--font-mono)',
        lineHeight: 1.6,
      }}>
        <div style={{ letterSpacing: '0.08em', marginBottom: 4 }}>CONFIDENCE LEGEND</div>
        {[
          { label: '≥90% High', color: '#3da068', dash: false },
          { label: '70–89% Good', color: '#c47c38', dash: false },
          { label: '50–69% Moderate', color: '#c4a038', dash: true },
          { label: '<50% Low', color: '#5e7a8a', dash: true },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width={20} height={4}>
              <line x1={0} y1={2} x2={20} y2={2}
                stroke={l.color} strokeWidth={2}
                strokeDasharray={l.dash ? '3 2' : undefined}
              />
            </svg>
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Keyboard help ───────────────────────────────────────── */
function KeyboardHelp() {
  return (
    <div style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      fontFamily: 'var(--font-mono)',
      fontSize: '10px',
      color: 'oklch(0.55 0.01 258)',
      pointerEvents: 'none',
      zIndex: 5,
      lineHeight: 1.7,
    }}>
      <div>Orbit: drag · Zoom: scroll</div>
      <div>Pan: right-drag · Reset: double-click</div>
    </div>
  );
}

/* ── Coordinate readout ─────────────────────────────────── */
function CoordinateReadout() {
  const site = SITES.find(s => s.id === 'GAT-003')!;
  return (
    <div style={{
      position: 'absolute',
      top: 12,
      left: 12,
      background: 'oklch(0.14 0.016 258 / 0.85)',
      border: 'var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: '6px 12px',
      fontFamily: 'var(--font-mono)',
      fontSize: '11px',
      backdropFilter: 'blur(4px)',
      zIndex: 5,
      lineHeight: 1.6,
    }}>
      <div style={{ color: 'var(--ink-muted)', fontSize: '9px', letterSpacing: '0.1em' }}>
        UTM 35N · Rwanda TM
      </div>
      <div className="mono" style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
        {site.coordinates.utm}
      </div>
      <div style={{ color: 'var(--ink-muted)', fontSize: '10px' }}>
        {site.name}
      </div>
    </div>
  );
}

/* ── Data table alternative (a11y) ──────────────────────── */
function DataTableAlternative({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  if (!visible) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ore body data table — alternative to 3D view"
      style={{
        position: 'absolute',
        inset: 0,
        background: 'var(--bg-base)',
        zIndex: 50,
        overflow: 'auto',
        padding: 'var(--space-8)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <h2 style={{
          fontFamily: "'Barlow Condensed', var(--font-display)",
          fontSize: 'var(--text-2xl)',
          fontWeight: 700,
          color: 'var(--ink-primary)',
        }}>
          Ore Body Data — Accessible View
        </h2>
        <button
          onClick={onClose}
          style={{
            background: 'var(--bg-surface)',
            border: 'var(--border-default)',
            borderRadius: 'var(--radius-md)',
            padding: '6px 14px',
            color: 'var(--ink-secondary)',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
          }}
        >
          Return to 3D view
        </button>
      </div>
      <table
        style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}
        aria-label="Ore bodies detected by AI classification"
      >
        <thead>
          <tr style={{ background: 'var(--bg-surface)', borderBottom: 'var(--border-default)' }}>
            {['ID', 'Site', 'Mineral', 'Grade', 'Depth (m)', 'Volume (m³)', 'Confidence'].map(h => (
              <th
                key={h}
                scope="col"
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  textAlign: 'left',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.08em',
                  color: 'var(--ink-muted)',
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
          {ORE_BODIES.map((ore, i) => (
            <tr
              key={ore.id}
              style={{
                background: i % 2 === 0 ? 'transparent' : 'oklch(0.14 0.015 258 / 0.5)',
                borderBottom: 'var(--border-subtle)',
              }}
            >
              <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'var(--font-mono)', fontSize: '12px' }} data-type="id">{ore.id}</td>
              <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{ore.site_id}</td>
              <td style={{ padding: 'var(--space-3) var(--space-4)' }}><MineralTag mineral={ore.mineral} size="sm" /></td>
              <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'var(--font-mono)' }} data-type="grade">{ore.grade} {ore.grade_unit}</td>
              <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'var(--font-mono)' }} data-type="coordinate">{ore.depth_m}</td>
              <td style={{ padding: 'var(--space-3) var(--space-4)', fontFamily: 'var(--font-mono)' }}>{ore.volume_m3}</td>
              <td style={{ padding: 'var(--space-3) var(--space-4)' }}><ConfidenceBadge value={ore.confidence} showLabel /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export function SubsurfaceExplorer() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [terrainOpacity, setTerrainOpacity] = useState(0.55);
  const [clipAxis, setClipAxis] = useState<'x'|'y'|'z'|null>(null);
  const [clipPos, setClipPos] = useState(0);
  const [filterMineral, setFilterMineral] = useState<MineralType|null>(null);
  const [showTable, setShowTable] = useState(false);

  const selectedOre = ORE_BODIES.find(o => o.id === selectedId) ?? null;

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
            3D Subsurface Explorer
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', marginTop: 3 }}>
            {ORE_BODIES.length} ore bodies · AI classification pre-extraction · Gatumba Sector B
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <button
            onClick={() => setShowTable(true)}
            style={{
              background: 'var(--bg-raised)',
              border: 'var(--border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '6px 14px',
              color: 'var(--ink-secondary)',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}
            aria-label="Switch to accessible data table view"
          >
            <span>⊞</span> Table View
          </button>
          <select
            style={{
              background: 'var(--bg-raised)',
              border: 'var(--border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '6px 10px',
              color: 'var(--ink-secondary)',
              fontSize: 'var(--text-sm)',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
            }}
            aria-label="Select site"
            defaultValue="GAT-003"
          >
            {SITES.filter(s => s.status === 'active').map(s => (
              <option key={s.id} value={s.id}>{s.id} — {s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 3D Canvas */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Canvas
          camera={{ position: [40, 30, 40], fov: 45, near: 0.5, far: 500 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          style={{ background: 'oklch(0.10 0.018 258)' }}
          aria-label="3D subsurface visualization — ore bodies rendered by AI classification"
          role="img"
          dpr={Math.min(window.devicePixelRatio, 2)}
        >
          <Suspense fallback={null}>
            <Scene
              selectedId={selectedId}
              onSelect={setSelectedId}
              terrainOpacity={terrainOpacity}
              clipAxis={clipAxis}
              clipPos={clipPos}
              filterMineral={filterMineral}
            />
          </Suspense>
        </Canvas>

        <CoordinateReadout />
        <KeyboardHelp />

        {/* Scale bar */}
        <div style={{
          position: 'absolute',
          bottom: 12,
          right: 276,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          zIndex: 5,
        }}>
          <div style={{
            width: 80,
            height: 4,
            background: 'linear-gradient(90deg, rgba(200,220,255,0.7) 50%, transparent 50%)',
            backgroundSize: '50% 100%',
            border: '1px solid rgba(200,220,255,0.4)',
            borderRadius: 1,
          }} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            color: 'rgba(200,220,255,0.6)',
          }}>
            20 m
          </span>
        </div>

        <ControlPanel
          terrainOpacity={terrainOpacity}
          setTerrainOpacity={setTerrainOpacity}
          clipAxis={clipAxis}
          setClipAxis={setClipAxis}
          clipPos={clipPos}
          setClipPos={setClipPos}
          filterMineral={filterMineral}
          setFilterMineral={setFilterMineral}
          selectedOre={selectedOre}
        />

        <DataTableAlternative visible={showTable} onClose={() => setShowTable(false)} />
      </div>
    </Shell>
  );
}
