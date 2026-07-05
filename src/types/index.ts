export type MineralType = 'coltan' | 'cassiterite' | 'wolframite' | 'gold';
export type Portal = 'mining' | 'regulator' | 'field';
export type SyncStatus = 'online' | 'syncing' | 'offline' | 'conflict';
export type ConfidenceLevel = number; // 0–100
export type CustodyStatus = 'verified' | 'pending' | 'flagged' | 'transferred';

export interface Site {
  id: string;
  name: string;
  district: string;
  coordinates: { lat: number; lon: number; utm: string };
  status: 'active' | 'suspended' | 'pending' | 'exhausted';
  minerals: MineralType[];
  area_ha: number;
  license_no: string;
}

export interface OreBody {
  id: string;
  site_id: string;
  mineral: MineralType;
  confidence: ConfidenceLevel;
  grade: number;      // % Ta₂O₅ or g/t
  grade_unit: string;
  volume_m3: number;
  depth_m: number;
  detected_at: string;
  position: { x: number; y: number; z: number };
  dimensions: { w: number; h: number; d: number };
}

export interface LotEvent {
  id: string;
  lot_id: string;
  timestamp: string;
  location: string;
  actor: string;
  actor_role: string;
  action: string;
  weight_kg: number;
  signature?: string;
  flagged: boolean;
  coordinates?: { lat: number; lon: number };
}

export interface Lot {
  id: string;
  qr_code: string;
  site_id: string;
  mineral: MineralType;
  grade: number;
  grade_unit: string;
  weight_initial_kg: number;
  weight_current_kg: number;
  status: CustodyStatus;
  created_at: string;
  events: LotEvent[];
}

export interface Alert {
  id: string;
  site_id: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface ProductionKPI {
  site_id: string;
  period: 'today' | 'week' | 'month';
  extracted_kg: number;
  target_kg: number;
  lots_active: number;
  compliance_score: number;
}

export interface CommodityPrice {
  mineral: MineralType;
  price_usd_kg: number;
  change_pct: number;
  timestamp: string;
}
