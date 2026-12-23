import * as THREE from 'three';
import {
  AirfieldSpec,
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  IslandSpec,
  MapConfig,
  ShipClassId,
} from '../types';
import { SHIP_CATALOG, createShipConfig } from '../config/ships';
import {
  AA_GUN_CATALOG,
  AAGunModelId,
  ARTILLERY_CATALOG,
  ArtilleryModelId,
  COASTAL_BATTERY_CATALOG,
  CoastalBatteryModelId,
  TANK_CATALOG,
  TankModelId,
  resolveAAGunModel,
  resolveArtilleryModel,
  resolveCoastalBatteryModel,
  resolveTankModel,
} from '../config/landUnits';
import { DEFAULT_AIRFIELD_CAPACITY, getLoadoutTotalCount } from '../config/economy';
import { getLandUnitRangeAndArc, getShipDisplayRange } from '../scene/RangeArcOverlay';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import {
  DEFAULT_DEPLOY_SIZE,
  computeMapDeployZones,
  doDeployZonesOverlap,
  makeDeployZoneFromCenter,
} from '../services/StorageManager';

export type EntityArchetype = 'STATIC' | 'MOBILE_LAND' | 'NAVAL';

export type EntityDomain = 'LAND' | 'WATER' | 'ANY';

export type CombatVisualMode = 'NONE' | 'ARC_RANGE' | 'CIRCLE_RANGE';

export type SandboxEditorMode =
  | 'SELECT_EDIT'
  | 'PLACE_ENTITY'
  | 'TRENCH_BRUSH'
  | 'TERRAIN_EDIT'
  | 'DELETE_BRUSH';

export type SandboxEntityKind =
  | 'battery'
  | 'bunker'
  | 'airfield'
  | 'capture_point'
  | 'spawn_point'
  | 'garrison'
  | 'preset_ship';

export type NavalFormationId = 'single' | 'line_ahead' | 'line_abreast' | 'vee_escort';

export interface NavalFormationSpec {
  id: NavalFormationId;
  label: string;
  /** Offsets in local ship space: x = starboard (in units of spacing), z = forward (in units of spacing) */
  slots: Array<{ right: number; forward: number }>;
}

export const NAVAL_FORMATIONS: Record<NavalFormationId, NavalFormationSpec> = {
  single: {
    id: 'single',
    label: '单舰',
    slots: [{ right: 0, forward: 0 }],
  },
  line_ahead: {
    id: 'line_ahead',
    label: '三舰纵队',
    slots: [
      { right: 0, forward: 0 },
      { right: 0, forward: -1 },
      { right: 0, forward: -2 },
    ],
  },
  line_abreast: {
    id: 'line_abreast',
    label: '三舰横队',
    slots: [
      { right: 0, forward: 0 },
      { right: -1, forward: 0 },
      { right: 1, forward: 0 },
    ],
  },
  vee_escort: {
    id: 'vee_escort',
    label: '护航V阵',
    slots: [
      { right: 0, forward: 0 },
      { right: -0.85, forward: -0.85 },
      { right: 0.85, forward: -0.85 },
    ],
  },
};

export interface EntityCapabilities {
  domain: EntityDomain;
  hasFacing: boolean;
  combatVisual: CombatVisualMode;
  zoneVisual: boolean;
  allowLineDeploy: boolean;
  allowFormationDeploy: boolean;
  allowFleetToggle: boolean;
  allowNeutralOwner: boolean;
  allowDuplicate: boolean;
  allowDelete: boolean;
  allowCopy: boolean;
}

export interface SandboxEntityDescriptor {
  kind: SandboxEntityKind;
  displayName: string;
  archetype: EntityArchetype;
  capabilities: EntityCapabilities;
  pickRadius: number;
  footprintRadius: number;
  maxSlopeDeg: number;
  minSpacing: number;
  iconHeightOffset: number;
}

export const ENTITY_REGISTRY: Record<SandboxEntityKind, SandboxEntityDescriptor> = {
  battery: {
    kind: 'battery',
    displayName: '岸防炮',
    archetype: 'STATIC',
    capabilities: {
      domain: 'LAND',
      hasFacing: true,
      combatVisual: 'ARC_RANGE',
      zoneVisual: false,
      allowLineDeploy: false,
      allowFormationDeploy: false,
      allowFleetToggle: true,
      allowNeutralOwner: false,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 48,
    footprintRadius: 34,
    maxSlopeDeg: 36,
    minSpacing: 32,
    iconHeightOffset: 24,
  },
  bunker: {
    kind: 'bunker',
    displayName: '碉堡工事',
    archetype: 'STATIC',
    capabilities: {
      domain: 'LAND',
      hasFacing: true,
      combatVisual: 'ARC_RANGE',
      zoneVisual: false,
      allowLineDeploy: false,
      allowFormationDeploy: false,
      allowFleetToggle: true,
      allowNeutralOwner: false,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 40,
    footprintRadius: 26,
    maxSlopeDeg: 38,
    minSpacing: 24,
    iconHeightOffset: 18,
  },
  airfield: {
    kind: 'airfield',
    displayName: '岛屿机场',
    archetype: 'STATIC',
    capabilities: {
      domain: 'LAND',
      hasFacing: true,
      combatVisual: 'CIRCLE_RANGE',
      zoneVisual: false,
      allowLineDeploy: false,
      allowFormationDeploy: false,
      allowFleetToggle: true,
      allowNeutralOwner: false,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 112,
    footprintRadius: 120,
    maxSlopeDeg: 24,
    minSpacing: 95,
    iconHeightOffset: 36,
  },
  capture_point: {
    kind: 'capture_point',
    displayName: '夺旗据点',
    archetype: 'STATIC',
    capabilities: {
      domain: 'LAND',
      hasFacing: false,
      combatVisual: 'NONE',
      zoneVisual: true,
      allowLineDeploy: false,
      allowFormationDeploy: false,
      allowFleetToggle: true,
      allowNeutralOwner: true,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 68,
    footprintRadius: 42,
    maxSlopeDeg: 40,
    minSpacing: 50,
    iconHeightOffset: 68,
  },
  spawn_point: {
    kind: 'spawn_point',
    displayName: '舰队出生点',
    archetype: 'STATIC',
    capabilities: {
      domain: 'ANY',
      hasFacing: false,
      combatVisual: 'NONE',
      zoneVisual: true,
      allowLineDeploy: false,
      allowFormationDeploy: false,
      allowFleetToggle: false,
      allowNeutralOwner: false,
      allowDuplicate: false,
      allowDelete: false,
      allowCopy: false,
    },
    pickRadius: 115,
    footprintRadius: 110,
    maxSlopeDeg: 90,
    minSpacing: 120,
    iconHeightOffset: 125,
  },
  garrison: {
    kind: 'garrison',
    displayName: '陆军部队',
    archetype: 'MOBILE_LAND',
    capabilities: {
      domain: 'LAND',
      hasFacing: true,
      combatVisual: 'CIRCLE_RANGE',
      zoneVisual: false,
      allowLineDeploy: true,
      allowFormationDeploy: false,
      allowFleetToggle: true,
      allowNeutralOwner: false,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 38,
    footprintRadius: 24,
    maxSlopeDeg: 36,
    minSpacing: 22,
    iconHeightOffset: 16,
  },
  preset_ship: {
    kind: 'preset_ship',
    displayName: '预设舰船',
    archetype: 'NAVAL',
    capabilities: {
      domain: 'WATER',
      hasFacing: true,
      combatVisual: 'CIRCLE_RANGE',
      zoneVisual: false,
      allowLineDeploy: false,
      allowFormationDeploy: true,
      allowFleetToggle: true,
      allowNeutralOwner: false,
      allowDuplicate: true,
      allowDelete: true,
      allowCopy: true,
    },
    pickRadius: 105,
    footprintRadius: 96,
    maxSlopeDeg: 0,
    minSpacing: 95,
    iconHeightOffset: 42,
  },
};

export function getEntityDescriptor(kind: SandboxEntityKind): SandboxEntityDescriptor {
  return ENTITY_REGISTRY[kind];
}

export type TacticalIconGlyph =
  | 'battery'
  | 'pillbox'
  | 'at_bunker'
  | 'aa_fort'
  | 'airfield'
  | 'capture_point'
  | 'spawn_point'
  | 'tank'
  | 'artillery'
  | 'infantry'
  | 'ship_bb'
  | 'ship_cv'
  | 'ship_ca'
  | 'ship_dd';

export interface SandboxEntityRef {
  key: string;
  kind: SandboxEntityKind;
  archetype: EntityArchetype;
  capabilities: EntityCapabilities;
  id?: string;
  islandId?: string;
  index: number;
  isLegacyAirfield?: boolean;
  spawnFleet?: FleetSide;
  fleet: FleetSide | 'neutral';
  label: string;
  shortBadge?: string;
  detailText: string;
  glyph: TacticalIconGlyph;
  x: number;
  z: number;
  heading: number;
  range: number;
  yawHalfArcDeg: number;
  zoneRadius: number;
  footprintRadius: number;
  subType?: string;
  modelId?: string;
}

export interface PlacementValidationResult {
  valid: boolean;
  reason?: string;
}

export interface PlacementSlot {
  x: number;
  z: number;
  heading: number;
  valid: boolean;
  reason?: string;
}

export interface ReadOnlyStatRow {
  label: string;
  value: string;
}

export function getShipApproxDimensions(classId: ShipClassId): { length: number; beam: number; category: string } {
  const meta = SHIP_CATALOG.find((s) => s.classId === classId);
  const cat = meta?.category ?? 'CA';
  if (cat === 'BB' || cat === 'BC') return { length: 235, beam: 36, category: cat };
  if (cat === 'CV') return { length: 245, beam: 40, category: cat };
  if (cat === 'CA') return { length: 195, beam: 24, category: cat };
  if (cat === 'CL') return { length: 165, beam: 20, category: cat };
  if (cat === 'DD') return { length: 118, beam: 14, category: cat };
  return { length: 92, beam: 12, category: cat };
}

export function getShipGlyph(classId: ShipClassId): TacticalIconGlyph {
  const meta = SHIP_CATALOG.find((s) => s.classId === classId);
  const cat = meta?.category;
  if (cat === 'CV') return 'ship_cv';
  if (cat === 'BB' || cat === 'BC') return 'ship_bb';
  if (cat === 'DD' || cat === 'TB') return 'ship_dd';
  return 'ship_ca';
}

export function collectMapEntities(map: MapConfig): SandboxEntityRef[] {
  const list: SandboxEntityRef[] = [];

  // Fleet spawn points
  const spawns: Array<[FleetSide, string]> = [
    ['teamA', '红方舰队出生点'],
    ['teamB', '蓝方舰队出生点'],
  ];
  const spDesc = ENTITY_REGISTRY.spawn_point;
  for (const [fl, title] of spawns) {
    const sp = map.fleetSpawns?.[fl];
    if (!sp) continue;
    const w = Math.round(sp.deployWidth ?? DEFAULT_DEPLOY_SIZE.width);
    const d = Math.round(sp.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth);
    list.push({
      key: `spawn_point:${fl}`,
      kind: 'spawn_point',
      archetype: spDesc.archetype,
      capabilities: spDesc.capabilities,
      id: `spawn-${fl}`,
      index: fl === 'teamA' ? 0 : 1,
      spawnFleet: fl,
      fleet: fl,
      label: title,
      shortBadge: fl === 'teamA' ? '红' : '蓝',
      detailText: `部署区 ${w} × ${d} m`,
      glyph: 'spawn_point',
      x: sp.x,
      z: sp.z,
      heading: sp.heading ?? (fl === 'teamA' ? 0 : Math.PI),
      range: 0,
      yawHalfArcDeg: 180,
      zoneRadius: Math.max(w, d) * 0.5,
      footprintRadius: spDesc.footprintRadius,
    });
  }

  // Preset ships
  const navDesc = ENTITY_REGISTRY.preset_ship;
  (map.presetShips ?? []).forEach((ps, idx) => {
    const meta = SHIP_CATALOG.find((s) => s.classId === ps.classId);
    const dim = getShipApproxDimensions(ps.classId);
    const range = getShipDisplayRange(ps.classId);
    list.push({
      key: `preset_ship:${idx}`,
      kind: 'preset_ship',
      archetype: navDesc.archetype,
      capabilities: navDesc.capabilities,
      id: ps.id,
      index: idx,
      fleet: ps.fleet,
      label: `${ps.fleet === 'teamA' ? '红方' : '蓝方'} ${meta?.nameCn ?? ps.classId}`,
      shortBadge: meta?.category,
      detailText: `${meta?.categoryCn ?? '战舰'} · 射程 ${range}m`,
      glyph: getShipGlyph(ps.classId),
      x: ps.x,
      z: ps.z,
      heading: ps.heading,
      range,
      yawHalfArcDeg: 180,
      zoneRadius: 0,
      footprintRadius: Math.max(58, dim.length * 0.45),
      modelId: ps.classId,
    });
  });

  // Island-hosted entities
  for (const isl of map.islands) {
    // Coastal batteries
    const batDesc = ENTITY_REGISTRY.battery;
    (isl.coastalBatteries ?? []).forEach((b, idx) => {
      const arc = getLandUnitRangeAndArc('coastal_battery', { modelId: b.modelId, caliberMm: b.caliberMm });
      const heading = b.heading ?? Math.atan2(b.x - isl.x, b.z - isl.z);
      const fleet = b.fleet ?? isl.owner;
      list.push({
        key: `battery:${isl.id}:${idx}`,
        kind: 'battery',
        archetype: batDesc.archetype,
        capabilities: batDesc.capabilities,
        id: b.id,
        islandId: isl.id,
        index: idx,
        fleet,
        label: b.label,
        detailText: `${b.caliberMm}mm · 射程 ${arc.range}m · ${arc.yawHalfArcDeg < 180 ? `射界 ±${arc.yawHalfArcDeg}°` : '360°'}`,
        glyph: 'battery',
        x: b.x,
        z: b.z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        zoneRadius: 0,
        footprintRadius: batDesc.footprintRadius,
        modelId: b.modelId,
      });
    });

    // Airfields (legacy + array)
    const afDesc = ENTITY_REGISTRY.airfield;
    const pushAirfield = (af: AirfieldSpec, idx: number, isLegacy: boolean) => {
      const cap = af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY;
      const planes =
        getLoadoutTotalCount(af.aircraftLoadout) ||
        af.fighterReserve + af.aircraftReserve + (af.torpBomberReserve ?? 0);
      list.push({
        key: isLegacy ? `airfield:${isl.id}:legacy` : `airfield:${isl.id}:${idx}`,
        kind: 'airfield',
        archetype: afDesc.archetype,
        capabilities: afDesc.capabilities,
        id: af.id,
        islandId: isl.id,
        index: idx,
        isLegacyAirfield: isLegacy,
        fleet: af.fleet ?? isl.owner,
        label: af.label,
        detailText: `机库 ${planes}/${cap} 架 · 作战半径 3600m`,
        glyph: 'airfield',
        x: af.x,
        z: af.z,
        heading: af.heading ?? 0,
        range: 3600,
        yawHalfArcDeg: 180,
        zoneRadius: 0,
        footprintRadius: Math.max(96, (af.length || 300) * 0.42),
      });
    };
    if (isl.airfield) pushAirfield(isl.airfield, 0, true);
    (isl.airfields ?? []).forEach((af, idx) => pushAirfield(af, idx, false));

    // Capture points
    const cpDesc = ENTITY_REGISTRY.capture_point;
    (isl.capturePoints ?? []).forEach((cp, idx) => {
      const owner = cp.initialOwner ?? isl.owner;
      const ownLbl = owner === 'teamA' ? '红方' : owner === 'teamB' ? '蓝方' : '中立';
      list.push({
        key: `capture_point:${isl.id}:${idx}`,
        kind: 'capture_point',
        archetype: cpDesc.archetype,
        capabilities: cpDesc.capabilities,
        id: cp.id,
        islandId: isl.id,
        index: idx,
        fleet: owner,
        label: cp.name || `据点 [${cp.code}]`,
        shortBadge: cp.code,
        detailText: `${ownLbl} · 占领半径 ${cp.radius}m`,
        glyph: 'capture_point',
        x: cp.x,
        z: cp.z,
        heading: 0,
        range: cp.radius,
        yawHalfArcDeg: 180,
        zoneRadius: cp.radius,
        footprintRadius: cpDesc.footprintRadius,
      });
    });

    // Bunkers / AA forts (excluding legacy trench fortifications)
    const bkDesc = ENTITY_REGISTRY.bunker;
    (isl.fortifications ?? []).forEach((f, idx) => {
      if (f.type === 'trench') return;
      const arc = getLandUnitRangeAndArc(f.type, { modelId: f.modelId });
      const glyph: TacticalIconGlyph =
        f.type === 'aa_fort' ? 'aa_fort' : f.type === 'at_bunker' ? 'at_bunker' : 'pillbox';
      list.push({
        key: `bunker:${isl.id}:${idx}`,
        kind: 'bunker',
        archetype: bkDesc.archetype,
        capabilities: bkDesc.capabilities,
        id: f.id,
        islandId: isl.id,
        index: idx,
        fleet: f.fleet ?? isl.owner,
        label: f.label,
        detailText: `射程 ${arc.range}m · ${arc.yawHalfArcDeg < 180 ? `射界 ±${arc.yawHalfArcDeg}°` : '360°'}`,
        glyph,
        x: f.x,
        z: f.z,
        heading: f.heading ?? 0,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        zoneRadius: 0,
        footprintRadius: bkDesc.footprintRadius,
        subType: f.type,
        modelId: f.modelId,
      });
    });

    // Mobile land garrison units
    const guDesc = ENTITY_REGISTRY.garrison;
    (isl.initialGarrison ?? []).forEach((g, idx) => {
      const arc = getLandUnitRangeAndArc(g.type, { modelId: g.modelId, weapon: g.weapon });
      const glyph: TacticalIconGlyph =
        g.type === 'tank' ? 'tank' : g.type === 'artillery' ? 'artillery' : 'infantry';
      list.push({
        key: `garrison:${isl.id}:${idx}`,
        kind: 'garrison',
        archetype: guDesc.archetype,
        capabilities: guDesc.capabilities,
        islandId: isl.id,
        index: idx,
        fleet: g.fleet ?? isl.owner,
        label: g.label,
        detailText: `射程 ${arc.range}m`,
        glyph,
        x: g.x,
        z: g.z,
        heading: g.heading ?? 0,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        zoneRadius: 0,
        footprintRadius: guDesc.footprintRadius,
        subType: g.type,
        modelId: g.modelId ?? g.weapon,
      });
    });
  }

  return list;
}

export function validateEntityPlacement(
  kind: SandboxEntityKind,
  x: number,
  z: number,
  heading: number,
  terrain: IslandTerrainManager,
  map: MapConfig,
  opts?: {
    shipClassId?: ShipClassId;
    spawnFleet?: FleetSide;
    spawnWidth?: number;
    spawnDepth?: number;
    ignoreKeys?: Set<string>;
    extraOccupied?: Array<{ x: number; z: number; minSpacing: number }>;
  }
): PlacementValidationResult {
  const desc = ENTITY_REGISTRY[kind];
  const domain = desc.capabilities.domain;
  const h = terrain.getTerrainHeight(x, z);

  if (domain === 'LAND') {
    if (h < 0.8) {
      return { valid: false, reason: '需部署在岛屿陆地上' };
    }
    const slope = terrain.getTerrainSlopeDeg(x, z, 7);
    if (slope > desc.maxSlopeDeg) {
      return {
        valid: false,
        reason: kind === 'airfield' ? `坡度过陡（${Math.round(slope)}°），机场需平缓地形` : `坡度过陡（${Math.round(slope)}°）`,
      };
    }
    const zone = terrain.getCoastalZone(x, z);
    if (zone.kind === 'cliff' && h < 8) {
      return { valid: false, reason: '悬崖区不可部署' };
    }
    // For airfields, also check runway ends stay on land
    if (kind === 'airfield') {
      const halfLen = 125;
      const sx = Math.sin(heading);
      const cz = Math.cos(heading);
      for (const sgn of [-1, 1]) {
        const ex = x + sx * halfLen * sgn;
        const ez = z + cz * halfLen * sgn;
        if (terrain.getTerrainHeight(ex, ez) < 0.4) {
          return { valid: false, reason: '跑道端点超出陆地范围' };
        }
      }
    }
  } else if (domain === 'WATER') {
    const dim = getShipApproxDimensions(opts?.shipClassId ?? 'bismarck');
    const halfLen = dim.length * 0.46;
    const halfBeam = dim.beam * 0.55;
    const sx = Math.sin(heading);
    const cz = Math.cos(heading);
    const rx = cz;
    const rz = -sx;

    const samplePts: Array<[number, number]> = [
      [x, z],
      [x + sx * halfLen, z + cz * halfLen],
      [x - sx * halfLen, z - cz * halfLen],
      [x + rx * halfBeam, z + rz * halfBeam],
      [x - rx * halfBeam, z - rz * halfBeam],
    ];
    for (const [px, pz] of samplePts) {
      const ph = terrain.getTerrainHeight(px, pz);
      if (ph >= -0.4) {
        return { valid: false, reason: '岛屿或岸边不可部署舰船' };
      }
      const zone = terrain.getCoastalZone(px, pz);
      if (zone.kind === 'reef' || zone.kind === 'beach' || zone.kind === 'cliff' || zone.kind === 'inland') {
        return { valid: false, reason: '暗礁或浅水区不可部署舰船' };
      }
      if (ph > -2.2) {
        return { valid: false, reason: '水深不足，不可部署舰船' };
      }
    }
  } else if (kind === 'spawn_point' && opts?.spawnFleet) {
    const w = opts.spawnWidth ?? DEFAULT_DEPLOY_SIZE.width;
    const d = opts.spawnDepth ?? DEFAULT_DEPLOY_SIZE.depth;
    const cand = makeDeployZoneFromCenter(x, z, w, d);
    const otherFleet: FleetSide = opts.spawnFleet === 'teamA' ? 'teamB' : 'teamA';
    const otherZone = computeMapDeployZones(map)[otherFleet];
    if (doDeployZonesOverlap(cand, otherZone)) {
      return { valid: false, reason: '双方部署区域不可重叠' };
    }
  }

  // Soft collision check against same-domain existing entities
  if (kind !== 'spawn_point' && kind !== 'capture_point') {
    const all = collectMapEntities(map);
    const ignore = opts?.ignoreKeys;
    for (const other of all) {
      if (ignore?.has(other.key)) continue;
      if (other.kind === 'spawn_point' || other.kind === 'capture_point') continue;
      if (other.capabilities.domain !== domain) continue;
      const otherDesc = ENTITY_REGISTRY[other.kind];
      const minDist = Math.max(desc.minSpacing, otherDesc.minSpacing) * 0.85;
      if (Math.hypot(x - other.x, z - other.z) < minDist) {
        return { valid: false, reason: domain === 'WATER' ? '与其他舰船距离过近' : '与现有单位位置重叠' };
      }
    }
  }

  if (opts?.extraOccupied) {
    for (const occ of opts.extraOccupied) {
      if (Math.hypot(x - occ.x, z - occ.z) < occ.minSpacing) {
        return { valid: false, reason: '编队位置重叠' };
      }
    }
  }

  return { valid: true };
}

export function computeLineDeploySlots(
  startX: number,
  startZ: number,
  endX: number,
  endZ: number,
  groundType: GroundUnitType,
  flipFacing: boolean,
  terrain: IslandTerrainManager,
  map: MapConfig
): PlacementSlot[] {
  const dx = endX - startX;
  const dz = endZ - startZ;
  const dist = Math.hypot(dx, dz);
  const spacing = groundType === 'infantry' ? 32 : groundType === 'tank' ? 42 : 46;
  const maxCount = 18;
  const count = Math.max(2, Math.min(maxCount, Math.floor(dist / spacing) + 1));

  // Perpendicular front-facing normal to the drag line
  const nx = -dz / Math.max(1e-4, dist);
  const nz = dx / Math.max(1e-4, dist);
  const baseHeading = Math.atan2(nx, nz) + (flipFacing ? Math.PI : 0);

  const slots: PlacementSlot[] = [];
  const placed: Array<{ x: number; z: number; minSpacing: number }> = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    const px = Math.round(startX + dx * t);
    const pz = Math.round(startZ + dz * t);
    const check = validateEntityPlacement('garrison', px, pz, baseHeading, terrain, map, {
      extraOccupied: placed,
    });
    if (check.valid) {
      placed.push({ x: px, z: pz, minSpacing: spacing * 0.72 });
    }
    slots.push({
      x: px,
      z: pz,
      heading: baseHeading,
      valid: check.valid,
      reason: check.reason,
    });
  }
  return slots;
}

export function computeNavalFormationSlots(
  anchorX: number,
  anchorZ: number,
  heading: number,
  formationId: NavalFormationId,
  classId: ShipClassId,
  terrain: IslandTerrainManager,
  map: MapConfig
): PlacementSlot[] {
  const formation = NAVAL_FORMATIONS[formationId] ?? NAVAL_FORMATIONS.single;
  const dim = getShipApproxDimensions(classId);
  const stepFwd = Math.max(220, Math.round(dim.length * 1.45));
  const stepRight = Math.max(150, Math.round(Math.max(dim.beam * 4.2, dim.length * 0.85)));

  const fwdX = Math.sin(heading);
  const fwdZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);

  const slots: PlacementSlot[] = [];
  const placed: Array<{ x: number; z: number; minSpacing: number }> = [];
  for (const s of formation.slots) {
    const px = Math.round(anchorX + rightX * s.right * stepRight + fwdX * s.forward * stepFwd);
    const pz = Math.round(anchorZ + rightZ * s.right * stepRight + fwdZ * s.forward * stepFwd);
    const check = validateEntityPlacement('preset_ship', px, pz, heading, terrain, map, {
      shipClassId: classId,
      extraOccupied: placed,
    });
    if (check.valid) {
      placed.push({ x: px, z: pz, minSpacing: 85 });
    }
    slots.push({
      x: px,
      z: pz,
      heading,
      valid: check.valid,
      reason: check.reason,
    });
  }
  return slots;
}

export function getEntityReadOnlySpecs(ref: SandboxEntityRef, map: MapConfig): ReadOnlyStatRow[] {
  const rows: ReadOnlyStatRow[] = [];

  if (ref.kind === 'battery' && ref.islandId) {
    const isl = map.islands.find((i) => i.id === ref.islandId);
    const cb = isl?.coastalBatteries[ref.index];
    if (cb) {
      const spec = resolveCoastalBatteryModel(cb.modelId, cb.caliberMm, ref.fleet === 'teamA' ? 'teamA' : 'teamB');
      rows.push({ label: '构型', value: `${spec.categoryLabel} (${spec.nation})` });
      rows.push({ label: '主炮口径', value: `${spec.caliberMm} mm${spec.barrels > 1 ? ` × ${spec.barrels}` : ''}` });
      rows.push({ label: '射程', value: `${spec.range} m` });
      rows.push({ label: '水平射界', value: spec.yawHalfArcDeg >= 180 ? '360° 全向' : `±${spec.yawHalfArcDeg}°` });
      rows.push({ label: '装填时间', value: `${spec.reloadTime} s` });
      rows.push({ label: '穿深 / 弹种', value: `${spec.penetrationMm} mm · ${spec.shellType}` });
      rows.push({ label: '防护等级', value: `${Math.round(spec.armorScale * 100)}% (${spec.hardness === 'hard' ? '重装甲' : spec.hardness === 'medium' ? '中防护' : '轻防护'})` });
      if (spec.aaRange) {
        rows.push({ label: '对空射程', value: `${spec.aaRange} m` });
      }
    }
    return rows;
  }

  if (ref.kind === 'bunker' && ref.islandId) {
    const isl = map.islands.find((i) => i.id === ref.islandId);
    const f = isl?.fortifications?.[ref.index];
    if (f) {
      const arc = getLandUnitRangeAndArc(f.type, { modelId: f.modelId });
      if (f.type === 'aa_fort') {
        const aa = resolveAAGunModel(f.modelId, ref.fleet === 'teamA' ? 'teamA' : 'teamB');
        rows.push({ label: '型号', value: `${aa.nameCn} (${aa.nation})` });
        rows.push({ label: '口径 / 联装', value: `${aa.caliberMm} mm × ${aa.barrels}` });
        rows.push({ label: '防空射程', value: `${aa.range} m` });
        rows.push({ label: '水平射界', value: '360° 全向' });
        rows.push({ label: '装填间隔', value: `${aa.reloadTime} s` });
      } else if (f.type === 'at_bunker') {
        rows.push({ label: '武器配置', value: '75 mm 反坦克要塞炮' });
        rows.push({ label: '有效射程', value: `${arc.range} m` });
        rows.push({ label: '水平射界', value: `±${arc.yawHalfArcDeg}°` });
        rows.push({ label: '装填时间', value: '4.0 s' });
        rows.push({ label: '工事防护', value: '钢筋混凝土掩体' });
      } else {
        rows.push({ label: '武器配置', value: '重机枪火力点' });
        rows.push({ label: '有效射程', value: `${arc.range} m` });
        rows.push({ label: '水平射界', value: `±${arc.yawHalfArcDeg}°` });
        rows.push({ label: '工事防护', value: '混凝土机枪碉堡' });
      }
    }
    return rows;
  }

  if (ref.kind === 'garrison' && ref.islandId) {
    const isl = map.islands.find((i) => i.id === ref.islandId);
    const g = isl?.initialGarrison?.[ref.index];
    if (g) {
      const fl: FleetSide = ref.fleet === 'teamA' ? 'teamA' : 'teamB';
      if (g.type === 'tank') {
        const tk = resolveTankModel(g.modelId, fl);
        rows.push({ label: '型号', value: `${tk.nameCn} (${tk.nation})` });
        rows.push({ label: '主炮口径', value: `${tk.caliberMm} mm (穿深 ${tk.penetrationMm} mm)` });
        rows.push({ label: '射程', value: `${tk.range} m` });
        rows.push({ label: '装甲 (前/侧/后)', value: `${tk.frontArmorMm} / ${tk.sideArmorMm} / ${tk.rearArmorMm} mm` });
        rows.push({ label: '装填 / 机动', value: `${tk.reloadTime} s · ${tk.speed} 节等效` });
        rows.push({ label: '车组编制', value: `${tk.crew} 人` });
      } else if (g.type === 'artillery') {
        const art = resolveArtilleryModel(g.modelId, fl);
        rows.push({ label: '型号', value: `${art.nameCn} (${art.nation})` });
        rows.push({ label: '火炮口径', value: `${art.caliberMm} mm (${art.shellType})` });
        rows.push({ label: '射程', value: `${art.range} m` });
        rows.push({ label: '穿深 / 装填', value: `${art.penetrationMm} mm · ${art.reloadTime} s` });
        rows.push({ label: '弹道类型', value: art.directFire ? '直射反坦克' : '曲射支援' });
      } else {
        const w = g.weapon ?? 'mg';
        const wNames: Record<InfantryWeaponType, string> = {
          mg: '重机枪班',
          flamethrower: '喷火工兵班',
          mortar: '迫击炮班',
          grenade: '手榴弹突击班',
        };
        const arc = getLandUnitRangeAndArc('infantry', { weapon: w });
        rows.push({ label: '兵种装备', value: wNames[w] });
        rows.push({ label: '有效射程', value: `${arc.range} m` });
        rows.push({ label: '水平射界', value: '360° 全向' });
        rows.push({ label: '生命值', value: w === 'flamethrower' ? '135' : '115' });
      }
    }
    return rows;
  }

  if (ref.kind === 'preset_ship') {
    const ps = (map.presetShips ?? [])[ref.index];
    if (ps) {
      const cfg = createShipConfig(ps.classId, ps.fleet, 0);
      const mainTurrets = cfg.turrets.filter((t) => t.category === 'main');
      const mainCaliber = mainTurrets[0]?.caliberMm ?? 0;
      const mainBarrels = mainTurrets.reduce((s, t) => s + t.barrels, 0);
      const maxRange = mainTurrets.reduce((m, t) => Math.max(m, t.maxRange), getShipDisplayRange(ps.classId));
      rows.push({ label: '舰级 / 时代', value: `${cfg.shipClass} · ${cfg.era}` });
      rows.push({ label: '排水量', value: `${cfg.displacementTons.toLocaleString()} 吨` });
      if (mainBarrels > 0) {
        rows.push({ label: '主炮配置', value: `${mainBarrels} 门 ${mainCaliber} mm` });
      }
      if (cfg.airWing) {
        rows.push({ label: '舰载机编队', value: `攻击机 ${cfg.airWing.totalAircraft} / 战斗机 ${cfg.airWing.fighterReserve}` });
      }
      rows.push({ label: '作战射程', value: `${Math.round(maxRange)} m` });
      rows.push({ label: '装甲 (带/甲板)', value: `${cfg.armor.beltMm} / ${cfg.armor.deckMm} mm` });
      rows.push({ label: '最高航速', value: `${cfg.maxSpeedKnots} 节` });
      rows.push({ label: '舰员编制', value: `${cfg.crewTotal} 人` });
    }
    return rows;
  }

  if (ref.kind === 'airfield' && ref.islandId) {
    const isl = map.islands.find((i) => i.id === ref.islandId);
    const af = ref.isLegacyAirfield ? isl?.airfield : isl?.airfields?.[ref.index];
    if (af) {
      const cap = af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY;
      const used =
        getLoadoutTotalCount(af.aircraftLoadout) ||
        af.fighterReserve + af.aircraftReserve + (af.torpBomberReserve ?? 0);
      rows.push({ label: '跑道长度', value: `${af.length} m` });
      rows.push({ label: '作战半径', value: '3600 m' });
      rows.push({ label: '机库驻机', value: `${used} / ${cap} 架` });
    }
    return rows;
  }

  if (ref.kind === 'capture_point' && ref.islandId) {
    const isl = map.islands.find((i) => i.id === ref.islandId);
    const cp = isl?.capturePoints?.[ref.index];
    if (cp) {
      rows.push({ label: '据点代号', value: cp.code });
      rows.push({ label: '占领半径', value: `${cp.radius} m` });
      rows.push({ label: '坐标', value: `(${Math.round(cp.x)}, ${Math.round(cp.z)})` });
    }
    return rows;
  }

  if (ref.kind === 'spawn_point' && ref.spawnFleet) {
    const sp = map.fleetSpawns?.[ref.spawnFleet];
    if (sp) {
      rows.push({ label: '所属阵营', value: ref.spawnFleet === 'teamA' ? '红方舰队' : '蓝方舰队' });
      rows.push({ label: '部署区宽 × 深', value: `${Math.round(sp.deployWidth ?? DEFAULT_DEPLOY_SIZE.width)} × ${Math.round(sp.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth)} m` });
      rows.push({ label: '锚点坐标', value: `(${Math.round(sp.x)}, ${Math.round(sp.z)})` });
    }
    return rows;
  }

  return rows;
}
