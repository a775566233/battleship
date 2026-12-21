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
import { SHIP_CATALOG } from './ships';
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
} from './amphibiousUnits';

export type FactionPool = 'allies' | 'axis' | 'both';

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
  aircraftLoadout: AircraftLoadoutEntry[];
  activePackageId?: string;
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
    sum += s.cost + getLoadoutCost(s.aircraftLoadout);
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
  zoneBox: { minX: number; maxX: number; minZ: number; maxZ: number } | null
): SideDeploymentPlan {
  let budget = fleet === 'teamA' ? eco.budgetA : eco.budgetB;
  const ships: DeployedShipEntry[] = [];
  const landUnits: DeployedLandEntry[] = [];
  let seq = 1;

  const insideZone = (x: number, z: number, margin = 40): boolean => {
    if (!zoneBox) return true;
    return (
      x >= zoneBox.minX + margin &&
      x <= zoneBox.maxX - margin &&
      z >= zoneBox.minZ + margin &&
      z <= zoneBox.maxZ - margin
    );
  };

  const findSeaSpot = (prefX: number, prefZ: number): { x: number; z: number } => {
    const cx = zoneBox ? (zoneBox.minX + zoneBox.maxX) * 0.5 : prefX;
    const cz = zoneBox ? (zoneBox.minZ + zoneBox.maxZ) * 0.5 : prefZ;
    const spanX = zoneBox ? Math.max(200, zoneBox.maxX - zoneBox.minX - 240) : 900;
    const spanZ = zoneBox ? Math.max(200, zoneBox.maxZ - zoneBox.minZ - 240) : 1400;
    for (let attempt = 0; attempt < 60; attempt++) {
      const rx = cx + (Math.random() - 0.5) * spanX;
      const rz = cz + (Math.random() - 0.5) * spanZ;
      const x = zoneBox ? Math.max(zoneBox.minX + 100, Math.min(zoneBox.maxX - 100, rx)) : rx;
      const z = zoneBox ? Math.max(zoneBox.minZ + 100, Math.min(zoneBox.maxZ - 100, rz)) : rz;
      if (getTerrainHeight(x, z) < 0.2) {
        const tooClose = ships.some((s) => Math.hypot(s.x - x, s.z - z) < 240);
        if (!tooClose) return { x: Math.round(x), z: Math.round(z) };
      }
    }
    const fx = zoneBox ? Math.max(zoneBox.minX + 100, Math.min(zoneBox.maxX - 100, cx)) : prefX;
    const fz = zoneBox ? Math.max(zoneBox.minZ + 100, Math.min(zoneBox.maxZ - 100, cz)) : prefZ;
    return { x: Math.round(fx), z: Math.round(fz) };
  };

  const findLandSpot = (island: MapConfig['islands'][number]): { x: number; z: number } | null => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const a = Math.random() * Math.PI * 2;
      const r = 40 + Math.random() * Math.min(520, island.avoidRadius * 0.6);
      const x = island.x + Math.cos(a) * r;
      const z = island.z + Math.sin(a) * r;
      if (!insideZone(x, z, 30)) continue;
      if (getTerrainHeight(x, z) >= 2.0) {
        const tooClose = landUnits.some((u) => Math.hypot(u.x - x, u.z - z) < 75);
        if (!tooClose) return { x: Math.round(x), z: Math.round(z) };
      }
    }
    return null;
  };

  const allowedShips = getAllowedShipsForSide(eco, fleet);
  const shipMeta = (id: ShipClassId) => SHIP_CATALOG.find((s) => s.classId === id)!;
  const pickShip = (cats: ShipCategory[]): ShipClassId | null => {
    const cands = allowedShips.filter((id) => cats.includes(shipMeta(id)?.category) && getShipCost(id) <= budget);
    if (cands.length === 0) return null;
    return cands[Math.floor(Math.random() * cands.length)];
  };

  const baseAnchorX = fleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.x ?? -1600 : mapCfg.fleetSpawns?.teamB?.x ?? 1600;
  const baseAnchorZ = fleet === 'teamA' ? mapCfg.fleetSpawns?.teamA?.z ?? 0 : mapCfg.fleetSpawns?.teamB?.z ?? 0;
  const defaultHeading = fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5;

  // 1. Deploy land defenses if map supports land units & side owns an island
  const ownIslands = mapCfg.islands.filter((isl) => isl.owner === fleet);
  if (eco.allowLandUnits && ownIslands.length > 0) {
    const isl = ownIslands[0];
    const landBudgetCap = budget * 0.42;
    let spentLand = 0;

    // Optional airfield + package
    if (eco.allowAirfields && spentLand + AIRFIELD_BASE_COST + 480 <= landBudgetCap) {
      const pt = findLandSpot(isl);
      if (pt) {
        const pkg = AIR_WING_PACKAGES.find(
          (p) => p.target === 'airfield' && isNationAllowed(p.faction === 'axis' ? '日本' : '美国', eco.allowedFactions[fleet])
        );
        const cappedEntries = pkg ? clampLoadoutToCapacity(pkg.entries, DEFAULT_AIRFIELD_CAPACITY) : [];
        const airCost = getLoadoutCost(cappedEntries);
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

    // Coastal battery (faction-authentic historical model)
    const allowedCBs = getAllowedCoastalBatteriesForSide(eco, fleet);
    const chosenCbId: CoastalBatteryModelId =
      allowedCBs.find((id) => COASTAL_BATTERY_CATALOG[id].cost <= Math.min(620, landBudgetCap - spentLand)) ??
      allowedCBs[0] ??
      'jp_type3_140';
    const cbSpec = COASTAL_BATTERY_CATALOG[chosenCbId];
    const batCost = cbSpec.cost;
    if (spentLand + batCost <= landBudgetCap) {
      const pt = findLandSpot(isl);
      if (pt) {
        landUnits.push({
          id: `ai-l-${seq++}`,
          kind: 'coastal_battery',
          modelId: cbSpec.id,
          caliberMm: cbSpec.caliberMm,
          label: cbSpec.nameCn,
          x: pt.x,
          z: pt.z,
          heading: defaultHeading,
          cost: batCost,
        });
        budget -= batCost;
        spentLand += batCost;
      }
    }

    // AA guns (up to 2)
    const allowedAA = getAllowedAAGunsForSide(eco, fleet);
    for (let i = 0; i < 2 && allowedAA.length > 0; i++) {
      const aaId = allowedAA[i % allowedAA.length];
      const cost = getAAGunCost(aaId);
      if (spentLand + cost > landBudgetCap) break;
      const pt = findLandSpot(isl);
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

    // Tanks & Artillery
    const allowedTanks = getAllowedTanksForSide(eco, fleet);
    for (let i = 0; i < 2 && allowedTanks.length > 0; i++) {
      const tId = allowedTanks[i % allowedTanks.length];
      const cost = getTankCost(tId);
      if (spentLand + cost > landBudgetCap) break;
      const pt = findLandSpot(isl);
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
    if (allowedArt.length > 0) {
      const aId = allowedArt[0];
      const cost = getArtilleryCost(aId);
      if (spentLand + cost <= landBudgetCap) {
        const pt = findLandSpot(isl);
        if (pt) {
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
  }

  // 2. Spend remaining budget on Naval Fleet (1 CV w/ package if affordable + BB/BC + CA/CL + DD)
  const addShip = (id: ShipClassId, withPkg = false): boolean => {
    const hullCost = getShipCost(id);
    let pkgEntries: AircraftLoadoutEntry[] = [];
    let airCost = 0;
    if (withPkg) {
      const pool = eco.allowedFactions[fleet];
      const pkg = AIR_WING_PACKAGES.find(
        (p) => p.target === 'carrier' && (pool === 'both' || p.faction === pool)
      );
      if (pkg) {
        const c = getLoadoutCost(pkg.entries);
        if (hullCost + c <= budget) {
          pkgEntries = pkg.entries.map((e) => ({ ...e }));
          airCost = c;
        }
      }
    }
    if (hullCost + airCost > budget) return false;
    const pt = findSeaSpot(baseAnchorX, baseAnchorZ);
    ships.push({
      id: `ai-s-${seq++}`,
      classId: id,
      x: pt.x,
      z: pt.z,
      heading: defaultHeading,
      cost: hullCost,
      aircraftLoadout: pkgEntries,
    });
    budget -= hullCost + airCost;
    return true;
  };

  if (budget >= 1800) {
    const cv = pickShip(['CV']);
    if (cv) addShip(cv, true);
  }
  const bb = pickShip(['BB', 'BC']);
  if (bb) addShip(bb);
  for (let k = 0; k < 4 && ships.length < 7; k++) {
    const next = pickShip(k < 2 ? ['CA', 'CL'] : ['DD', 'TB']);
    if (!next) break;
    if (!addShip(next)) break;
  }
  // Fill remaining budget with any affordable ship
  for (let k = 0; k < 4 && ships.length < 8; k++) {
    const filler = pickShip(['DD', 'TB', 'CL', 'CA', 'BB']);
    if (!filler) break;
    if (!addShip(filler)) break;
  }

  return { ships, landUnits };
}
