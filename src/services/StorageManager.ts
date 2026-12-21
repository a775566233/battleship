import {
  FleetSide,
  LocalSaveSlot,
  MapConfig,
  PVPLimits,
  SaveKind,
  SavedConfigPayload,
  ShipCategory,
  ShipClassId,
  ShipDeploymentPose,
} from '../types';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import { SHIP_CATALOG } from '../config/ships';

const LOCAL_SAVES_KEY = 'battleship_local_saves_v1';

const SHIP_TONS_BY_ID: Record<string, number> = {
  dreadnought: 21800,
  iron_duke: 29500,
  derfflinger: 31200,
  warspite: 33400,
  emden: 4268,
  v25: 970,
  bismarck: 50300,
  hood: 47430,
  yamato: 72800,
  iowa: 57540,
  scharnhorst: 38100,
  vittorio_veneto: 45750,
  richelieu: 47500,
  kongo: 36600,
  kgv: 42245,
  prinz_eugen: 18700,
  helena: 13200,
  atlanta: 8340,
  tone: 15200,
  mogami: 14146,
  fletcher: 2500,
  shimakaze: 3048,
  yukikaze: 2490,
  s100: 105,
  enterprise: 25500,
  yorktown: 25500,
  hornet: 25500,
  essex: 36380,
  akagi: 41300,
  kaga: 42541,
  hiryu: 20250,
  soryu: 19500,
  shokaku: 32105,
  illustrious: 28600,
};

export const PVP_EXTRA_UNITS: Array<{
  id:
    | 'coastal_battery'
    | 'airfield'
    | 'pillbox'
    | 'at_bunker'
    | 'aa_fort'
    | 'trench'
    | 'tank'
    | 'artillery'
    | 'infantry'
    | 'amphibious_ship'
    | 'landing_craft'
    | 'aircraft';
  name: string;
  unit: string;
  defaultMax: number;
  group?: 'ship' | 'land_air';
}> = [
  { id: 'amphibious_ship', name: '🚢 登陆舰 AMPH', unit: '艘', defaultMax: 4, group: 'ship' },
  { id: 'landing_craft', name: '🚤 登陆艇 LC', unit: '艘', defaultMax: 8, group: 'ship' },
  { id: 'coastal_battery', name: '🎯 岸防炮', unit: '座', defaultMax: 6, group: 'land_air' },
  { id: 'airfield', name: '🛫 岛屿机场', unit: '座', defaultMax: 2, group: 'land_air' },
  { id: 'pillbox', name: '🧱 机枪碉堡', unit: '座', defaultMax: 8, group: 'land_air' },
  { id: 'at_bunker', name: '🛡 反坦克碉堡', unit: '座', defaultMax: 6, group: 'land_air' },
  { id: 'aa_fort', name: '💥 防空阵地', unit: '座', defaultMax: 6, group: 'land_air' },
  { id: 'trench', name: '🪖 防御战壕(m)', unit: 'm', defaultMax: 600, group: 'land_air' },
  { id: 'tank', name: '🚜 坦克', unit: '辆', defaultMax: 10, group: 'land_air' },
  { id: 'artillery', name: '💣 野战火炮', unit: '门', defaultMax: 6, group: 'land_air' },
  { id: 'infantry', name: '🔫 步兵班', unit: '支', defaultMax: 16, group: 'land_air' },
  { id: 'aircraft', name: '✈ 机库上限', unit: '架', defaultMax: 90, group: 'land_air' },
];

export const DEFAULT_PVP_LIMITS: PVPLimits = {
  maxShipsPerFleet: 8,
  maxTotalTons: 320000,
  allowedCategories: ['BB', 'BC', 'CA', 'CL', 'DD', 'TB', 'CV'],
  maxPerCategory: { BB: 3, BC: 3, CA: 4, CL: 4, DD: 6, TB: 6, CV: 2 },
  allowedShipIds: [],
  allowedUnitTypes: PVP_EXTRA_UNITS.map((u) => u.id),
  maxPerUnitType: Object.fromEntries(PVP_EXTRA_UNITS.map((u) => [u.id, u.defaultMax])),
};

// ===== Unlimited Local Browser Saves (Available to Guests & Registered Users) =====
export function listLocalSaves(): LocalSaveSlot[] {
  try {
    const raw = localStorage.getItem(LOCAL_SAVES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistLocalSaves(list: LocalSaveSlot[]): void {
  localStorage.setItem(LOCAL_SAVES_KEY, JSON.stringify(list));
}

export function createLocalSave(
  name: string,
  mode: SaveKind,
  description: string,
  payload: SavedConfigPayload
): LocalSaveSlot {
  const list = listLocalSaves();
  const slot: LocalSaveSlot = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || '未命名本地存档',
    mode,
    description: description.trim(),
    payload,
    updatedAt: new Date().toISOString(),
  };
  list.unshift(slot);
  persistLocalSaves(list);
  return slot;
}

export function updateLocalSave(
  id: string,
  name: string,
  mode: SaveKind,
  description: string,
  payload: SavedConfigPayload
): LocalSaveSlot | null {
  const list = listLocalSaves();
  const idx = list.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  list[idx] = {
    ...list[idx],
    name: name.trim() || list[idx].name,
    mode,
    description: description.trim(),
    payload,
    updatedAt: new Date().toISOString(),
  };
  persistLocalSaves(list);
  return list[idx];
}

export function deleteLocalSave(id: string): void {
  const list = listLocalSaves().filter((s) => s.id !== id);
  persistLocalSaves(list);
}

// ===== PVP Unit Limits Validation (mirrors Go server rules) =====
export function getShipTons(cid: ShipClassId): number {
  return SHIP_TONS_BY_ID[cid] ?? 20000;
}

export function getShipCategory(cid: ShipClassId): ShipCategory {
  return SHIP_CATALOG.find((s) => s.classId === cid)?.category ?? 'BB';
}

export function validateRosterLimits(roster: ShipClassId[], limits: PVPLimits): string | null {
  if (roster.length === 0) return '舰队至少需要 1 艘战舰';
  if (roster.length > limits.maxShipsPerFleet) {
    return `舰船总数 ${roster.length} 超过上限 ${limits.maxShipsPerFleet} 艘`;
  }
  const catCounts: Record<string, number> = {};
  let tons = 0;
  for (const cid of roster) {
    if (limits.allowedShipIds.length > 0 && !limits.allowedShipIds.includes(cid)) {
      return `战舰 ${cid} 不在允许出战列表中`;
    }
    const cat = getShipCategory(cid);
    if (!limits.allowedCategories.includes(cat)) {
      return `当前规则禁止使用 ${cat} 类型战舰`;
    }
    catCounts[cat] = (catCounts[cat] || 0) + 1;
    const maxCat = limits.maxPerCategory[cat];
    if (maxCat !== undefined && catCounts[cat] > maxCat) {
      return `${cat} 类型数量 ${catCounts[cat]} 超过上限 ${maxCat} 艘`;
    }
    tons += getShipTons(cid);
  }
  if (limits.maxTotalTons > 0 && tons > limits.maxTotalTons) {
    return `舰队总吨位 ${tons.toLocaleString()}t 超过上限 ${limits.maxTotalTons.toLocaleString()}t`;
  }
  return null;
}

// ===== Faction Deployment Zone Boundaries (Centered on spawn points, strictly non-overlapping!) =====
export interface DeployZoneBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const DEFAULT_DEPLOY_SIZE = {
  width: 2800,
  depth: 4400,
} as const;

export const DEPLOY_ZONES: Record<FleetSide, DeployZoneBox> = {
  teamA: { minX: -3400, maxX: -450, minZ: -2400, maxZ: 2400 }, // Red: West half
  teamB: { minX: 450, maxX: 3400, minZ: -2400, maxZ: 2400 },   // Blue: East half
};

export function makeDeployZoneFromCenter(cx: number, cz: number, width: number, depth: number): DeployZoneBox {
  const hw = Math.max(300, width) * 0.5;
  const hd = Math.max(300, depth) * 0.5;
  return {
    minX: Math.round(cx - hw),
    maxX: Math.round(cx + hw),
    minZ: Math.round(cz - hd),
    maxZ: Math.round(cz + hd),
  };
}

export function computeMapDeployZones(mapCfg?: MapConfig | null): Record<FleetSide, DeployZoneBox> {
  const buildFor = (fleet: FleetSide): DeployZoneBox => {
    const sp = mapCfg?.fleetSpawns?.[fleet];
    if (sp) {
      return makeDeployZoneFromCenter(
        sp.x,
        sp.z,
        sp.deployWidth ?? DEFAULT_DEPLOY_SIZE.width,
        sp.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth
      );
    }
    return { ...DEPLOY_ZONES[fleet] };
  };
  return {
    teamA: buildFor('teamA'),
    teamB: buildFor('teamB'),
  };
}

export function doDeployZonesOverlap(a: DeployZoneBox, b: DeployZoneBox, minGap = 40): boolean {
  return !(
    a.maxX + minGap <= b.minX ||
    b.maxX + minGap <= a.minX ||
    a.maxZ + minGap <= b.minZ ||
    b.maxZ + minGap <= a.minZ
  );
}

export function isInsideDeploymentZone(
  fleet: FleetSide,
  x: number,
  z: number,
  customZones?: Record<FleetSide, DeployZoneBox>
): boolean {
  const zBox = customZones ? customZones[fleet] : DEPLOY_ZONES[fleet];
  return x >= zBox.minX && x <= zBox.maxX && z >= zBox.minZ && z <= zBox.maxZ;
}

export function clampToDeploymentZone(
  fleet: FleetSide,
  x: number,
  z: number,
  customZones?: Record<FleetSide, DeployZoneBox>
): { x: number; z: number } {
  const zBox = customZones ? customZones[fleet] : DEPLOY_ZONES[fleet];
  return {
    x: Math.max(zBox.minX, Math.min(zBox.maxX, x)),
    z: Math.max(zBox.minZ, Math.min(zBox.maxZ, z)),
  };
}

export function buildDefaultDeployments(fleet: FleetSide, roster: ShipClassId[]): ShipDeploymentPose[] {
  const isRed = fleet === 'teamA';
  const baseX = isRed ? -1450 : 1450;
  const heading = isRed ? Math.PI * 0.5 : -Math.PI * 0.5;
  const spacing = 340;
  const startZ = -((roster.length - 1) * spacing) * 0.5;
  return roster.map((cid, idx) => {
    const cat = getShipCategory(cid);
    const xShift = cat === 'CV' ? (isRed ? -580 : 580) : cat === 'DD' || cat === 'TB' ? (isRed ? 260 : -260) : 0;
    const clamped = clampToDeploymentZone(fleet, baseX + xShift, startZ + idx * spacing);
    return {
      rosterIdx: idx,
      classId: cid,
      x: Math.round(clamped.x),
      z: Math.round(clamped.z),
      heading,
    };
  });
}

// ===== Battle Presets (Saved Locally, Cloud, or via Export Codes) =====
export function buildPresetPayload(name: string, config: BattleConfig): SavedConfigPayload {
  return {
    version: 1,
    mode: 'preset',
    mapId: 'open_ocean',
    presetName: name.trim() || '自定义预设',
    roster: { teamA: [], teamB: [] },
    shipOverrides: {},
    airfieldOverrides: {},
    battleConfig: JSON.parse(JSON.stringify(config)),
  };
}

export function createLocalPreset(name: string, description: string, config: BattleConfig): LocalSaveSlot {
  const cleanName = name.trim() || `战场预设 ${new Date().toLocaleTimeString()}`;
  return createLocalSave(cleanName, 'preset', description, buildPresetPayload(cleanName, config));
}

/** Lists all local saves that carry a reusable BattleConfig preset (dedicated presets first). */
export function listLocalPresets(): Array<{
  id: string;
  name: string;
  isDedicatedPreset: boolean;
  config: BattleConfig;
  updatedAt: string;
}> {
  const all = listLocalSaves();
  const presets: Array<{
    id: string;
    name: string;
    isDedicatedPreset: boolean;
    config: BattleConfig;
    updatedAt: string;
  }> = [];
  for (const s of all) {
    const cfg = extractPresetConfig(s.payload);
    if (cfg) {
      presets.push({
        id: s.id,
        name: s.name,
        isDedicatedPreset: s.mode === 'preset',
        config: cfg,
        updatedAt: s.updatedAt,
      });
    }
  }
  presets.sort((a, b) => Number(b.isDedicatedPreset) - Number(a.isDedicatedPreset));
  return presets;
}

export function extractPresetConfig(payload: SavedConfigPayload | null | undefined): BattleConfig | null {
  if (!payload || typeof payload !== 'object') return null;
  const raw = (payload.battleConfig ?? payload.sandboxMap?.defaultPreset) as BattleConfig | undefined;
  if (raw && typeof raw === 'object' && 'simulation' in raw && 'damageRules' in raw) {
    return JSON.parse(JSON.stringify(raw)) as BattleConfig;
  }
  return null;
}

// ===== Save File Download / Upload (.json) =====
export interface SaveFileEnvelope {
  format: 'battleship_save_v1';
  name: string;
  mode: SaveKind;
  description: string;
  exportedAt: string;
  payload: SavedConfigPayload;
}

export function downloadSaveFile(
  name: string,
  mode: SaveKind,
  description: string,
  payload: SavedConfigPayload
): string {
  const cleanName = (name || '战舰存档').trim();
  const envelope: SaveFileEnvelope = {
    format: 'battleship_save_v1',
    name: cleanName,
    mode,
    description: (description || '').trim(),
    exportedAt: new Date().toISOString(),
    payload,
  };
  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeFile = cleanName.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 64) || 'battleship_save';
  const fileName = safeFile.endsWith('.json') ? safeFile : `${safeFile}.json`;

  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return fileName;
}

export function parseSaveFileText(
  rawText: string,
  fallbackName = '导入存档'
): { name: string; mode: SaveKind; description: string; payload: SavedConfigPayload } {
  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('文件格式无效，请选择正确的存档文件');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('存档文件内容无效');
  }

  const baseFallback = fallbackName.replace(/\.json$/i, '').trim() || '导入存档';

  // 1. Standard SaveFileEnvelope
  if (parsed.format === 'battleship_save_v1' && parsed.payload && typeof parsed.payload === 'object') {
    const mode: SaveKind = ['demo', 'pvp', 'sandbox', 'preset'].includes(parsed.mode)
      ? parsed.mode
      : parsed.payload.mode || 'sandbox';
    return {
      name: String(parsed.name || baseFallback).trim() || baseFallback,
      mode,
      description: String(parsed.description || '').trim(),
      payload: parsed.payload as SavedConfigPayload,
    };
  }

  // 2. Direct SavedConfigPayload
  if (
    ('mapId' in parsed || 'sandboxMap' in parsed || 'battleConfig' in parsed || 'rosterA' in parsed) &&
    typeof parsed.version === 'number'
  ) {
    const mode: SaveKind = ['demo', 'pvp', 'sandbox', 'preset'].includes(parsed.mode)
      ? parsed.mode
      : parsed.sandboxMap
      ? 'sandbox'
      : 'demo';
    return {
      name: String(parsed.presetName || parsed.sandboxMap?.name || baseFallback).trim() || baseFallback,
      mode,
      description: '',
      payload: parsed as SavedConfigPayload,
    };
  }

  // 3. Raw MapConfig (sandbox map JSON)
  if (Array.isArray(parsed.islands)) {
    const mapCfg = parsed as MapConfig;
    mapCfg.id = 'sandbox';
    const payload: SavedConfigPayload = {
      version: 1,
      mode: 'sandbox',
      mapId: 'sandbox',
      roster: { teamA: [], teamB: [] },
      shipOverrides: {},
      airfieldOverrides: {},
      battleConfig: (mapCfg.defaultPreset as BattleConfig | undefined) ?? DEFAULT_BATTLE_CONFIG,
      sandboxMap: mapCfg,
    };
    return {
      name: String(mapCfg.name || baseFallback).trim() || baseFallback,
      mode: 'sandbox',
      description: String(mapCfg.subtitle || '').trim(),
      payload,
    };
  }

  throw new Error('无法识别的存档文件格式');
}
