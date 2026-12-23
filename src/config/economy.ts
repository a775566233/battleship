import {
  AircraftLoadoutEntry,
  AircraftModelId,
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  MapConfig,
  ShipCategory,
  ShipClassId,
} from '../types';
import { AIRCRAFT_CATALOG, getAircraftModel } from './aircraft';
import { SHIP_CATALOG, createShipConfig } from './ships';
import {
  AA_GUN_CATALOG,
  AAGunModelId,
  ARTILLERY_CATALOG,
  ArtilleryModelId,
  COASTAL_BATTERY_CATALOG,
  CoastalBatteryModelId,
  TANK_CATALOG,
  TankModelId,
} from './landUnits';
import {
  AMPHIBIOUS_SHIP_CATALOG,
  AmphibiousShipClassId,
  LANDING_CRAFT_CATALOG,
  LoadedCraftEntry,
  PACKED_CRAFT_BUNDLES,
} from './amphibiousUnits';

export type FactionPool = 'allies' | 'axis' | 'both';
export type AIDifficulty = 'easy' | 'normal' | 'hard' | 'ace';

export interface BattleEconomyConfig {
  budgetA: number;
  budgetB: number;
  deployTimeSec: number;
  allowedFactions: {
    teamA: FactionPool;
    teamB: FactionPool;
  };
  allowLandUnits: boolean;
  allowAirfields: boolean;
  allowedShipIdsA?: ShipClassId[];
  allowedShipIdsB?: ShipClassId[];
  allowedTankIdsA?: TankModelId[];
  allowedTankIdsB?: TankModelId[];
  allowedArtIdsA?: ArtilleryModelId[];
  allowedArtIdsB?: ArtilleryModelId[];
  allowedAAIdsA?: AAGunModelId[];
  allowedAAIdsB?: AAGunModelId[];
}

export interface DeployedShipEntry {
  id: string;
  classId: ShipClassId;
  x: number;
  z: number;
  heading: number;
  cost: number;
  hangarCapacity?: number;
  aircraftLoadout: AircraftLoadoutEntry[];
  activePackageId?: string;
  isPreset?: boolean;
  /** Free aircraft budget credit from sandbox-configured preset carrier loadout */
  presetAirCost?: number;
}

export type DeployableLandKind =
  | 'tank'
  | 'artillery'
  | 'infantry'
  | 'aa_fort'
  | 'pillbox'
  | 'at_bunker'
  | 'trench'
  | 'coastal_battery'
  | 'airfield';

export interface DeployedLandEntry {
  id: string;
  kind: DeployableLandKind;
  modelId?: string;
  weapon?: InfantryWeaponType;
  caliberMm?: number;
  label: string;
  x: number;
  z: number;
  heading: number;
  cost: number;
  hangarCapacity?: number;
  aircraftLoadout?: AircraftLoadoutEntry[];
  activePackageId?: string;
}

export interface DeployedAmphibShipEntry {
  id: string;
  classId: AmphibiousShipClassId;
  x: number;
  z: number;
  heading: number;
  cost: number;
  craftList: LoadedCraftEntry[];
}

export interface SideDeploymentPlan {
  ships: DeployedShipEntry[];
  landUnits: DeployedLandEntry[];
  amphibShips?: DeployedAmphibShipEntry[];
}

export interface AirWingPackageSpec {
  id: string;
  name: string;
  faction: 'allies' | 'axis' | 'both';
  target: 'carrier' | 'airfield' | 'both';
  entries: AircraftLoadoutEntry[];
}

// =========================================================================
// Faction Pools: Allies (同盟国) vs Axis (轴心国)
// =========================================================================
export const ALLIES_NATIONS = new Set(['美国', '英国', '苏联', '盟军']);
export const AXIS_NATIONS = new Set(['日本', '德国', '意大利']);

export function getShipFaction(classId: ShipClassId): 'allies' | 'axis' {
  const s = SHIP_CATALOG.find((x) => x.classId === classId);
  if (!s) return 'allies';
  return AXIS_NATIONS.has(s.nation) ? 'axis' : 'allies';
}

export function getAircraftFaction(modelId: AircraftModelId): 'allies' | 'axis' {
  const m = getAircraftModel(modelId);
  const nation = m.nation ?? '美国';
  return AXIS_NATIONS.has(nation) ? 'axis' : 'allies';
}

export function isNationAllowed(nation: string, pool: FactionPool): boolean {
  if (pool === 'both') return true;
  const isAxis = AXIS_NATIONS.has(nation);
  return pool === 'axis' ? isAxis : !isAxis;
}

export function getAllowedShipsForSide(eco: BattleEconomyConfig, fleet: FleetSide): ShipClassId[] {
  const explicit = fleet === 'teamA' ? eco.allowedShipIdsA : eco.allowedShipIdsB;
  if (explicit && explicit.length > 0) return explicit;
  const pool = eco.allowedFactions[fleet];
  return SHIP_CATALOG.filter((s) => isNationAllowed(s.nation, pool)).map((s) => s.classId);
}

export function getAllowedTanksForSide(eco: BattleEconomyConfig, fleet: FleetSide): TankModelId[] {
  const explicit = fleet === 'teamA' ? eco.allowedTankIdsA : eco.allowedTankIdsB;
  if (explicit && explicit.length > 0) return explicit;
  const pool = eco.allowedFactions[fleet];
  return (Object.values(TANK_CATALOG) as Array<(typeof TANK_CATALOG)[TankModelId]>)
    .filter((t) => isNationAllowed(t.nation, pool))
    .map((t) => t.id);
}

export function getAllowedArtilleryForSide(eco: BattleEconomyConfig, fleet: FleetSide): ArtilleryModelId[] {
  const explicit = fleet === 'teamA' ? eco.allowedArtIdsA : eco.allowedArtIdsB;
  if (explicit && explicit.length > 0) return explicit;
  const pool = eco.allowedFactions[fleet];
  return (Object.values(ARTILLERY_CATALOG) as Array<(typeof ARTILLERY_CATALOG)[ArtilleryModelId]>)
    .filter((a) => isNationAllowed(a.nation, pool))
    .map((a) => a.id);
}

export function getAllowedAAGunsForSide(eco: BattleEconomyConfig, fleet: FleetSide): AAGunModelId[] {
  const explicit = fleet === 'teamA' ? eco.allowedAAIdsA : eco.allowedAAIdsB;
  if (explicit && explicit.length > 0) return explicit;
  const pool = eco.allowedFactions[fleet];
  return (Object.values(AA_GUN_CATALOG) as Array<(typeof AA_GUN_CATALOG)[AAGunModelId]>)
    .filter((a) => isNationAllowed(a.nation, pool))
    .map((a) => a.id);
}

export function getAllowedCoastalBatteriesForSide(
  eco: BattleEconomyConfig,
  fleet: FleetSide
): CoastalBatteryModelId[] {
  const pool = eco.allowedFactions[fleet];
  return (Object.values(COASTAL_BATTERY_CATALOG) as Array<(typeof COASTAL_BATTERY_CATALOG)[CoastalBatteryModelId]>)
    .filter((b) => isNationAllowed(b.nation, pool))
    .map((b) => b.id);
}

export function getAllowedAircraftForSide(eco: BattleEconomyConfig, fleet: FleetSide): AircraftModelId[] {
  const pool = eco.allowedFactions[fleet];
  return AIRCRAFT_CATALOG.filter((a) => isNationAllowed(a.nation, pool)).map((a) => a.id);
}

// =========================================================================
// Balanced Strength-Based Unit Cost Tables
// =========================================================================
const SHIP_COST_TABLE: Record<ShipClassId, number> = {
  s100: 85,
  v25: 130,
  fletcher: 260,
  yukikaze: 270,
  shimakaze: 330,
  emden: 360,
  atlanta: 430,
  helena: 480,
  mogami: 580,
  tone: 590,
  prinz_eugen: 620,
  dreadnought: 690,
  iron_duke: 780,
  derfflinger: 810,
  kongo: 880,
  scharnhorst: 940,
  warspite: 960,
  kgv: 1120,
  vittorio_veneto: 1160,
  richelieu: 1180,
  hood: 1100,
  bismarck: 1280,
  iowa: 1380,
  yamato: 1560,
  // Carriers (hull cost only — stocked aircraft purchased separately!)
  soryu: 760,
  hiryu: 790,
  illustrious: 860,
  yorktown: 880,
  hornet: 890,
  enterprise: 920,
  kaga: 900,
  akagi: 930,
  shokaku: 960,
  essex: 1080,
};

const CAT_FALLBACK_COST: Record<ShipCategory, number> = {
  TB: 110,
  DD: 280,
  CL: 440,
  CA: 600,
  BC: 900,
  BB: 1200,
  CV: 900,
};

export function getShipCost(classId: ShipClassId): number {
  const direct = SHIP_COST_TABLE[classId];
  if (direct) return direct;
  const meta = SHIP_CATALOG.find((s) => s.classId === classId);
  return meta ? CAT_FALLBACK_COST[meta.category] : 500;
}

export function getAircraftCost(modelId: AircraftModelId): number {
  const m = getAircraftModel(modelId);
  if (m.role === 'fighter') return Math.round(18 + (m.speed > 185 ? 6 : m.speed > 165 ? 3 : 0));
  if (m.role === 'dive_bomber') return Math.round(22 + (m.bombDamage ?? 0.6) * 10);
  return Math.round(26 + (m.torpDamage ?? 1.2) * 8);
}

export function getLoadoutCost(entries?: AircraftLoadoutEntry[]): number {
  if (!entries || entries.length === 0) return 0;
  let total = 0;
  for (const e of entries) {
    if (e.count > 0) total += getAircraftCost(e.modelId) * e.count;
  }
  return total;
}

export function getTankCost(modelId: string | undefined): number {
  if (modelId && modelId in TANK_CATALOG) {
    const t = TANK_CATALOG[modelId as TankModelId];
    return Math.round(t.frontArmorMm * 2.1 + t.penetrationMm * 1.1 + t.speed * 1.6);
  }
  return 240;
}

export function getArtilleryCost(modelId: string | undefined): number {
  if (modelId && modelId in ARTILLERY_CATALOG) {
    const a = ARTILLERY_CATALOG[modelId as ArtilleryModelId];
    return Math.round(a.caliberMm * 1.3 + a.range * 0.055 + a.penetrationMm * 0.45);
  }
  return 220;
}

export function getAAGunCost(modelId: string | undefined): number {
  if (modelId && modelId in AA_GUN_CATALOG) {
    const a = AA_GUN_CATALOG[modelId as AAGunModelId];
    return Math.round(65 + a.range * 0.08 + a.burstCount * 22 + a.caliberMm * 0.55);
  }
  return 180;
}

export function getInfantryCost(weapon: InfantryWeaponType = 'mg'): number {
  if (weapon === 'flamethrower') return 130;
  if (weapon === 'mortar') return 120;
  if (weapon === 'grenade') return 95;
  return 85;
}

export const TRENCH_COST_PER_METER = 1.2;

export function getTrenchLineCost(lengthMeters: number): number {
  return Math.max(5, Math.round(Math.max(0, lengthMeters) * TRENCH_COST_PER_METER));
}

export function getFortCost(type: FortificationType, aaModelId?: string): number {
  if (type === 'trench') return 65;
  if (type === 'pillbox') return 110;
  if (type === 'at_bunker') return 165;
  return getAAGunCost(aaModelId);
}

export function getCoastalBatteryCost(caliberOrModelId: number | CoastalBatteryModelId = 203): number {
  if (typeof caliberOrModelId === 'string' && caliberOrModelId in COASTAL_BATTERY_CATALOG) {
    return COASTAL_BATTERY_CATALOG[caliberOrModelId as CoastalBatteryModelId].cost;
  }
  const cal = Number(caliberOrModelId) || 203;
  if (cal >= 400) return 880;
  if (cal >= 305) return 650;
  if (cal >= 203) return 480;
  return 360;
}

export const AIRFIELD_BASE_COST = 520;
export const DEFAULT_AIRFIELD_CAPACITY = 36;

export function getCarrierHangarCapacity(classId: ShipClassId): number {
  const cfg = createShipConfig(classId, 'teamA', 0);
  if (!cfg.airWing) return 0;
  const aw = cfg.airWing;
  const d = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
  const t = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - d);
  const f = aw.fighterReserve ?? 0;
  return Math.max(12, f + d + t);
}

export function getDefaultCarrierLoadout(classId: ShipClassId): AircraftLoadoutEntry[] {
  const cfg = createShipConfig(classId, 'teamA', 0);
  if (!cfg.airWing) return [];
  const aw = cfg.airWing;
  const f = aw.fighterReserve ?? 0;
  const d = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
  const t = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - d);
  const fId: AircraftModelId = aw.fighterModelId ?? (cfg.nation === '日本' ? 'a6m2' : cfg.nation === '英国' ? 'seafire' : 'f6f');
  const dId: AircraftModelId = aw.diveBomberModelId ?? (cfg.nation === '日本' ? 'd3a' : cfg.nation === '英国' ? 'barracuda' : 'sbd');
  const tId: AircraftModelId = aw.torpBomberModelId ?? (cfg.nation === '日本' ? 'b5n' : cfg.nation === '英国' ? 'swordfish' : 'tbf');
  const out: AircraftLoadoutEntry[] = [];
  if (f > 0) out.push({ modelId: fId, count: f });
  if (d > 0) out.push({ modelId: dId, count: d });
  if (t > 0) out.push({ modelId: tId, count: t });
  return out;
}

export function getLoadoutTotalCount(entries?: AircraftLoadoutEntry[]): number {
  if (!entries || entries.length === 0) return 0;
  let total = 0;
  for (const e of entries) {
    if (e.count > 0) total += Math.round(e.count);
  }
  return total;
}

export function clampLoadoutToCapacity(
  entries: AircraftLoadoutEntry[],
  capacity: number
): AircraftLoadoutEntry[] {
  let rem = Math.max(0, Math.round(capacity));
  const out: AircraftLoadoutEntry[] = [];
  for (const e of entries) {
    if (rem <= 0) break;
    const take = Math.min(Math.max(0, Math.round(e.count)), rem);
    if (take > 0) {
      out.push({ modelId: e.modelId, count: take });
      rem -= take;
    }
  }
  return out;
}

export function getCraftEntryCost(entry: LoadedCraftEntry): number {
  const base = LANDING_CRAFT_CATALOG[entry.craftId].emptyCost;
  let cargoCost = 0;
  for (const c of entry.cargo) {
    if (c.kind === 'tank') cargoCost += getTankCost(c.modelId);
    else if (c.kind === 'artillery') cargoCost += getArtilleryCost(c.modelId);
    else cargoCost += getInfantryCost(c.weapon);
  }
  return base + cargoCost;
}

export function getSidePlanCost(plan: SideDeploymentPlan): number {
  let sum = 0;
  for (const s of plan.ships) {
    sum += s.cost + Math.max(0, getLoadoutCost(s.aircraftLoadout) - (s.presetAirCost ?? 0));
  }
  for (const l of plan.landUnits) {
    sum += l.cost + getLoadoutCost(l.aircraftLoadout);
  }
  for (const a of plan.amphibShips ?? []) {
    sum += (a.cost || AMPHIBIOUS_SHIP_CATALOG[a.classId].cost);
    for (const c of a.craftList) sum += getCraftEntryCost(c);
  }
  return sum;
}

// =========================================================================
// Historical One-Click Air Wing Packages (历史编队套餐)
// =========================================================================
export const AIR_WING_PACKAGES: AirWingPackageSpec[] = [
  {
    id: 'usn_midway_cv',
    name: '美军中途岛联队 (72架)',
    faction: 'allies',
    target: 'carrier',
    entries: [
      { modelId: 'f4f', count: 24 },
      { modelId: 'sbd', count: 30 },
      { modelId: 'tbf', count: 18 },
    ],
  },
  {
    id: 'usn_late_cv',
    name: '美军埃塞克斯联队 (82架)',
    faction: 'allies',
    target: 'carrier',
    entries: [
      { modelId: 'f6f', count: 28 },
      { modelId: 'sb2c', count: 36 },
      { modelId: 'tbf', count: 18 },
    ],
  },
  {
    id: 'rn_armored_cv',
    name: '英军光辉级航空队 (48架)',
    faction: 'allies',
    target: 'carrier',
    entries: [
      { modelId: 'seafire', count: 18 },
      { modelId: 'barracuda', count: 15 },
      { modelId: 'swordfish', count: 15 },
    ],
  },
  {
    id: 'ijn_kido_butai',
    name: '日军一航战攻击队 (69架)',
    faction: 'axis',
    target: 'carrier',
    entries: [
      { modelId: 'a6m2', count: 21 },
      { modelId: 'd3a', count: 27 },
      { modelId: 'b5n', count: 21 },
    ],
  },
  {
    id: 'ijn_late_cv',
    name: '日军精锐航空队 (66架)',
    faction: 'axis',
    target: 'carrier',
    entries: [
      { modelId: 'a6m5', count: 21 },
      { modelId: 'd4y', count: 24 },
      { modelId: 'b6n', count: 21 },
    ],
  },
  {
    id: 'af_allies_std',
    name: '同盟国机场中队 (46架)',
    faction: 'allies',
    target: 'airfield',
    entries: [
      { modelId: 'f4f', count: 16 },
      { modelId: 'sbd', count: 18 },
      { modelId: 'tbf', count: 12 },
    ],
  },
  {
    id: 'af_axis_std',
    name: '轴心国机场中队 (46架)',
    faction: 'axis',
    target: 'airfield',
    entries: [
      { modelId: 'a6m5', count: 16 },
      { modelId: 'd4y', count: 18 },
      { modelId: 'b6n', count: 12 },
    ],
  },
  {
    id: 'patrol_light_allies',
    name: '轻型巡逻编队 (24架)',
    faction: 'allies',
    target: 'both',
    entries: [
      { modelId: 'f4f', count: 12 },
      { modelId: 'sbd', count: 12 },
    ],
  },
  {
    id: 'patrol_light_axis',
    name: '轻型巡逻编队 (24架)',
    faction: 'axis',
    target: 'both',
    entries: [
      { modelId: 'a6m2', count: 12 },
      { modelId: 'd3a', count: 12 },
    ],
  },
];

// =========================================================================
// Default Economy Configs per Map (balanced budgets & faction separation!)
// =========================================================================
export const DEFAULT_MAP_ECONOMY: Record<string, BattleEconomyConfig> = {
  open_ocean: {
    budgetA: 4600,
    budgetB: 4600,
    deployTimeSec: 90,
    allowedFactions: { teamA: 'allies', teamB: 'axis' },
    allowLandUnits: false,
    allowAirfields: false,
  },
  midway: {
    budgetA: 7600,
    budgetB: 7600,
    deployTimeSec: 120,
    allowedFactions: { teamA: 'allies', teamB: 'axis' },
    allowLandUnits: true,
    allowAirfields: true,
  },
  iwo_jima: {
    budgetA: 10500,
    budgetB: 8200,
    deployTimeSec: 150,
    allowedFactions: { teamA: 'allies', teamB: 'axis' },
    allowLandUnits: true,
    allowAirfields: true,
  },
  archipelago: {
    budgetA: 8800,
    budgetB: 8800,
    deployTimeSec: 120,
    allowedFactions: { teamA: 'allies', teamB: 'axis' },
    allowLandUnits: true,
    allowAirfields: true,
  },
  strait_fortress: {
    budgetA: 9200,
    budgetB: 9200,
    deployTimeSec: 120,
    allowedFactions: { teamA: 'allies', teamB: 'axis' },
    allowLandUnits: true,
    allowAirfields: true,
  },
  sandbox: {
    budgetA: 6000,
    budgetB: 6000,
    deployTimeSec: 120,
    allowedFactions: { teamA: 'both', teamB: 'both' },
    allowLandUnits: true,
    allowAirfields: true,
  },
};

export function getEconomyForMap(mapCfg: MapConfig): BattleEconomyConfig {
  if (mapCfg.economy) {
    return {
      ...mapCfg.economy,
      allowedFactions: { ...mapCfg.economy.allowedFactions },
    };
  }
  const base = DEFAULT_MAP_ECONOMY[mapCfg.id] ?? DEFAULT_MAP_ECONOMY.sandbox;
  return {
    ...base,
    allowedFactions: { ...base.allowedFactions },
    allowLandUnits: mapCfg.isAmphibious && mapCfg.islands.length > 0 ? base.allowLandUnits : false,
    allowAirfields: mapCfg.isAmphibious && mapCfg.islands.length > 0 ? base.allowAirfields : false,
  };
}

// =========================================================================
// PVE AI Auto-Deployer (spends budget strictly on valid sea/land terrain!)
// =========================================================================
export function generateAIDeployment(
  fleet: FleetSide,
  mapCfg: MapConfig,
  eco: BattleEconomyConfig,
  getTerrainHeight: (x: number, z: number) => number,
  zoneBox: { minX: number; maxX: number; minZ: number; maxZ: number } | null,
  difficulty: AIDifficulty = 'normal',
  enemyHasFlags = false
): SideDeploymentPlan {
  const rawBudget = fleet === 'teamA' ? eco.budgetA : eco.budgetB;
  const spendRatio =
    difficulty === 'easy' ? 0.62 : difficulty === 'normal' ? 0.85 : difficulty === 'hard' ? 0.96 : 1.0;
  let budget = Math.round(rawBudget * spendRatio);
  const ships: DeployedShipEntry[] = [];
  const landUnits: DeployedLandEntry[] = [];
  const amphibShips: DeployedAmphibShipEntry[] = [];
  let seq = 1;

  const isSmart = difficulty === 'hard' || difficulty === 'ace';
  const isAce = difficulty === 'ace';
  const enemyFleet: FleetSide = fleet === 'teamA' ? 'teamB' : 'teamA';
  const enemyAnchorX =
    enemyFleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.x ?? -1600 : mapCfg.fleetSpawns?.teamB?.x ?? 1600;
  const enemyAnchorZ =
    enemyFleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.z ?? 0 : mapCfg.fleetSpawns?.teamB?.z ?? 0;

  const insideZone = (x: number, z: number, margin = 40): boolean => {
    if (!zoneBox) return true;
    return (
      x >= zoneBox.minX + margin &&
      x <= zoneBox.maxX - margin &&
      z >= zoneBox.minZ + margin &&
      z <= zoneBox.maxZ - margin
    );
  };

  // Pre-include sandbox preset ships belonging to this side (free, exact positions & sandbox carrier hangar!)
  const pool = eco.allowedFactions[fleet];
  for (const ps of mapCfg.presetShips ?? []) {
    if (ps.fleet !== fleet) continue;
    const meta = SHIP_CATALOG.find((s) => s.classId === ps.classId);
    const cvCap = meta?.category === 'CV' ? getCarrierHangarCapacity(ps.classId) : 0;
    let pkgEntries: AircraftLoadoutEntry[] = [];
    let presetAirCost = 0;
    if (meta?.category === 'CV') {
      if (ps.aircraftLoadout !== undefined) {
        pkgEntries = clampLoadoutToCapacity(ps.aircraftLoadout, cvCap);
        presetAirCost = getLoadoutCost(pkgEntries);
      } else if (budget >= 600) {
        const pkg = AIR_WING_PACKAGES.find(
          (p) => p.target === 'carrier' && (pool === 'both' || p.faction === pool) && getLoadoutCost(p.entries) <= budget
        );
        if (pkg) {
          pkgEntries = clampLoadoutToCapacity(pkg.entries, cvCap);
          budget -= getLoadoutCost(pkgEntries);
        }
      }
    }
    ships.push({
      id: `ai-preset-${seq++}`,
      classId: ps.classId,
      x: ps.x,
      z: ps.z,
      heading: ps.heading,
      cost: 0,
      hangarCapacity: cvCap > 0 ? cvCap : undefined,
      aircraftLoadout: pkgEntries,
      isPreset: true,
      presetAirCost,
    });
  }

  // Smart sea placement: rear = deep back for CVs, front = forward battle line for BBs/CAs, flank = amphib staging
  const findSeaSpot = (
    prefX: number,
    prefZ: number,
    role: 'front' | 'rear' | 'flank' | 'any' = 'any'
  ): { x: number; z: number } => {
    const cx = zoneBox ? (zoneBox.minX + zoneBox.maxX) * 0.5 : prefX;
    const cz = zoneBox ? (zoneBox.minZ + zoneBox.maxZ) * 0.5 : prefZ;
    const w = zoneBox ? Math.max(240, zoneBox.maxX - zoneBox.minX - 240) : 900;
    const d = zoneBox ? Math.max(240, zoneBox.maxZ - zoneBox.minZ - 240) : 1400;
    const enemySign = Math.sign(enemyAnchorX - cx) || (fleet === 'teamA' ? 1 : -1);

    let targetX = cx;
    let spanX = w;
    if (isSmart && role === 'front') {
      targetX = cx + enemySign * w * 0.28;
      spanX = w * 0.35;
    } else if (isSmart && role === 'rear') {
      targetX = cx - enemySign * w * 0.32;
      spanX = w * 0.3;
    } else if (isSmart && role === 'flank') {
      targetX = cx + enemySign * w * 0.22;
      spanX = w * 0.38;
    }

    const occupied = [
      ...ships.map((s) => ({ x: s.x, z: s.z })),
      ...amphibShips.map((a) => ({ x: a.x, z: a.z })),
    ];
    for (let attempt = 0; attempt < 70; attempt++) {
      const rx = targetX + (Math.random() - 0.5) * spanX;
      const rz = cz + (Math.random() - 0.5) * d * (role === 'flank' ? 0.85 : 0.72);
      const x = zoneBox ? Math.max(zoneBox.minX + 100, Math.min(zoneBox.maxX - 100, rx)) : rx;
      const z = zoneBox ? Math.max(zoneBox.minZ + 100, Math.min(zoneBox.maxZ - 100, rz)) : rz;
      if (getTerrainHeight(x, z) < -0.5) {
        const tooClose = occupied.some((s) => Math.hypot(s.x - x, s.z - z) < 230);
        if (!tooClose) return { x: Math.round(x), z: Math.round(z) };
      }
    }
    const fx = zoneBox ? Math.max(zoneBox.minX + 100, Math.min(zoneBox.maxX - 100, cx)) : prefX;
    const fz = zoneBox ? Math.max(zoneBox.minZ + 100, Math.min(zoneBox.maxZ - 100, cz)) : prefZ;
    return { x: Math.round(fx), z: Math.round(fz) };
  };

  // Smart land placement: high ground facing enemy for batteries, near capture points for bunkers/tanks/AA
  const findLandSpot = (
    island: MapConfig['islands'][number],
    prefer: 'high_seaward' | 'near_flag' | 'any' = 'any'
  ): { x: number; z: number } | null => {
    let best: { x: number; z: number; score: number } | null = null;
    const cps = island.capturePoints ?? [];
    for (let attempt = 0; attempt < 65; attempt++) {
      const a = Math.random() * Math.PI * 2;
      const r = 40 + Math.random() * Math.min(580, island.avoidRadius * 0.68);
      const x = island.x + Math.cos(a) * r;
      const z = island.z + Math.sin(a) * r;
      if (!insideZone(x, z, 30)) continue;
      const h = getTerrainHeight(x, z);
      if (h < 2.0) continue;
      const tooClose = landUnits.some((u) => Math.hypot(u.x - x, u.z - z) < 68);
      if (tooClose) continue;
      if (!isSmart || prefer === 'any') return { x: Math.round(x), z: Math.round(z) };

      let score = 0;
      if (prefer === 'high_seaward') {
        const distEnemy = Math.hypot(x - enemyAnchorX, z - enemyAnchorZ);
        score = h * 4 - distEnemy * 0.08;
      } else if (prefer === 'near_flag' && cps.length > 0) {
        const minCpDist = Math.min(...cps.map((cp) => Math.hypot(x - cp.x, z - cp.z)));
        score = -minCpDist;
      }
      if (!best || score > best.score) best = { x: Math.round(x), z: Math.round(z), score };
    }
    return best ? { x: best.x, z: best.z } : null;
  };

  const allowedShips = getAllowedShipsForSide(eco, fleet);
  const shipMeta = (id: ShipClassId) => SHIP_CATALOG.find((s) => s.classId === id)!;
  const pickShip = (cats: ShipCategory[], preferExpensive = false): ShipClassId | null => {
    const cands = allowedShips.filter((id) => cats.includes(shipMeta(id)?.category) && getShipCost(id) <= budget);
    if (cands.length === 0) return null;
    if (preferExpensive) {
      cands.sort((a, b) => getShipCost(b) - getShipCost(a));
      return cands[Math.floor(Math.random() * Math.min(2, cands.length))];
    }
    return cands[Math.floor(Math.random() * cands.length)];
  };

  const baseAnchorX = fleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.x ?? -1600 : mapCfg.fleetSpawns?.teamB?.x ?? 1600;
  const baseAnchorZ = fleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.z ?? 0 : mapCfg.fleetSpawns?.teamB?.z ?? 0;
  const defaultHeading = fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5;

  // 1. Deploy amphibious assault force when enemy owns islands / capture points!
  if (enemyHasFlags && budget >= 900) {
    const amphibBudgetCap = budget * (difficulty === 'easy' ? 0.16 : difficulty === 'normal' ? 0.24 : difficulty === 'hard' ? 0.29 : 0.32);
    let spentAmphib = 0;
    const maxAmphibShips = difficulty === 'easy' ? 1 : difficulty === 'normal' ? 2 : difficulty === 'hard' ? 2 : 3;
    const shipOrder: AmphibiousShipClassId[] = isSmart
      ? ['lsd_dock', 'lst_tank', 'apa_transport']
      : ['apa_transport', 'lst_tank'];

    for (let k = 0; k < maxAmphibShips; k++) {
      const cid = shipOrder[k % shipOrder.length];
      const sp = AMPHIBIOUS_SHIP_CATALOG[cid];
      if (spentAmphib + sp.cost + 260 > amphibBudgetCap || sp.cost + 260 > budget) break;
      const pt = findSeaSpot(baseAnchorX, baseAnchorZ, 'flank');
      const craftList: LoadedCraftEntry[] = [];
      budget -= sp.cost;
      spentAmphib += sp.cost;

      // Pack landing craft (mix of heavy tank craft on LSD/LST + infantry assault craft)
      const tankBundles = PACKED_CRAFT_BUNDLES.filter((b) => b.requiresTankCarrier && sp.canCarryTanks);
      const infBundles = PACKED_CRAFT_BUNDLES.filter((b) => !b.requiresTankCarrier);
      const targetCraft = Math.min(sp.maxCraftSlots, difficulty === 'easy' ? 2 : difficulty === 'normal' ? 3 : isAce ? 5 : 4);
      for (let c = 0; c < targetCraft; c++) {
        const useTank = sp.canCarryTanks && tankBundles.length > 0 && (c % 2 === 0);
        const poolB = useTank ? tankBundles : infBundles;
        const b = poolB[c % poolB.length];
        if (!b || spentAmphib + b.cost > amphibBudgetCap || b.cost > budget) break;
        craftList.push({
          id: `ai-lc-${seq++}`,
          craftId: b.craftId,
          label: b.nameCn,
          cargo: b.cargo.map((x) => ({ ...x })),
        });
        budget -= b.cost;
        spentAmphib += b.cost;
      }

      if (craftList.length > 0) {
        amphibShips.push({
          id: `ai-as-${seq++}`,
          classId: cid,
          x: pt.x,
          z: pt.z,
          heading: Math.atan2(enemyAnchorX - pt.x, enemyAnchorZ - pt.z),
          cost: sp.cost,
          craftList,
        });
      }
    }
  }

  // 2. Deploy land defenses if map supports land units & side owns an island inside deploy zone
  const ownIslands = mapCfg.islands.filter((isl) => isl.owner === fleet || (isl.capturePoints ?? []).some((cp) => cp.initialOwner === fleet));
  if (eco.allowLandUnits && ownIslands.length > 0) {
    const landBudgetCap = budget * (isAce ? 0.44 : isSmart ? 0.40 : 0.36);
    let spentLand = 0;

    for (const isl of ownIslands.slice(0, isSmart ? 2 : 1)) {
      if (spentLand >= landBudgetCap) break;

      // Airfield + aircraft package
      if (eco.allowAirfields && spentLand + AIRFIELD_BASE_COST + 480 <= landBudgetCap) {
        const pt = findLandSpot(isl, 'near_flag');
        if (pt) {
          const pkgs = AIR_WING_PACKAGES.filter(
            (p) => (p.target === 'airfield' || p.target === 'both') && isNationAllowed(p.faction === 'axis' ? '日本' : '美国', pool)
          );
          const pkg = isSmart ? pkgs[0] : pkgs[pkgs.length - 1];
          const cappedEntries = pkg ? clampLoadoutToCapacity(pkg.entries, DEFAULT_AIRFIELD_CAPACITY) : [];
          const airCost = getLoadoutCost(cappedEntries);
          if (spentLand + AIRFIELD_BASE_COST + airCost <= landBudgetCap && AIRFIELD_BASE_COST + airCost <= budget) {
            landUnits.push({
              id: `ai-l-${seq++}`,
              kind: 'airfield',
              label: '野战机场',
              x: pt.x,
              z: pt.z,
              heading: 0,
              cost: AIRFIELD_BASE_COST,
              hangarCapacity: DEFAULT_AIRFIELD_CAPACITY,
              aircraftLoadout: cappedEntries,
            });
            budget -= AIRFIELD_BASE_COST + airCost;
            spentLand += AIRFIELD_BASE_COST + airCost;
          }
        }
      }

      // Coastal batteries (oriented directly toward enemy approach!)
      const allowedCBs = getAllowedCoastalBatteriesForSide(eco, fleet);
      const cbCount = difficulty === 'easy' ? 1 : difficulty === 'normal' ? 1 : difficulty === 'hard' ? 2 : 3;
      const sortedCBs = [...allowedCBs].sort((a, b) =>
        isSmart ? COASTAL_BATTERY_CATALOG[b].cost - COASTAL_BATTERY_CATALOG[a].cost : COASTAL_BATTERY_CATALOG[a].cost - COASTAL_BATTERY_CATALOG[b].cost
      );
      for (let i = 0; i < cbCount && sortedCBs.length > 0; i++) {
        const chosenCbId =
          sortedCBs.find((id) => COASTAL_BATTERY_CATALOG[id].cost <= Math.min(landBudgetCap - spentLand, budget)) ?? null;
        if (!chosenCbId) break;
        const cbSpec = COASTAL_BATTERY_CATALOG[chosenCbId];
        const pt = findLandSpot(isl, 'high_seaward');
        if (!pt) break;
        landUnits.push({
          id: `ai-l-${seq++}`,
          kind: 'coastal_battery',
          modelId: cbSpec.id,
          caliberMm: cbSpec.caliberMm,
          label: cbSpec.nameCn,
          x: pt.x,
          z: pt.z,
          heading: Math.atan2(enemyAnchorX - pt.x, enemyAnchorZ - pt.z),
          cost: cbSpec.cost,
        });
        budget -= cbSpec.cost;
        spentLand += cbSpec.cost;
      }

      // AA guns
      const allowedAA = getAllowedAAGunsForSide(eco, fleet);
      const aaCount = isAce ? 3 : isSmart ? 2 : 1;
      for (let i = 0; i < aaCount && allowedAA.length > 0; i++) {
        const aaId = allowedAA[i % allowedAA.length];
        const cost = getAAGunCost(aaId);
        if (spentLand + cost > landBudgetCap || cost > budget) break;
        const pt = findLandSpot(isl, 'near_flag');
        if (!pt) break;
        landUnits.push({
          id: `ai-l-${seq++}`,
          kind: 'aa_fort',
          modelId: aaId,
          label: AA_GUN_CATALOG[aaId].nameCn,
          x: pt.x,
          z: pt.z,
          heading: 0,
          cost,
        });
        budget -= cost;
        spentLand += cost;
      }

      // Fortifications (pillbox / AT bunker facing enemy) on Hard & Ace
      if (isSmart) {
        const fortKinds: Array<'at_bunker' | 'pillbox'> = isAce ? ['at_bunker', 'pillbox', 'pillbox'] : ['at_bunker', 'pillbox'];
        for (const fk of fortKinds) {
          const cost = getFortCost(fk);
          if (spentLand + cost > landBudgetCap || cost > budget) break;
          const pt = findLandSpot(isl, 'near_flag');
          if (!pt) break;
          landUnits.push({
            id: `ai-l-${seq++}`,
            kind: fk,
            label: fk === 'at_bunker' ? '反坦克碉堡' : '机枪碉堡',
            x: pt.x,
            z: pt.z,
            heading: Math.atan2(enemyAnchorX - pt.x, enemyAnchorZ - pt.z),
            cost,
          });
          budget -= cost;
          spentLand += cost;
        }
      }

      // Tanks & Artillery
      const allowedTanks = getAllowedTanksForSide(eco, fleet);
      const tankCount = isAce ? 4 : isSmart ? 3 : 2;
      for (let i = 0; i < tankCount && allowedTanks.length > 0; i++) {
        const tId = allowedTanks[i % allowedTanks.length];
        const cost = getTankCost(tId);
        if (spentLand + cost > landBudgetCap || cost > budget) break;
        const pt = findLandSpot(isl, 'near_flag');
        if (!pt) break;
        landUnits.push({
          id: `ai-l-${seq++}`,
          kind: 'tank',
          modelId: tId,
          label: TANK_CATALOG[tId].nameCn,
          x: pt.x,
          z: pt.z,
          heading: defaultHeading,
          cost,
        });
        budget -= cost;
        spentLand += cost;
      }

      const allowedArt = getAllowedArtilleryForSide(eco, fleet);
      const artCount = isAce ? 2 : 1;
      for (let i = 0; i < artCount && allowedArt.length > 0; i++) {
        const aId = allowedArt[i % allowedArt.length];
        const cost = getArtilleryCost(aId);
        if (spentLand + cost > landBudgetCap || cost > budget) break;
        const pt = findLandSpot(isl, 'high_seaward');
        if (!pt) break;
        landUnits.push({
          id: `ai-l-${seq++}`,
          kind: 'artillery',
          modelId: aId,
          label: ARTILLERY_CATALOG[aId].nameCn,
          x: pt.x,
          z: pt.z,
          heading: defaultHeading,
          cost,
        });
        budget -= cost;
        spentLand += cost;
      }
    }
  }

  // 3. Spend remaining budget on Naval Fleet (scaled by difficulty so Hard/Ace spend nearly 100%!)
  const maxTotalShips = difficulty === 'easy' ? 4 : difficulty === 'normal' ? 6 : difficulty === 'hard' ? 8 : 10;
  const addShip = (id: ShipClassId, withPkg = false): boolean => {
    const meta = shipMeta(id);
    const hullCost = getShipCost(id);
    let pkgEntries: AircraftLoadoutEntry[] = [];
    let airCost = 0;
    if (withPkg) {
      const pkgs = AIR_WING_PACKAGES.filter(
        (p) => p.target === 'carrier' && (pool === 'both' || p.faction === pool)
      ).sort((a, b) => (isSmart ? getLoadoutCost(b.entries) - getLoadoutCost(a.entries) : getLoadoutCost(a.entries) - getLoadoutCost(b.entries)));
      const pkg = pkgs.find((p) => hullCost + getLoadoutCost(p.entries) <= budget);
      if (pkg) {
        pkgEntries = pkg.entries.map((e) => ({ ...e }));
        airCost = getLoadoutCost(pkg.entries);
      }
    }
    if (hullCost + airCost > budget) return false;
    const role = meta?.category === 'CV' ? 'rear' : meta?.category === 'BB' || meta?.category === 'BC' ? 'front' : 'any';
    const pt = findSeaSpot(baseAnchorX, baseAnchorZ, role);
    ships.push({
      id: `ai-s-${seq++}`,
      classId: id,
      x: pt.x,
      z: pt.z,
      heading: Math.atan2(enemyAnchorX - pt.x, enemyAnchorZ - pt.z),
      cost: hullCost,
      aircraftLoadout: pkgEntries,
    });
    budget -= hullCost + airCost;
    return true;
  };

  if (budget >= 1800 && ships.length < maxTotalShips) {
    const cv = pickShip(['CV'], isSmart);
    if (cv) addShip(cv, true);
  }
  if (isAce && budget >= 3600 && ships.length < maxTotalShips) {
    const cv2 = pickShip(['CV'], true);
    if (cv2) addShip(cv2, true);
  }
  const bbCount = isAce ? 3 : isSmart ? 2 : 1;
  for (let i = 0; i < bbCount && ships.length < maxTotalShips; i++) {
    const bb = pickShip(['BB', 'BC'], isSmart);
    if (!bb || !addShip(bb)) break;
  }
  for (let k = 0; k < 5 && ships.length < maxTotalShips; k++) {
    const next = pickShip(k < 2 ? ['CA', 'CL'] : ['DD', 'TB'], isSmart);
    if (!next || !addShip(next)) break;
  }
  // Exhaust remaining budget on Hard/Ace with ships or defending infantry
  while (ships.length < maxTotalShips && budget >= 130) {
    const filler = pickShip(['BB', 'BC', 'CA', 'CL', 'DD', 'TB'], isSmart);
    if (!filler || !addShip(filler)) break;
  }
  if (isSmart && eco.allowLandUnits && ownIslands.length > 0) {
    const isl0 = ownIslands[0];
    while (budget >= getInfantryCost('mg') && landUnits.length < 28) {
      const pt = findLandSpot(isl0, 'near_flag');
      if (!pt) break;
      const w: InfantryWeaponType = landUnits.length % 3 === 0 ? 'mortar' : landUnits.length % 2 === 0 ? 'flamethrower' : 'mg';
      const c = getInfantryCost(w);
      if (c > budget) break;
      landUnits.push({
        id: `ai-l-${seq++}`,
        kind: 'infantry',
        weapon: w,
        label: w === 'mortar' ? '迫击炮班' : w === 'flamethrower' ? '喷火工兵班' : '重机枪班',
        x: pt.x,
        z: pt.z,
        heading: defaultHeading,
        cost: c,
      });
      budget -= c;
    }
  }

  return { ships, landUnits, amphibShips };
}
