import type { Site, OreBody, Lot, LotEvent, Alert, CommodityPrice } from '../types';

export const SITES: Site[] = [
  {
    id: 'RUT-001',
    name: 'Rutongo Central',
    district: 'Rulindo District',
    coordinates: { lat: -1.7023, lon: 29.9882, utm: '35N 247812 9811203' },
    status: 'active',
    minerals: ['cassiterite', 'wolframite'],
    area_ha: 14.7,
    license_no: 'RMB/ASM/2024/0147',
  },
  {
    id: 'GAT-003',
    name: 'Gatumba Coltan Sector B',
    district: 'Ngororero District',
    coordinates: { lat: -1.9154, lon: 29.4107, utm: '35N 168934 9788021' },
    status: 'active',
    minerals: ['coltan', 'cassiterite'],
    area_ha: 8.2,
    license_no: 'RMB/ASM/2023/0089',
  },
  {
    id: 'RUL-007',
    name: 'Rulindo North Shaft',
    district: 'Rulindo District',
    coordinates: { lat: -1.6489, lon: 30.0234, utm: '35N 251490 9817340' },
    status: 'active',
    minerals: ['coltan'],
    area_ha: 5.4,
    license_no: 'RMB/ASM/2024/0203',
  },
  {
    id: 'NYA-012',
    name: 'Nyabihu Gold Prospect',
    district: 'Nyabihu District',
    coordinates: { lat: -1.6298, lon: 29.5013, utm: '35N 178223 9819712' },
    status: 'pending',
    minerals: ['gold'],
    area_ha: 3.1,
    license_no: 'RMB/ASM/2025/0011',
  },
  {
    id: 'GAT-009',
    /* 47-char name edge case: "Gatumba Extended Wolframite Exploration Flank B" */
    name: 'Gatumba Extended Wolframite Exploration Flank B',
    district: 'Ngororero District',
    coordinates: { lat: -1.9312, lon: 29.3988, utm: '35N 167882 9786320' },
    status: 'suspended',
    minerals: ['wolframite'],
    area_ha: 6.8,
    license_no: 'RMB/ASM/2022/0314',
  },
];

export const ORE_BODIES: OreBody[] = [
  {
    id: 'ORE-RUT-001-A',
    site_id: 'RUT-001',
    mineral: 'cassiterite',
    confidence: 94,
    grade: 2.4,
    grade_unit: '% Sn',
    volume_m3: 840,
    depth_m: 18,
    detected_at: '2026-06-28T08:12:00Z',
    position: { x: 0, y: -18, z: 0 },
    dimensions: { w: 22, h: 8, d: 15 },
  },
  {
    id: 'ORE-RUT-001-B',
    site_id: 'RUT-001',
    mineral: 'wolframite',
    confidence: 71,
    grade: 0.38,
    grade_unit: '% WO₃',
    volume_m3: 320,
    depth_m: 34,
    detected_at: '2026-06-28T08:12:00Z',
    position: { x: 8, y: -34, z: -4 },
    dimensions: { w: 12, h: 6, d: 10 },
  },
  {
    id: 'ORE-GAT-003-A',
    site_id: 'GAT-003',
    mineral: 'coltan',
    confidence: 88,
    grade: 28.4,
    grade_unit: '% Ta₂O₅',
    volume_m3: 1240,
    depth_m: 22,
    detected_at: '2026-06-27T14:30:00Z',
    position: { x: 0, y: -22, z: 0 },
    dimensions: { w: 30, h: 10, d: 18 },
  },
  {
    id: 'ORE-GAT-003-B',
    site_id: 'GAT-003',
    mineral: 'cassiterite',
    confidence: 62,
    grade: 1.9,
    grade_unit: '% Sn',
    volume_m3: 180,
    depth_m: 41,
    detected_at: '2026-06-27T14:30:00Z',
    position: { x: -6, y: -41, z: 3 },
    dimensions: { w: 8, h: 4, d: 7 },
  },
  {
    id: 'ORE-RUL-007-A',
    site_id: 'RUL-007',
    mineral: 'coltan',
    confidence: 81,
    grade: 31.7,
    grade_unit: '% Ta₂O₅',
    volume_m3: 560,
    depth_m: 29,
    detected_at: '2026-06-29T06:45:00Z',
    position: { x: 0, y: -29, z: 0 },
    dimensions: { w: 18, h: 7, d: 12 },
  },
  {
    /* 0% confidence edge case — radar anomaly, not yet classifiable */
    id: 'ORE-GAT-003-C',
    site_id: 'GAT-003',
    mineral: 'wolframite',
    confidence: 0,
    grade: 0,
    grade_unit: '% WO₃',
    volume_m3: 90,
    depth_m: 55,
    detected_at: '2026-07-04T06:00:00Z',
    position: { x: 12, y: -55, z: 6 },
    dimensions: { w: 5, h: 3, d: 5 },
  },
];

const LOT_EVENTS_GAT: LotEvent[] = [
  {
    id: 'EVT-001', lot_id: 'LOT-GAT-2026-0441', timestamp: '2026-07-01T07:14:00Z',
    location: 'Gatumba Sector B — Pit 3', actor: 'Nkurunziza Jean-Pierre', actor_role: 'Pit Supervisor',
    action: 'Extraction logged — coltan concentrate', weight_kg: 48.3,
    flagged: false, coordinates: { lat: -1.9154, lon: 29.4107 },
  },
  {
    id: 'EVT-002', lot_id: 'LOT-GAT-2026-0441', timestamp: '2026-07-01T09:47:00Z',
    location: 'Gatumba Washing Station', actor: 'Uwimana Claudette', actor_role: 'Washing Operator',
    action: 'Washed and graded', weight_kg: 44.1,
    flagged: false, coordinates: { lat: -1.9201, lon: 29.4089 },
  },
  {
    id: 'EVT-003', lot_id: 'LOT-GAT-2026-0441', timestamp: '2026-07-01T14:23:00Z',
    location: 'Ngororero Transit Depot', actor: 'Habimana Eric', actor_role: 'Logistics Agent',
    action: 'Weight verified at transit — QR scanned', weight_kg: 44.1,
    signature: '3a7f2c...d81e', flagged: false,
    coordinates: { lat: -1.8934, lon: 29.4312 },
  },
  {
    id: 'EVT-004', lot_id: 'LOT-GAT-2026-0441', timestamp: '2026-07-02T08:02:00Z',
    location: 'Kigali Export Warehouse', actor: 'Mugisha Daniel', actor_role: 'RMB Inspector',
    action: 'Inspection passed — OECD Form 3 stamped', weight_kg: 43.8,
    signature: '9b1a4f...c023', flagged: false,
    coordinates: { lat: -1.9441, lon: 30.0619 },
  },
  {
    id: 'EVT-005', lot_id: 'LOT-GAT-2026-0441', timestamp: '2026-07-03T11:15:00Z',
    location: 'Kigali International Airport — Air Cargo', actor: 'REMA Terminal System',
    actor_role: 'Export Gateway', action: 'Cleared for export — destination: Dubai (UAE)',
    weight_kg: 43.8, signature: 'GOV-RMB-2026-07-03-4411', flagged: false,
    coordinates: { lat: -1.9686, lon: 30.1395 },
  },
];

export const LOTS: Lot[] = [
  {
    id: 'LOT-GAT-2026-0441',
    qr_code: 'MDMIS-GAT-003-2026-0441',
    site_id: 'GAT-003',
    mineral: 'coltan',
    grade: 28.4,
    grade_unit: '% Ta₂O₅',
    weight_initial_kg: 48.3,
    weight_current_kg: 43.8,
    status: 'verified',
    created_at: '2026-07-01T07:14:00Z',
    events: LOT_EVENTS_GAT,
  },
  {
    id: 'LOT-RUT-2026-0388',
    qr_code: 'MDMIS-RUT-001-2026-0388',
    site_id: 'RUT-001',
    mineral: 'cassiterite',
    grade: 2.4,
    grade_unit: '% Sn',
    weight_initial_kg: 112.6,
    weight_current_kg: 109.2,
    status: 'pending',
    created_at: '2026-06-30T11:30:00Z',
    events: [],
  },
];

export const ALERTS: Alert[] = [
  {
    id: 'ALT-001', site_id: 'RUT-001', severity: 'warning',
    message: 'Seismic anomaly detected at depth 34 m — manual review recommended',
    timestamp: '2026-07-04T05:12:00Z', acknowledged: false,
  },
  {
    id: 'ALT-002', site_id: 'GAT-003', severity: 'critical',
    message: 'Weight discrepancy: LOT-GAT-2026-0433 shows 4.2 kg unexplained loss between pit and depot',
    timestamp: '2026-07-03T22:41:00Z', acknowledged: false,
  },
  {
    id: 'ALT-003', site_id: 'GAT-009', severity: 'info',
    message: 'Suspension review period expires 2026-07-10 — compliance documentation required',
    timestamp: '2026-07-04T00:00:00Z', acknowledged: true,
  },
  {
    id: 'ALT-004', site_id: 'RUL-007', severity: 'info',
    message: 'New AI scan complete — confidence update available for ORE-RUL-007-A',
    timestamp: '2026-07-04T06:45:00Z', acknowledged: false,
  },
];

export const COMMODITY_PRICES: CommodityPrice[] = [
  { mineral: 'coltan',      price_usd_kg: 148.40, change_pct:  2.3, timestamp: '2026-07-04T06:00:00Z' },
  { mineral: 'cassiterite', price_usd_kg:  26.80, change_pct: -0.7, timestamp: '2026-07-04T06:00:00Z' },
  { mineral: 'wolframite',  price_usd_kg:  31.20, change_pct:  0.4, timestamp: '2026-07-04T06:00:00Z' },
  { mineral: 'gold',        price_usd_kg: 96420.0, change_pct: 1.1, timestamp: '2026-07-04T06:00:00Z' },
];

export const MINERAL_COLORS: Record<string, string> = {
  coltan:      'oklch(0.38 0.08 268)',
  cassiterite: 'oklch(0.62 0.13 62)',
  wolframite:  'oklch(0.52 0.025 228)',
  gold:        'oklch(0.82 0.17 88)',
};

export const MINERAL_LABELS: Record<string, string> = {
  coltan:      'Coltan (Ta)',
  cassiterite: 'Cassiterite (Sn)',
  wolframite:  'Wolframite (W)',
  gold:        'Gold (Au)',
};
