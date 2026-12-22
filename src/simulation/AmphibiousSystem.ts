import * as THREE from 'three';
import {
  AircraftLoadoutEntry,
  AircraftModelId,
  AirfieldOverrideMap,
  AirfieldSpec,
  BattleLogEntry,
  CapturePointSpec,
  FleetSide,
  FortificationSpec,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  IslandSpec,
  MapConfig,
  PVPExtraUnitType,
  PVPLimits,
  SelectableUnitInfo,
  TrenchLineSpec,
  TurretSpec,
} from '../types';
import { getAircraftModel } from '../config/aircraft';
import {
  DEFAULT_AIRFIELD_CAPACITY,
  DeployedLandEntry,
  clampLoadoutToCapacity,
} from '../config/economy';
import {
  AAGunModelSpec,
  ArtilleryModelSpec,
  CoastalBatteryModelSpec,
  TankModelSpec,
  resolveAAGunModel,
  resolveArtilleryModel,
  resolveCoastalBatteryModel,
  resolveTankModel,
} from '../config/landUnits';
import { buildHistoricalCoastalBatteryModel } from '../models/CoastalBatteryModelBuilder';
import {
  buildAAGunFortModel,
  buildATBunkerModel,
  buildAmphibiousShipModel,
  buildArtilleryModel,
  buildCoastalBatteryModel,
  buildInfantrySquadModel,
  buildLandingCraftModel,
  buildPillboxModel,
  buildTankModel,
  buildTrenchModel,
} from '../models/LandUnitModelBuilder';
import {
  TrenchSegmentData,
  buildRuinedTrenchSegmentMesh,
  buildTrenchSegmentMesh,
  sliceTrenchIntoSegments,
} from '../models/TrenchMeshBuilder';
import {
  AMPHIBIOUS_SHIP_CATALOG,
  AmphibiousShipClassId,
  AmphibiousShipSpec,
  LANDING_CRAFT_CATALOG,
  LandingCraftCargoItem,
  LoadedCraftEntry,
} from '../config/amphibiousUnits';
import { ShoreTargetSnapshot } from './CarrierTaskAllocator';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import { EffectsManager } from '../effects/EffectsManager';
import { Battleship } from './Battleship';
import { Projectile, normalizeAngle, solveBallisticSolution } from './Ballistics';
import {
  AirfieldDamageState,
  ArtilleryDamageState,
  CoastalBatteryDamageState,
  FortificationDamageState,
  LandingCraftDamageState,
  TankDamageState,
  applyAirfieldModularHit,
  applyArtilleryModularHit,
  applyCoastalBatteryModularHit,
  applyFortificationModularHit,
  applyLandingCraftModularHit,
  applyTankModularHit,
  createAirfieldDamage,
  createArtilleryDamage,
  createCoastalBatteryDamage,
  createFortificationDamage,
  createLandingCraftDamage,
  createTankDamage,
  createTankDamageFromProfile,
  formatAirfieldDamageSummary,
  formatArtilleryDamageSummary,
  formatCoastalBatterySummary,
  formatFortificationSummary,
  formatLandingCraftSummary,
  formatTankDamageSummary,
  getModuleColorHex,
  getTankModulePills,
  getTankSpeedFactor,
  stepLandingCraftDamage,
  stepTankDamage,
} from './ModularDamage';

export interface ShoreFiredShell {
  fleet: FleetSide;
  label: string;
  muzzlePos: THREE.Vector3;
  velocity: THREE.Vector3;
  spec: TurretSpec;
}

export interface AirfieldLaunchEvent {
  fleet: FleetSide;
  label: string;
  position: THREE.Vector3;
  heading: number;
  role: 'fighter' | 'dive_bomber' | 'torp_bomber';
  modelId: AircraftModelId;
  count: number;
  target: Battleship | null;
  /** Optional coordinated escort fighters launching with this strike package */
  escortModelId?: AircraftModelId;
  escortCount?: number;
}

export interface LandAAFireEvent {
  fleet: FleetSide;
  label: string;
  origin: THREE.Vector3;
  targetPos: THREE.Vector3;
  targetVel: THREE.Vector3;
}

export interface GroundTargetInfo {
  id: string;
  label: string;
  fleet: FleetSide;
  position: THREE.Vector3;
  radius: number;
}

export interface CoastalThreatInfo {
  hasEnemyIsland: boolean;
  activeBatteries: number;
  maxCoastalRange: number;
  islandCenter: THREE.Vector3 | null;
  islandAvoidRadius: number;
}

export interface CapturePointHUDStatus {
  id: string;
  code: string;
  name: string;
  owner: FleetSide | 'neutral';
  progress: number; // -1 (teamB) .. 0 (neutral) .. +1 (teamA)
  contested: boolean;
}

interface CoastalBatteryRuntime {
  id: string;
  label: string;
  fleet: FleetSide;
  position: THREE.Vector3;
  baseHeading: number;
  yawHalfArcRad: number;
  maxPitchRad: number;
  caliberMm: number;
  range: number;
  reloadTime: number;
  reloadTimer: number;
  aaReloadTimer: number;
  modelSpec: CoastalBatteryModelSpec;
  damage: CoastalBatteryDamageState;
  destroyed: boolean;
  mesh: THREE.Group;
  turretGroup: THREE.Group;
  barrelGroup: THREE.Group;
  muzzlePoints: THREE.Object3D[];
  concreteMat: THREE.MeshStandardMaterial;
  steelMat: THREE.MeshStandardMaterial;
  baseConcreteHex: number;
  baseSteelHex: number;
}

interface AirfieldRuntime {
  id: string;
  label: string;
  fleet: FleetSide;
  position: THREE.Vector3;
  heading: number;
  damage: AirfieldDamageState;
  destroyed: boolean;
  capturedBy: FleetSide | null;
  /** Per-concrete-aircraft-model stock remaining on this airfield */
  stock: AircraftLoadoutEntry[];
  nextStrikeCursor: number;
  nextFighterCursor: number;
  diveBomberReserve: number;
  torpBomberReserve: number;
  fighterReserve: number;
  nextStrikeRole: 'dive_bomber' | 'torp_bomber';
  launchTimer: number;
  fighterTimer: number;
  smokeAccum: number;
  flagMesh: THREE.Mesh;
}

interface FortificationRuntime {
  id: string;
  label: string;
  type: FortificationType;
  fleet: FleetSide;
  position: THREE.Vector3;
  heading: number;
  length: number;
  damage: FortificationDamageState;
  destroyed: boolean;
  range: number;
  reloadTime: number;
  reloadTimer: number;
  mesh: THREE.Group;
  turretGroup?: THREE.Group;
  primaryMat: THREE.MeshStandardMaterial;
  baseColorHex: number;
  aaSpec?: AAGunModelSpec;
  trenchLineId?: string;
  trenchSegment?: TrenchSegmentData;
}

interface CapturePointRuntime {
  id: string;
  code: string;
  name: string;
  islandId: string;
  position: THREE.Vector3;
  radius: number;
  owner: FleetSide | 'neutral';
  progress: number; // -1 (teamB) .. +1 (teamA)
  contested: boolean;
  poleHeight: number;
  flagMesh: THREE.Mesh;
  ringLine: THREE.LineLoop;
}

interface LandingCraftRuntime {
  id: number;
  fleet: FleetSide;
  position: THREE.Vector3;
  targetBeach: { x: number; z: number; inwardX: number; inwardZ: number };
  cargo: GroundUnitType;
  infantryWeapon?: InfantryWeaponType;
  speed: number;
  damage: LandingCraftDamageState;
  alive: boolean;
  wakeAccum: number;
  mesh: THREE.Group;
  hullMat: THREE.MeshStandardMaterial;
  rtsMoveTarget?: THREE.Vector3 | null;
  cargoList?: LandingCraftCargoItem[];
  targetIslandId?: string | null;
}

interface AmphibiousShipRuntime {
  id: string;
  classId: AmphibiousShipClassId;
  spec: AmphibiousShipSpec;
  fleet: FleetSide;
  position: THREE.Vector3;
  heading: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  craftList: LoadedCraftEntry[];
  rtsMoveTarget?: THREE.Vector3 | null;
  targetIslandId?: string | null;
  targetIslandName?: string | null;
  wakeAccum: number;
  mesh: THREE.Group;
  hullMat: THREE.MeshStandardMaterial;
}

interface GroundUnitRuntime {
  id: number;
  label: string;
  fleet: FleetSide;
  type: GroundUnitType;
  weapon?: InfantryWeaponType;
  position: THREE.Vector3;
  heading: number;
  speed: number;
  range: number;
  reloadTime: number;
  reloadTimer: number;
  /** Used ONLY for Infantry squads; Tanks & Artillery use zero-HP modular damage! */
  hp: number;
  maxHp: number;
  tankDamage?: TankDamageState;
  artDamage?: ArtilleryDamageState;
  alive: boolean;
  mesh: THREE.Group;
  turretGroup?: THREE.Group;
  hullMat?: THREE.MeshStandardMaterial;
  baseColorHex?: number;
  rtsMoveTarget?: THREE.Vector3 | null;
  tankSpec?: TankModelSpec;
  artSpec?: ArtilleryModelSpec;
}

export interface AmphibiousShipHudInfo {
  unitId: string;
  fleet: FleetSide;
  nameCn: string;
  shortTag: string;
  hpRatio: number;
  alive: boolean;
  moving: boolean;
  speedKt: number;
  craftRemaining: number;
  maxCraftSlots: number;
  nextCraftLabel: string | null;
  targetIslandName?: string | null;
}

export interface AmphibiousSummary {
  enabled: boolean;
  batteriesAlive: number;
  batteriesTotal: number;
  airfieldsOperational: number;
  airfieldsTotal: number;
  redGroundCount: number;
  blueGroundCount: number;
  defenderReservesLeft: number;
  landingCraftActive: number;
  capturePoints: CapturePointHUDStatus[];
  islandConquered: boolean;
}

const INFANTRY_WEAPON_ROTATION: InfantryWeaponType[] = ['mg', 'flamethrower', 'mortar', 'grenade'];

export interface AssaultOutcome {
  decided: boolean;
  winner: FleetSide | 'draw' | null;
  reason: string;
}

export class AmphibiousManager {
  private scene: THREE.Scene;
  private terrain: IslandTerrainManager;
  private effects: EffectsManager;
  private root = new THREE.Group();

  private mapConfig: MapConfig | null = null;
  private battleConfig: BattleConfig = DEFAULT_BATTLE_CONFIG;
  private activePVPLimits: PVPLimits | null = null;
  private batteries: CoastalBatteryRuntime[] = [];
  private airfields: AirfieldRuntime[] = [];
  private fortifications: FortificationRuntime[] = [];
  private capturePoints: CapturePointRuntime[] = [];
  private landingCraft: LandingCraftRuntime[] = [];
  private amphibShips: AmphibiousShipRuntime[] = [];
  private groundUnits: GroundUnitRuntime[] = [];
  public disableAutoWaves = false;

  private nextId = 1;
  private waveTimer = 4.5;
  private wavesDispatched = 0;
  private defenderReinforceTimer = 16.0;
  private defenderReservesLeft = 14;
  private defenderReinforceCount = 0;
  private groundSmokeAccum = 0;
  private xrayMode = false;

  constructor(scene: THREE.Scene, terrain: IslandTerrainManager, effects: EffectsManager) {
    this.scene = scene;
    this.terrain = terrain;
    this.effects = effects;
    this.scene.add(this.root);
  }

  public setXRayMode(enabled: boolean): void {
    this.xrayMode = enabled;
    this.syncAllXRayVisuals();
  }

  private syncAllXRayVisuals(): void {
    for (const cb of this.batteries) {
      if (this.xrayMode) {
        cb.concreteMat.color.setHex(getModuleColorHex(cb.damage.casemate, cb.damage.onFire, cb.destroyed));
        cb.steelMat.color.setHex(getModuleColorHex(cb.damage.gunMount, cb.damage.onFire, cb.damage.gunMount <= 0.05));
      } else {
        cb.concreteMat.color.setHex(cb.destroyed ? 0x2f3130 : cb.baseConcreteHex);
        cb.steelMat.color.setHex(cb.destroyed ? 0x1e2022 : cb.baseSteelHex);
      }
    }
    for (const fort of this.fortifications) {
      if (this.xrayMode) {
        const worst = Math.min(fort.damage.structure, fort.damage.weaponMount);
        fort.primaryMat.color.setHex(getModuleColorHex(worst, fort.damage.onFire, fort.destroyed));
      } else {
        fort.primaryMat.color.setHex(fort.destroyed ? 0x2c2b29 : fort.baseColorHex);
      }
    }
    for (const lc of this.landingCraft) {
      if (this.xrayMode) {
        lc.hullMat.color.setHex(getModuleColorHex(Math.min(lc.damage.buoyancy, lc.damage.engine), lc.damage.onFire, lc.damage.sunk));
      } else {
        lc.hullMat.color.setHex(0x5c665d);
      }
    }
    for (const gu of this.groundUnits) {
      if (!gu.hullMat || gu.baseColorHex === undefined) continue;
      if (gu.tankDamage) {
        const td = gu.tankDamage;
        const worst = Math.min(td.engine, td.gunBreech, td.leftTrack, td.rightTrack, td.ammoRack);
        gu.hullMat.color.setHex(
          this.xrayMode ? getModuleColorHex(worst, td.onFire, td.destroyed) : td.onFire ? 0x5c2b1e : gu.baseColorHex
        );
      } else if (gu.artDamage) {
        const ad = gu.artDamage;
        const worst = Math.min(ad.gunBarrel, ad.carriage, ad.crewAlive / ad.crewTotal);
        gu.hullMat.color.setHex(this.xrayMode ? getModuleColorHex(worst, false, ad.destroyed) : gu.baseColorHex);
      }
    }
  }

  private static disposeObject(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          for (const m of mesh.material) m.dispose();
        } else {
          mesh.material.dispose();
        }
      }
    });
  }

  public clear(): void {
    while (this.root.children.length > 0) {
      const child = this.root.children.pop()!;
      this.root.remove(child);
      AmphibiousManager.disposeObject(child);
    }
    this.batteries = [];
    this.airfields = [];
    this.fortifications = [];
    this.capturePoints = [];
    this.landingCraft = [];
    this.amphibShips = [];
    this.groundUnits = [];
    this.disableAutoWaves = false;
    this.mapConfig = null;
    this.waveTimer = 4.5;
    this.wavesDispatched = 0;
    this.defenderReinforceTimer = 16.0;
    this.defenderReinforceCount = 0;
  }

  /**
   * Rotates a sandbox-edited unit mesh in-place without rebuilding any 3D meshes or reallocating WebGL buffers.
   */
  public updateUnitHeadingInPlace(
    kind: 'battery' | 'fort' | 'garrison' | 'airfield',
    ref: { id?: string; x: number; z: number },
    headingRad: number
  ): boolean {
    if (kind === 'battery') {
      const cb =
        (ref.id ? this.batteries.find((b) => b.id === ref.id) : undefined) ??
        this.batteries.find((b) => Math.hypot(b.position.x - ref.x, b.position.z - ref.z) < 8);
      if (!cb) return false;
      cb.baseHeading = headingRad;
      cb.mesh.rotation.y = headingRad;
      return true;
    }
    if (kind === 'fort') {
      const fort =
        (ref.id ? this.fortifications.find((f) => f.id === ref.id) : undefined) ??
        this.fortifications.find((f) => Math.hypot(f.position.x - ref.x, f.position.z - ref.z) < 8);
      if (!fort) return false;
      fort.heading = headingRad;
      fort.mesh.rotation.y = headingRad;
      return true;
    }
    if (kind === 'garrison') {
      const gu = this.groundUnits.find((g) => Math.hypot(g.position.x - ref.x, g.position.z - ref.z) < 12);
      if (!gu) return false;
      gu.heading = headingRad;
      gu.mesh.rotation.y = headingRad;
      return true;
    }
    if (kind === 'airfield') {
      const af =
        (ref.id ? this.airfields.find((a) => a.id === ref.id) : undefined) ??
        this.airfields.find((a) => Math.hypot(a.position.x - ref.x, a.position.z - ref.z) < 12);
      if (!af) return false;
      af.heading = headingRad;
      return true;
    }
    return false;
  }

  private getUnitCap(ut: PVPExtraUnitType): number {
    if (!this.activePVPLimits) return Infinity;
    if (this.activePVPLimits.allowedUnitTypes && !this.activePVPLimits.allowedUnitTypes.includes(ut)) {
      return 0;
    }
    const cap = this.activePVPLimits.maxPerUnitType?.[ut];
    return typeof cap === 'number' ? Math.max(0, cap) : Infinity;
  }

  public loadMap(
    map: MapConfig,
    battleConfig: BattleConfig = DEFAULT_BATTLE_CONFIG,
    airfieldOverrides: AirfieldOverrideMap = {},
    pvpLimits: PVPLimits | null = null
  ): void {
    this.clear();
    this.mapConfig = map;
    this.battleConfig = battleConfig;
    this.activePVPLimits = pvpLimits;
    this.defenderReservesLeft = Math.max(0, Math.round(battleConfig.amphibious.defenderReserveUnits));
    // Support island airfields/AA/batteries on non-amphibious historic maps like Midway too!
    if (!map.isAmphibious && map.islands.length === 0) return;

    const useExactMapAirCounts = map.id === 'sandbox';
    const spawnedCounts: Record<string, number> = {};
    const canSpawn = (ut: PVPExtraUnitType): boolean => {
      const cap = this.getUnitCap(ut);
      const cur = spawnedCounts[ut] ?? 0;
      if (cur >= cap) return false;
      spawnedCounts[ut] = cur + 1;
      return true;
    };

    for (const isl of map.islands) {
      for (const cb of isl.coastalBatteries) {
        if (!canSpawn('coastal_battery')) continue;
        const autoHeading = cb.heading ?? Math.atan2(cb.x - isl.x, cb.z - isl.z);
        this.spawnCoastalBattery({ ...cb, heading: autoHeading }, cb.fleet ?? isl.owner);
      }
      const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
      for (const af of allAfs) {
        if (!canSpawn('airfield')) continue;
        const customLoadout = airfieldOverrides[af.id];
        this.spawnAirfield(af, af.fleet ?? isl.owner, useExactMapAirCounts, customLoadout);
      }
      for (const fort of isl.fortifications ?? []) {
        if (!canSpawn(fort.type as PVPExtraUnitType)) continue;
        this.spawnFortification(fort, fort.fleet ?? isl.owner);
      }
      for (const tl of isl.trenchLines ?? []) {
        this.spawnTrenchLine(tl, tl.fleet ?? isl.owner);
      }
      for (const cp of isl.capturePoints ?? []) {
        const owner = cp.initialOwner ?? isl.owner;
        this.spawnCapturePoint(cp, isl.id, owner);
      }
      for (const g of isl.initialGarrison) {
        if (!canSpawn(g.type as PVPExtraUnitType)) continue;
        this.spawnGroundUnit(g.type, g.fleet ?? isl.owner, g.x, g.z, g.label, g.weapon, g.modelId);
      }
    }

    // Enforce PVP aircraft stock ceiling per island airfield (0 = aviation banned!)
    const airCap = this.getUnitCap('aircraft');
    if (Number.isFinite(airCap)) {
      for (const af of this.airfields) {
        let rem = airCap;
        for (const entry of af.stock) {
          const take = Math.min(entry.count, rem);
          entry.count = take;
          rem -= take;
        }
        af.stock = af.stock.filter((e) => e.count > 0);
        this.syncAirfieldRoleTotals(af);
      }
    }
  }

  private spawnCapturePoint(cp: CapturePointSpec, islandId: string, initialOwner: FleetSide | 'neutral'): void {
    const y = Math.max(1.5, this.terrain.getTerrainHeight(cp.x, cp.z));
    const poleHeight = 62;
    const g = new THREE.Group();
    g.position.set(cp.x, y, cp.z);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, metalness: 0.55, roughness: 0.35 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x5c5346, roughness: 0.92 });

    // Concrete / sandbag command bunker pedestal
    const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 13, 4.5, 10), baseMat);
    base.position.y = 2.0;
    g.add(base);

    // Tall BFV-style objective flagpole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, poleHeight, 8), poleMat);
    pole.position.y = poleHeight * 0.5;
    g.add(pole);

    // Large brightly colored flag banner that slides up/down with capture progress!
    const initColor = initialOwner === 'teamA' ? 0xff5a3d : initialOwner === 'teamB' ? 0x38bdf8 : 0xe2e8f0;
    const flagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 17),
      new THREE.MeshBasicMaterial({ color: initColor, side: THREE.DoubleSide })
    );
    flagMesh.position.set(15.5, poleHeight - 10, 0);
    g.add(flagMesh);
    this.root.add(g);

    // Terrain-hugging glowing circular capture boundary!
    const segs = 48;
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      const rx = cp.x + Math.cos(ang) * cp.radius;
      const rz = cp.z + Math.sin(ang) * cp.radius;
      const ry = Math.max(1.2, this.terrain.getTerrainHeight(rx, rz)) + 2.4;
      ringPts.push(new THREE.Vector3(rx, ry, rz));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringMat = new THREE.LineBasicMaterial({ color: initColor, transparent: true, opacity: 0.85 });
    const ringLine = new THREE.LineLoop(ringGeo, ringMat);
    this.root.add(ringLine);

    this.capturePoints.push({
      id: cp.id,
      code: cp.code,
      name: cp.name,
      islandId,
      position: new THREE.Vector3(cp.x, y + 2, cp.z),
      radius: cp.radius,
      owner: initialOwner,
      progress: initialOwner === 'teamA' ? 1.0 : initialOwner === 'teamB' ? -1.0 : 0.0,
      contested: false,
      poleHeight,
      flagMesh,
      ringLine,
    });
  }

  private spawnCoastalBattery(
    cb: IslandSpec['coastalBatteries'][number],
    fleet: FleetSide
  ): void {
    const y = Math.max(2, this.terrain.getTerrainHeight(cb.x, cb.z));
    const modelSpec = resolveCoastalBatteryModel(cb.modelId, cb.caliberMm, fleet);
    const built = buildHistoricalCoastalBatteryModel(modelSpec, fleet);
    const baseHeading = cb.heading ?? (fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5);
    const g = built.group;
    g.position.set(cb.x, y, cb.z);
    g.rotation.y = baseHeading;

    this.root.add(g);
    this.batteries.push({
      id: cb.id,
      label: cb.label,
      fleet,
      position: new THREE.Vector3(cb.x, y + 6.0, cb.z),
      baseHeading,
      yawHalfArcRad: THREE.MathUtils.degToRad(modelSpec.yawHalfArcDeg),
      maxPitchRad: THREE.MathUtils.degToRad(modelSpec.maxPitchDeg),
      caliberMm: cb.modelId ? modelSpec.caliberMm : cb.caliberMm,
      range: (cb.modelId ? modelSpec.range : cb.range) * Math.max(0.75, this.battleConfig.simulation.weaponRangeScale / 1.55),
      reloadTime: cb.modelId ? modelSpec.reloadTime : cb.reloadTime,
      reloadTimer: 2 + Math.random() * 4,
      aaReloadTimer: 1 + Math.random() * 2,
      modelSpec,
      damage: createCoastalBatteryDamage(),
      destroyed: false,
      mesh: g,
      turretGroup: built.turretGroup,
      barrelGroup: built.barrelGroup,
      muzzlePoints: built.muzzlePoints,
      concreteMat: built.concreteMat,
      steelMat: built.steelMat,
      baseConcreteHex: built.baseConcreteHex,
      baseSteelHex: built.baseSteelHex,
    });
  }

  private syncAirfieldRoleTotals(af: AirfieldRuntime): void {
    let f = 0;
    let d = 0;
    let t = 0;
    for (const entry of af.stock) {
      const m = getAircraftModel(entry.modelId);
      if (m.role === 'fighter') f += entry.count;
      else if (m.role === 'dive_bomber') d += entry.count;
      else t += entry.count;
    }
    af.fighterReserve = f;
    af.diveBomberReserve = d;
    af.torpBomberReserve = t;
  }

  private spawnAirfield(
    af: AirfieldSpec,
    fleet: FleetSide,
    useExactSpecCounts = false,
    customLoadout?: AircraftLoadoutEntry[]
  ): void {
    const y = Math.max(4, this.terrain.getTerrainHeight(af.x, af.z));
    const flagPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 28, 6),
      new THREE.MeshStandardMaterial({ color: 0x333840 })
    );
    flagPole.position.set(af.x + 36, y + 14, af.z - 5);
    this.root.add(flagPole);

    const flagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8, side: THREE.DoubleSide })
    );
    flagMesh.position.set(af.x + 44, y + 23, af.z - 5);
    this.root.add(flagMesh);

    // Resolve concrete per-model aircraft stock (single source of truth, no preset conflict!):
    // 1. Per-airfield override from "配置舰船与机场机队"
    // 2. Map's own airfield loadout (e.g. Midway Eastern Island F4F/SBD/TBF)
    // 3. Fallback default airfield loadout
    // 4. Legacy numeric fallback
    let stock: AircraftLoadoutEntry[] = [];
    if (customLoadout !== undefined) {
      stock = customLoadout
        .filter((e) => e.count > 0)
        .map((e) => ({ modelId: e.modelId, count: Math.max(0, Math.round(e.count)) }));
    } else if (af.aircraftLoadout !== undefined) {
      stock = af.aircraftLoadout
        .filter((e) => e.count > 0)
        .map((e) => ({ modelId: e.modelId, count: Math.max(0, Math.round(e.count)) }));
    } else if (!useExactSpecCounts && this.battleConfig.airOps.airfieldLoadout?.length > 0) {
      stock = this.battleConfig.airOps.airfieldLoadout
        .filter((e) => e.count > 0)
        .map((e) => ({ modelId: e.modelId, count: Math.max(0, Math.round(e.count)) }));
    } else {
      const diveCount = useExactSpecCounts
        ? Math.max(0, Math.round(af.aircraftReserve))
        : Math.max(0, Math.round(this.battleConfig.airOps.airfieldBombers * 0.65));
      const torpCount = useExactSpecCounts
        ? Math.max(0, Math.round(af.torpBomberReserve ?? 0))
        : Math.max(0, Math.round(af.torpBomberReserve ?? this.battleConfig.airOps.airfieldBombers * 0.35));
      const fighterCount = useExactSpecCounts
        ? Math.max(0, Math.round(af.fighterReserve))
        : Math.max(0, Math.round(this.battleConfig.airOps.airfieldFighters));
      if (fighterCount > 0) stock.push({ modelId: fleet === 'teamA' ? 'f4f' : 'a6m5', count: fighterCount });
      if (diveCount > 0) stock.push({ modelId: fleet === 'teamA' ? 'sbd' : 'd4y', count: diveCount });
      if (torpCount > 0) stock.push({ modelId: fleet === 'teamA' ? 'tbf' : 'b6n', count: torpCount });
    }

    // Enforce airfield hangar capacity ceiling if configured
    if (af.hangarCapacity !== undefined && af.hangarCapacity >= 0) {
      stock = clampLoadoutToCapacity(stock, af.hangarCapacity);
    }

    const runtime: AirfieldRuntime = {
      id: af.id,
      label: af.label,
      fleet,
      position: new THREE.Vector3(af.x, y + 2, af.z),
      heading: af.heading,
      damage: createAirfieldDamage(),
      destroyed: false,
      capturedBy: null,
      stock,
      nextStrikeCursor: 0,
      nextFighterCursor: 0,
      diveBomberReserve: 0,
      torpBomberReserve: 0,
      fighterReserve: 0,
      nextStrikeRole: 'dive_bomber',
      launchTimer: 8.5,
      fighterTimer: 3.5,
      smokeAccum: 0,
      flagMesh,
    };
    this.syncAirfieldRoleTotals(runtime);
    this.airfields.push(runtime);
  }

  /**
   * Spawns a player- or AI-purchased amphibious carrier ship (APA / LSD / LST) holding embarked landing craft.
   * Landing craft can ONLY be deployed while this ship remains alive!
   */
  public spawnAmphibiousShip(
    entry: {
      id: string;
      classId: AmphibiousShipClassId;
      x: number;
      z: number;
      heading: number;
      craftList: LoadedCraftEntry[];
    },
    fleet: FleetSide
  ): void {
    const spec = AMPHIBIOUS_SHIP_CATALOG[entry.classId];
    const built = buildAmphibiousShipModel(spec, fleet);
    const g = built.group;
    g.position.set(entry.x, 0.5, entry.z);
    g.rotation.y = entry.heading;
    this.root.add(g);

    this.amphibShips.push({
      id: entry.id,
      classId: entry.classId,
      spec,
      fleet,
      position: new THREE.Vector3(entry.x, 0.5, entry.z),
      heading: entry.heading,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      alive: true,
      craftList: entry.craftList.map((c) => ({ ...c, cargo: c.cargo.map((it) => ({ ...it })) })),
      rtsMoveTarget: null,
      wakeAccum: 0,
      mesh: g,
      hullMat: built.hullMat,
    });
  }

  public getAmphibiousShipById(unitId: string): AmphibiousShipRuntime | undefined {
    const rawId = unitId.startsWith('as-') ? unitId.slice(3) : unitId;
    return this.amphibShips.find((s) => s.id === rawId && s.alive);
  }

  public getAmphibiousShipsHudInfo(): AmphibiousShipHudInfo[] {
    return this.amphibShips.map((as) => {
      const next = as.craftList[0];
      const nextCraftLabel = next
        ? LANDING_CRAFT_CATALOG[next.craftId].nameCn
        : null;
      return {
        unitId: `as-${as.id}`,
        fleet: as.fleet,
        nameCn: as.spec.nameCn,
        shortTag: as.spec.shortTag,
        hpRatio: Math.max(0, Math.min(1, as.hp / Math.max(1, as.maxHp))),
        alive: as.alive,
        moving: as.alive && !!as.rtsMoveTarget,
        speedKt: as.alive && as.rtsMoveTarget ? Math.round(as.spec.speed * 0.55 * 10) / 10 : 0,
        craftRemaining: as.craftList.length,
        maxCraftSlots: as.spec.maxCraftSlots,
        nextCraftLabel,
        targetIslandName: as.targetIslandName ?? null,
      };
    });
  }

  /**
   * Computes enemy fire-density threat score at world (x, z) so landing craft pick safer beaches
   * and curve around heavy coastal battery / bunker / artillery kill zones.
   */
  public computeFireThreatAt(x: number, z: number, friendlyFleet: FleetSide): number {
    let threat = 0;
    for (const cb of this.batteries) {
      if (cb.destroyed || cb.fleet === friendlyFleet) continue;
      const d = Math.hypot(x - cb.position.x, z - cb.position.z);
      if (d < cb.range * 0.95) {
        const wYaw = Math.atan2(x - cb.position.x, z - cb.position.z);
        const inArc = cb.yawHalfArcRad >= Math.PI * 0.98 || Math.abs(normalizeAngle(wYaw - cb.baseHeading)) <= cb.yawHalfArcRad;
        if (inArc) {
          threat += (1 - d / (cb.range * 0.95)) * (cb.caliberMm >= 200 ? 4.5 : 3.0);
        }
      }
    }
    for (const f of this.fortifications) {
      if (f.destroyed || f.fleet === friendlyFleet) continue;
      if (f.type === 'aa_fort') continue;
      const d = Math.hypot(x - f.position.x, z - f.position.z);
      const effR = Math.max(420, f.range * 1.1);
      if (d < effR) {
        threat += (1 - d / effR) * (f.type === 'at_bunker' ? 3.8 : 2.6);
      }
    }
    for (const gu of this.groundUnits) {
      if (!gu.alive || gu.fleet === friendlyFleet) continue;
      const d = Math.hypot(x - gu.position.x, z - gu.position.z);
      const effR = Math.max(360, gu.range * 1.05);
      if (d < effR) {
        threat += (1 - d / effR) * (gu.type === 'tank' ? 3.2 : gu.type === 'artillery' ? 2.8 : 1.5);
      }
    }
    return threat;
  }

  public pickOptimalBeachForIsland(
    islandId: string,
    fromX: number,
    fromZ: number,
    fleet: FleetSide
  ): { x: number; z: number; inwardX: number; inwardZ: number } | null {
    const isl = this.mapConfig?.islands.find((i) => i.id === islandId);
    if (!isl) return null;
    const best = this.terrain.findBestBeachLandingPoint(islandId, fromX, fromZ, (px, pz) => {
      // Evaluate threat both at the beach and 220m offshore along the approach vector
      const ang = Math.atan2(px - isl.x, pz - isl.z);
      const approachX = px + Math.sin(ang) * 220;
      const approachZ = pz + Math.cos(ang) * 220;
      const tBeach = this.computeFireThreatAt(px, pz, fleet);
      const tApp = this.computeFireThreatAt(approachX, approachZ, fleet);
      return (tBeach * 1.2 + tApp * 0.9) * 320;
    });
    if (best) return best;
    if (isl.beaches && isl.beaches.length > 0) return isl.beaches[0];
    if (isl.capturePoints && isl.capturePoints.length > 0) {
      const cp = isl.capturePoints[0];
      return { x: cp.x, z: cp.z, inwardX: isl.x, inwardZ: isl.z };
    }
    return { x: isl.x, z: isl.z, inwardX: isl.x, inwardZ: isl.z };
  }

  public assignLandingCraftTargetIsland(
    unitIds: string[],
    islandId: string,
    allowedFleet: FleetSide | 'both'
  ): number {
    const idSet = new Set(unitIds);
    let count = 0;
    for (const lc of this.landingCraft) {
      if (!lc.alive || !idSet.has(`lc-${lc.id}`)) continue;
      if (allowedFleet !== 'both' && lc.fleet !== allowedFleet) continue;
      const beach = this.pickOptimalBeachForIsland(islandId, lc.position.x, lc.position.z, lc.fleet);
      if (beach) {
        lc.targetIslandId = islandId;
        lc.targetBeach = beach;
        lc.rtsMoveTarget = null;
        count++;
      }
    }
    return count;
  }

  public assignAmphibShipTargetIsland(
    unitIds: string[],
    islandId: string,
    allowedFleet: FleetSide | 'both'
  ): number {
    const isl = this.mapConfig?.islands.find((i) => i.id === islandId);
    if (!isl) return 0;
    const idSet = new Set(unitIds);
    let count = 0;
    for (const as of this.amphibShips) {
      if (!as.alive || !idSet.has(`as-${as.id}`)) continue;
      if (allowedFleet !== 'both' && as.fleet !== allowedFleet) continue;
      as.targetIslandId = isl.id;
      as.targetIslandName = isl.name;
      // Steer amphibious carrier to an optimal offshore launch staging point facing the safest beach
      const beach = this.pickOptimalBeachForIsland(isl.id, as.position.x, as.position.z, as.fleet);
      if (beach) {
        const outX = beach.x - isl.x;
        const outZ = beach.z - isl.z;
        const len = Math.hypot(outX, outZ) || 1;
        const standOff = 480;
        const stageX = beach.x + (outX / len) * standOff;
        const stageZ = beach.z + (outZ / len) * standOff;
        if (Math.hypot(stageX - as.position.x, stageZ - as.position.z) > 220 && this.terrain.getTerrainHeight(stageX, stageZ) < -0.5) {
          as.rtsMoveTarget = new THREE.Vector3(stageX, 0.5, stageZ);
        }
      }
      count++;
    }
    return count;
  }

  /**
   * AI amphibious commander: steers AI amphibious carrier ships toward enemy islands
   * and dispatches landing craft waves to optimal low-fire beaches.
   */
  public stepAIAmphibiousCommander(
    aiFleet: FleetSide,
    difficulty: 'easy' | 'normal' | 'hard' | 'ace',
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    const enemyIslands = (this.mapConfig?.islands ?? []).filter((isl) =>
      this.capturePoints.some(
        (cp) =>
          cp.owner !== aiFleet &&
          Math.hypot(cp.position.x - isl.x, cp.position.z - isl.z) <= isl.avoidRadius * 1.4
      )
    );
    if (enemyIslands.length === 0) return;

    const launchDist = difficulty === 'easy' ? 1150 : difficulty === 'normal' ? 1050 : 950;
    const waveBatch = difficulty === 'ace' ? 2 : 1;

    for (const as of this.amphibShips) {
      if (!as.alive || as.fleet !== aiFleet || as.craftList.length === 0) continue;

      // Pick best enemy island if not assigned or already captured
      let tgtIsl = enemyIslands.find((i) => i.id === as.targetIslandId) ?? null;
      if (!tgtIsl) {
        let bestSc = Infinity;
        for (const isl of enemyIslands) {
          const d = Math.hypot(isl.x - as.position.x, isl.z - as.position.z);
          const threat =
            difficulty === 'hard' || difficulty === 'ace'
              ? this.computeFireThreatAt(isl.x, isl.z, aiFleet) * 180
              : 0;
          if (d + threat < bestSc) {
            bestSc = d + threat;
            tgtIsl = isl;
          }
        }
        if (tgtIsl) {
          this.assignAmphibShipTargetIsland([`as-${as.id}`], tgtIsl.id, aiFleet);
        }
      }
      if (!tgtIsl) continue;

      const beach = this.pickOptimalBeachForIsland(tgtIsl.id, as.position.x, as.position.z, aiFleet);
      if (!beach) continue;
      const distToBeach = Math.hypot(beach.x - as.position.x, beach.z - as.position.z);
      if (distToBeach <= launchDist) {
        as.rtsMoveTarget = null;
        for (let b = 0; b < waveBatch && as.craftList.length > 0; b++) {
          this.deployNextCraftFromShip(`as-${as.id}`, aiFleet, battleTime, onLog);
        }
      } else if (!as.rtsMoveTarget) {
        this.assignAmphibShipTargetIsland([`as-${as.id}`], tgtIsl.id, aiFleet);
      }
    }
  }

  public getActiveOrderLines(): Array<{
    id: string;
    fleet: FleetSide;
    kind: 'move' | 'assault';
    from: THREE.Vector3;
    to: THREE.Vector3;
  }> {
    const out: Array<{
      id: string;
      fleet: FleetSide;
      kind: 'move' | 'assault';
      from: THREE.Vector3;
      to: THREE.Vector3;
    }> = [];
    for (const as of this.amphibShips) {
      if (!as.alive) continue;
      if (as.rtsMoveTarget) {
        out.push({
          id: `as-${as.id}`,
          fleet: as.fleet,
          kind: as.targetIslandId ? 'assault' : 'move',
          from: as.position.clone(),
          to: as.rtsMoveTarget.clone(),
        });
      } else if (as.targetIslandId && as.craftList.length > 0) {
        const isl = this.mapConfig?.islands.find((i) => i.id === as.targetIslandId);
        if (isl) {
          out.push({
            id: `as-${as.id}`,
            fleet: as.fleet,
            kind: 'assault',
            from: as.position.clone(),
            to: new THREE.Vector3(isl.x, 2, isl.z),
          });
        }
      }
    }
    for (const lc of this.landingCraft) {
      if (!lc.alive) continue;
      const goal = lc.rtsMoveTarget ?? new THREE.Vector3(lc.targetBeach.x, 1.5, lc.targetBeach.z);
      out.push({
        id: `lc-${lc.id}`,
        fleet: lc.fleet,
        kind: lc.rtsMoveTarget ? 'move' : 'assault',
        from: lc.position.clone(),
        to: goal.clone(),
      });
    }
    for (const gu of this.groundUnits) {
      if (!gu.alive || !gu.rtsMoveTarget) continue;
      out.push({
        id: `gu-${gu.id}`,
        fleet: gu.fleet,
        kind: 'move',
        from: gu.position.clone(),
        to: gu.rtsMoveTarget.clone(),
      });
    }
    return out;
  }

  /**
   * Manually deploys one embarked landing craft / amphibious tank from an alive amphibious carrier ship!
   * Honors `ship.targetIslandId` if assigned, picking the safest low-fire beach on that island.
   */
  public deployNextCraftFromShip(
    unitId: string,
    allowedFleet: FleetSide | 'both',
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): boolean {
    const ship = this.getAmphibiousShipById(unitId);
    if (!ship || !ship.alive) return false;
    if (allowedFleet !== 'both' && ship.fleet !== allowedFleet) return false;
    if (ship.craftList.length === 0) return false;

    const entry = ship.craftList.shift()!;
    let targetBeach: { x: number; z: number; inwardX: number; inwardZ: number } | null = null;
    let chosenIslandId: string | null = ship.targetIslandId ?? null;

    if (chosenIslandId) {
      targetBeach = this.pickOptimalBeachForIsland(chosenIslandId, ship.position.x, ship.position.z, ship.fleet);
    }

    if (!targetBeach) {
      let bestScore = Infinity;
      const enemyIslands = (this.mapConfig?.islands ?? []).filter((isl) =>
        (isl.capturePoints ?? []).some((cp) => cp.initialOwner !== ship.fleet) || isl.owner !== ship.fleet
      );
      const searchIslands = enemyIslands.length > 0 ? enemyIslands : this.mapConfig?.islands ?? [];
      for (const isl of searchIslands) {
        const candidate = this.pickOptimalBeachForIsland(isl.id, ship.position.x, ship.position.z, ship.fleet);
        if (candidate) {
          const d = Math.hypot(candidate.x - ship.position.x, candidate.z - ship.position.z);
          const sc = d + this.computeFireThreatAt(candidate.x, candidate.z, ship.fleet) * 240;
          if (sc < bestScore) {
            bestScore = sc;
            targetBeach = candidate;
            chosenIslandId = isl.id;
          }
        }
      }
    }
    if (!targetBeach) return false;

    const dirX = targetBeach.x - ship.position.x;
    const dirZ = targetBeach.z - ship.position.z;
    const len = Math.hypot(dirX, dirZ) || 1;
    const sx = ship.position.x + (dirX / len) * (ship.spec.length * 0.45 + 18);
    const sz = ship.position.z + (dirZ / len) * (ship.spec.length * 0.45 + 18);
    const firstCargo = entry.cargo[0];
    this.spawnLandingCraft(
      ship.fleet,
      sx,
      sz,
      targetBeach,
      firstCargo?.kind ?? 'infantry',
      firstCargo?.weapon
    );
    const spawned = this.landingCraft[this.landingCraft.length - 1];
    if (spawned) {
      spawned.cargoList = entry.cargo;
      spawned.targetIslandId = chosenIslandId;
    }

    onLog({
      time: battleTime,
      fleet: ship.fleet,
      severity: 'info',
      text: `🚤 ${ship.spec.nameCn} 已投放 ${entry.label}${ship.targetIslandName ? ` → ${ship.targetIslandName}` : ''}（剩余 ${ship.craftList.length} 艘）`,
    });
    return true;
  }

  /**
   * Spawns a player- or AI-deployed land unit, fortification, coastal battery, or airfield
   * purchased during the pre-battle economy deployment phase (with exact aircraft loadout!).
   */
  public spawnDeployedLandUnit(entry: DeployedLandEntry, fleet: FleetSide): void {
    if (entry.kind === 'tank' || entry.kind === 'artillery' || entry.kind === 'infantry') {
      this.spawnGroundUnit(entry.kind, fleet, entry.x, entry.z, entry.label, entry.weapon, entry.modelId);
      return;
    }
    if (entry.kind === 'coastal_battery') {
      const cbSpec = resolveCoastalBatteryModel(entry.modelId, entry.caliberMm, fleet);
      this.spawnCoastalBattery(
        {
          id: entry.id,
          label: entry.label || cbSpec.nameCn,
          modelId: cbSpec.id,
          x: entry.x,
          z: entry.z,
          heading: entry.heading,
          caliberMm: cbSpec.caliberMm,
          range: cbSpec.range,
          reloadTime: cbSpec.reloadTime,
          fleet,
        },
        fleet
      );
      return;
    }
    if (entry.kind === 'airfield') {
      this.spawnAirfield(
        {
          id: entry.id,
          label: entry.label,
          x: entry.x,
          z: entry.z,
          heading: entry.heading,
          length: 280,
          hangarCapacity: entry.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY,
          aircraftLoadout: entry.aircraftLoadout ?? [],
          aircraftReserve: 0,
          fighterReserve: 0,
          fleet,
        },
        fleet,
        true,
        entry.aircraftLoadout ?? []
      );
      return;
    }
    // Fortifications: aa_fort, pillbox, at_bunker, trench
    this.spawnFortification(
      {
        id: entry.id,
        label: entry.label,
        type: entry.kind,
        modelId: entry.modelId,
        x: entry.x,
        z: entry.z,
        heading: entry.heading,
        length: 70,
        fleet,
      },
      fleet
    );
  }

  /**
   * Fast partial reload for sandbox editing (drag-drawing / circular erasing trenches)
   * without rebuilding islands, airfields, batteries, or garrisons.
   */
  public reloadTrenchLines(map: MapConfig): void {
    const remaining: FortificationRuntime[] = [];
    for (const f of this.fortifications) {
      if (f.trenchLineId) {
        this.root.remove(f.mesh);
      } else {
        remaining.push(f);
      }
    }
    this.fortifications = remaining;
    for (const isl of map.islands) {
      for (const tl of isl.trenchLines ?? []) {
        this.spawnTrenchLine(tl, tl.fleet ?? isl.owner);
      }
    }
  }

  private spawnTrenchLine(line: TrenchLineSpec, fleet: FleetSide): void {
    if (!line.points || line.points.length < 2) return;
    const getH = (x: number, z: number) => this.terrain.getTerrainHeight(x, z);
    const segments = sliceTrenchIntoSegments(line, getH, 12);
    for (const seg of segments) {
      const built = buildTrenchSegmentMesh(seg, fleet, getH);
      this.root.add(built.group);
      this.fortifications.push({
        id: seg.id,
        label: `${line.label} #${seg.index + 1}`,
        type: 'trench',
        fleet,
        position: new THREE.Vector3(seg.centerX, seg.centerY + 2.2, seg.centerZ),
        heading: seg.heading,
        length: seg.length,
        damage: createFortificationDamage(true),
        destroyed: false,
        range: 340,
        reloadTime: 1.35,
        reloadTimer: 1 + Math.random() * 2,
        mesh: built.group,
        primaryMat: built.primaryMat,
        baseColorHex: 0xffffff,
        trenchLineId: line.id,
        trenchSegment: seg,
      });
    }
  }

  private spawnFortification(fort: FortificationSpec, fleet: FleetSide): void {
    const y = Math.max(1.0, this.terrain.getTerrainHeight(fort.x, fort.z));
    const heading = fort.heading ?? 0;
    const len = fort.length ?? 62;

    let g: THREE.Group;
    let turretGroup: THREE.Group | undefined;
    let primaryMat: THREE.MeshStandardMaterial;
    let aaSpec: AAGunModelSpec | undefined;
    let range = 420;
    let reloadTime = 1.0;

    if (fort.type === 'pillbox') {
      const built = buildPillboxModel(fleet);
      g = built.group;
      primaryMat = built.primaryMat;
      range = 430;
      reloadTime = 0.72;
    } else if (fort.type === 'at_bunker') {
      const built = buildATBunkerModel(fleet);
      g = built.group;
      turretGroup = built.turretGroup;
      primaryMat = built.primaryMat;
      range = 780;
      reloadTime = 4.0;
    } else if (fort.type === 'aa_fort') {
      aaSpec = resolveAAGunModel(fort.modelId, fleet);
      const built = buildAAGunFortModel(aaSpec, fleet);
      g = built.group;
      turretGroup = built.turretGroup;
      primaryMat = built.primaryMat;
      range = aaSpec.range;
      reloadTime = aaSpec.reloadTime;
    } else {
      const built = buildTrenchModel(len, fleet);
      g = built.group;
      primaryMat = built.primaryMat;
      range = 340;
      reloadTime = 1.25;
    }

    g.position.set(fort.x, y, fort.z);
    g.rotation.y = heading;

    const isTrench = fort.type === 'trench';
    const baseColorHex = isTrench || fort.type === 'aa_fort' ? 0x8b7e62 : 0x6b6f6a;

    this.root.add(g);
    this.fortifications.push({
      id: fort.id,
      label: aaSpec ? `${fort.label} (${aaSpec.nameCn})` : fort.label,
      type: fort.type,
      fleet,
      position: new THREE.Vector3(fort.x, y + 3.0, fort.z),
      heading,
      length: len,
      damage: createFortificationDamage(isTrench),
      destroyed: false,
      range,
      reloadTime,
      reloadTimer: 1 + Math.random() * 2,
      mesh: g,
      turretGroup,
      primaryMat,
      baseColorHex,
      aaSpec,
    });
  }

  private spawnLandingCraft(
    fleet: FleetSide,
    spawnX: number,
    spawnZ: number,
    beach: { x: number; z: number; inwardX: number; inwardZ: number },
    cargo: GroundUnitType,
    infantryWeapon?: InfantryWeaponType
  ): void {
    const built = buildLandingCraftModel(fleet, cargo);
    const g = built.group;
    g.position.set(spawnX, 0.4, spawnZ);
    this.root.add(g);

    this.landingCraft.push({
      id: this.nextId++,
      fleet,
      position: new THREE.Vector3(spawnX, 0.4, spawnZ),
      targetBeach: beach,
      cargo,
      infantryWeapon,
      speed: 38,
      damage: createLandingCraftDamage(),
      alive: true,
      wakeAccum: 0,
      mesh: g,
      hullMat: built.hullMat,
    });
  }

  private spawnGroundUnit(
    type: GroundUnitType,
    fleet: FleetSide,
    x: number,
    z: number,
    label: string,
    weapon?: InfantryWeaponType,
    modelId?: string
  ): void {
    const y = Math.max(0.5, this.terrain.getTerrainHeight(x, z));
    const isRed = fleet === 'teamA';

    let g: THREE.Group;
    let turretGroup: THREE.Group | undefined;
    let hullMat: THREE.MeshStandardMaterial | undefined;
    let baseColorHex = isRed ? 0x4f6142 : 0x73694f;
    let tankSpec: TankModelSpec | undefined;
    let artSpec: ArtilleryModelSpec | undefined;

    const infWeapon: InfantryWeaponType | undefined =
      type === 'infantry' ? weapon ?? INFANTRY_WEAPON_ROTATION[this.nextId % INFANTRY_WEAPON_ROTATION.length] : undefined;

    let maxHp = 110;
    let speed = 0;
    let range = 360;
    let reloadTime = 1.0;

    if (type === 'tank') {
      tankSpec = resolveTankModel(modelId, fleet);
      const built = buildTankModel(tankSpec, fleet);
      g = built.group;
      turretGroup = built.turretGroup;
      hullMat = built.hullMat;
      baseColorHex = tankSpec.hullColor;
      maxHp = Math.round(tankSpec.frontArmorMm * 3.4);
      speed = tankSpec.speed;
      range = tankSpec.range;
      reloadTime = tankSpec.reloadTime;
    } else if (type === 'artillery') {
      artSpec = resolveArtilleryModel(modelId, fleet);
      const built = buildArtilleryModel(artSpec, fleet);
      g = built.group;
      turretGroup = built.turretGroup;
      hullMat = built.hullMat;
      baseColorHex = artSpec.paintColor;
      maxHp = artSpec.caliberMm >= 150 ? 155 : 128;
      speed = 0;
      range = artSpec.range;
      reloadTime = artSpec.reloadTime;
    } else {
      g = buildInfantrySquadModel(fleet, infWeapon!);
      const baseInfHp = infWeapon === 'flamethrower' ? 135 : 115;
      maxHp = isRed ? Math.round(baseInfHp * 1.35) : baseInfHp;
      speed = infWeapon === 'mortar' ? 12.5 : 16.5;
      if (infWeapon === 'mg') {
        range = 360;
        reloadTime = 0.85;
      } else if (infWeapon === 'mortar') {
        range = 600;
        reloadTime = 4.2;
      } else if (infWeapon === 'grenade') {
        range = 190;
        reloadTime = 2.4;
      } else {
        range = 145;
        reloadTime = 0.72;
      }
    }

    g.position.set(x, y, z);
    this.root.add(g);

    const tankDmg = tankSpec
      ? createTankDamageFromProfile(
          tankSpec.frontArmorMm,
          tankSpec.sideArmorMm,
          tankSpec.rearArmorMm,
          tankSpec.crew
        )
      : undefined;

    this.groundUnits.push({
      id: this.nextId++,
      label,
      fleet,
      type,
      weapon: infWeapon,
      position: new THREE.Vector3(x, y, z),
      heading: 0,
      speed,
      range,
      reloadTime,
      reloadTimer: 0.8 + Math.random() * 1.8,
      hp: maxHp,
      maxHp,
      tankDamage: tankDmg,
      artDamage: type === 'artillery' ? createArtilleryDamage() : undefined,
      alive: true,
      mesh: g,
      turretGroup,
      hullMat,
      baseColorHex,
      tankSpec,
      artSpec,
    });
  }

  /**
   * Used by threat-aware naval AI when there are no defending enemy ships:
   * Destroyers / light ships check whether enemy coastal guns are still active before closing toward shore!
   */
  public getCoastalThreatInfo(attackerFleet: FleetSide): CoastalThreatInfo {
    if (!this.mapConfig?.isAmphibious) {
      return {
        hasEnemyIsland: false,
        activeBatteries: 0,
        maxCoastalRange: 0,
        islandCenter: null,
        islandAvoidRadius: 0,
      };
    }

    const enemyIslands = this.mapConfig.islands.filter((isl) => isl.owner !== attackerFleet);
    if (enemyIslands.length === 0) {
      return {
        hasEnemyIsland: false,
        activeBatteries: 0,
        maxCoastalRange: 0,
        islandCenter: null,
        islandAvoidRadius: 0,
      };
    }

    const primaryIsl = enemyIslands[0];
    let activeBatteries = 0;
    let maxCoastalRange = 0;
    for (const cb of this.batteries) {
      if (!cb.destroyed && cb.fleet !== attackerFleet) {
        activeBatteries++;
        if (cb.range > maxCoastalRange) maxCoastalRange = cb.range;
      }
    }

    return {
      hasEnemyIsland: true,
      activeBatteries,
      maxCoastalRange,
      islandCenter: new THREE.Vector3(primaryIsl.x, 0, primaryIsl.z),
      islandAvoidRadius: primaryIsl.avoidRadius,
    };
  }

  public getNearestEnemyGroundTarget(
    attackerFleet: FleetSide,
    fromPos: THREE.Vector3,
    maxGunRange?: number
  ): GroundTargetInfo | null {
    // 1. If maxGunRange is given, prioritize active Coastal Batteries INSIDE gun range first!
    if (maxGunRange && maxGunRange > 0) {
      let bestBatInRange: GroundTargetInfo | null = null;
      let bestBatDist = maxGunRange * 0.98;
      for (const cb of this.batteries) {
        if (cb.destroyed || cb.fleet === attackerFleet) continue;
        const d = fromPos.distanceTo(cb.position);
        if (d < bestBatDist) {
          bestBatDist = d;
          bestBatInRange = { id: cb.id, label: cb.label, fleet: cb.fleet, position: cb.position, radius: 22 };
        }
      }
      if (bestBatInRange) return bestBatInRange;

      // 2. Next, engage enemy ground troops or airfields INSIDE gun range to cover landing forces!
      let bestSupInRange: GroundTargetInfo | null = null;
      let bestSupDist = maxGunRange * 0.98;
      for (const gu of this.groundUnits) {
        if (!gu.alive || gu.fleet === attackerFleet) continue;
        const d = fromPos.distanceTo(gu.position);
        if (d < bestSupDist) {
          bestSupDist = d;
          bestSupInRange = { id: `gu-${gu.id}`, label: gu.label, fleet: gu.fleet, position: gu.position, radius: 16 };
        }
      }
      for (const af of this.airfields) {
        if (af.destroyed || af.fleet === attackerFleet) continue;
        const d = fromPos.distanceTo(af.position);
        if (d < bestSupDist) {
          bestSupDist = d;
          bestSupInRange = { id: af.id, label: af.label, fleet: af.fleet, position: af.position, radius: 40 };
        }
      }
      for (const fort of this.fortifications) {
        if (fort.destroyed || fort.fleet === attackerFleet) continue;
        const d = fromPos.distanceTo(fort.position);
        if (d < bestSupDist) {
          bestSupDist = d;
          bestSupInRange = { id: fort.id, label: fort.label, fleet: fort.fleet, position: fort.position, radius: fort.type === 'trench' ? 28 : 18 };
        }
      }
      if (bestSupInRange) return bestSupInRange;
    }

    // 3. Fallback (nothing in range yet): guide ship toward nearest active Coastal Battery, then Airfield, then Fortification, then Ground Unit!
    let best: GroundTargetInfo | null = null;
    let bestDist = Infinity;

    for (const cb of this.batteries) {
      if (cb.destroyed || cb.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(cb.position);
      if (d < bestDist) {
        bestDist = d;
        best = { id: cb.id, label: cb.label, fleet: cb.fleet, position: cb.position, radius: 22 };
      }
    }
    if (best) return best;

    for (const fort of this.fortifications) {
      if (fort.destroyed || fort.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(fort.position);
      if (d < bestDist) {
        bestDist = d;
        best = { id: fort.id, label: fort.label, fleet: fort.fleet, position: fort.position, radius: fort.type === 'trench' ? 28 : 18 };
      }
    }

    for (const af of this.airfields) {
      if (af.destroyed || af.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(af.position);
      if (d < bestDist) {
        bestDist = d;
        best = { id: af.id, label: af.label, fleet: af.fleet, position: af.position, radius: 40 };
      }
    }

    for (const gu of this.groundUnits) {
      if (!gu.alive || gu.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(gu.position);
      if (d < bestDist) {
        bestDist = d;
        best = { id: `gu-${gu.id}`, label: gu.label, fleet: gu.fleet, position: gu.position, radius: 16 };
      }
    }

    return best;
  }

  /**
   * Returns multiple distinct enemy ground targets sorted by proximity (and priority),
   * so bomber squadrons can split into sub-flights and strike multiple targets instead of piling onto one dot.
   */
  public getEnemyGroundTargets(
    attackerFleet: FleetSide,
    fromPos: THREE.Vector3,
    maxCount = 6
  ): GroundTargetInfo[] {
    const candidates: Array<{ info: GroundTargetInfo; score: number }> = [];

    for (const cb of this.batteries) {
      if (cb.destroyed || cb.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(cb.position);
      candidates.push({
        info: { id: `cb-${cb.id}`, label: cb.label, fleet: cb.fleet, position: cb.position, radius: 22 },
        score: d * 0.85,
      });
    }
    for (const af of this.airfields) {
      if (af.destroyed || af.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(af.position);
      candidates.push({
        info: { id: `af-${af.id}`, label: af.label, fleet: af.fleet, position: af.position, radius: 40 },
        score: d * 0.9,
      });
    }
    for (const fort of this.fortifications) {
      if (fort.destroyed || fort.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(fort.position);
      candidates.push({
        info: { id: `fort-${fort.id}`, label: fort.label, fleet: fort.fleet, position: fort.position, radius: 18 },
        score: d * 1.0,
      });
    }
    for (const gu of this.groundUnits) {
      if (!gu.alive || gu.fleet === attackerFleet) continue;
      const d = fromPos.distanceTo(gu.position);
      const mult = gu.type === 'tank' ? 0.92 : gu.type === 'artillery' ? 0.88 : 1.08;
      candidates.push({
        info: { id: `gu-${gu.id}`, label: gu.label, fleet: gu.fleet, position: gu.position, radius: 16 },
        score: d * mult,
      });
    }

    candidates.sort((a, b) => a.score - b.score);
    return candidates.slice(0, Math.max(1, maxCount)).map((c) => c.info);
  }

  /**
   * Builds rich ShoreTargetSnapshot entries with armor hardness, remaining structural integrity,
   * AA threat score, and strategic value for the carrier pre-launch Task & Loadout Allocator.
   */
  public getEnemyShoreTargetSnapshots(attackerFleet: FleetSide): ShoreTargetSnapshot[] {
    const out: ShoreTargetSnapshot[] = [];

    for (const cb of this.batteries) {
      if (cb.destroyed || cb.fleet === attackerFleet) continue;
      const rem = Math.max(0.05, (cb.damage.casemate + cb.damage.gunMount + cb.damage.magazine) / 3);
      out.push({
        id: `cb-${cb.id}`,
        label: cb.label,
        kind: 'battery',
        hardness: cb.modelSpec.hardness,
        position: cb.position.clone(),
        remainingIntegrity: rem,
        aaThreat: cb.modelSpec.aaThreat ?? 0.15,
        strategicValue: cb.modelSpec.caliberMm >= 300 ? 1.85 : cb.modelSpec.aaRange ? 1.4 : 1.5,
        radius: cb.modelSpec.caliberMm >= 300 ? 28 : 22,
      });
    }

    for (const af of this.airfields) {
      if (af.destroyed || af.fleet === attackerFleet) continue;
      const rem = Math.max(0.05, (af.damage.runway + af.damage.hangar + af.damage.controlTower + af.damage.fuelDepot) / 4);
      out.push({
        id: `af-${af.id}`,
        label: af.label,
        kind: 'airfield',
        hardness: 'medium',
        position: af.position.clone(),
        remainingIntegrity: rem,
        aaThreat: 0.45,
        strategicValue: 1.75,
        radius: 40,
      });
    }

    for (const fort of this.fortifications) {
      if (fort.destroyed || fort.fleet === attackerFleet) continue;
      const rem = Math.max(0.05, fort.damage.structure);
      const isAA = fort.type === 'aa_fort';
      const isAT = fort.type === 'at_bunker';
      const isTrench = fort.type === 'trench';
      out.push({
        id: `fort-${fort.id}`,
        label: fort.label,
        kind: isAA ? 'aa_fort' : isAT ? 'at_bunker' : isTrench ? 'trench' : 'pillbox',
        hardness: isAT ? 'hard' : fort.type === 'pillbox' ? 'medium' : 'soft',
        position: fort.position.clone(),
        remainingIntegrity: rem,
        aaThreat: isAA ? 0.95 : 0.08,
        strategicValue: isAA ? 1.35 : isAT ? 1.15 : isTrench ? 0.72 : 0.95,
        radius: isTrench ? 28 : 18,
      });
    }

    for (const gu of this.groundUnits) {
      if (!gu.alive || gu.fleet === attackerFleet) continue;
      const rem = gu.tankDamage
        ? Math.max(
            0.05,
            (gu.tankDamage.ammoRack +
              gu.tankDamage.engine +
              gu.tankDamage.gunBreech +
              gu.tankDamage.crewAlive / Math.max(1, gu.tankDamage.crewTotal)) /
              4
          )
        : gu.artDamage
        ? Math.max(0.05, (gu.artDamage.gunBarrel + gu.artDamage.carriage + gu.artDamage.crewAlive / Math.max(1, gu.artDamage.crewTotal)) / 3)
        : Math.max(0.05, gu.hp / Math.max(1, gu.maxHp));
      out.push({
        id: `gu-${gu.id}`,
        label: gu.label,
        kind: gu.type,
        hardness: gu.type === 'tank' ? 'hard' : gu.type === 'artillery' ? 'medium' : 'soft',
        position: gu.position.clone(),
        remainingIntegrity: rem,
        aaThreat: 0.04,
        strategicValue: gu.type === 'tank' ? 1.1 : gu.type === 'artillery' ? 1.05 : 0.65,
        radius: gu.type === 'tank' ? 14 : 16,
      });
    }

    return out;
  }

  public applyRTSMoveToUnits(
    unitIds: string[],
    targetPos: THREE.Vector3,
    allowedFleet: FleetSide | 'both'
  ): number {
    const idSet = new Set(unitIds);
    const matchedGround = this.groundUnits.filter(
      (g) => g.alive && idSet.has(`gu-${g.id}`) && (allowedFleet === 'both' || g.fleet === allowedFleet)
    );
    const matchedLC = this.landingCraft.filter(
      (lc) => lc.alive && idSet.has(`lc-${lc.id}`) && (allowedFleet === 'both' || lc.fleet === allowedFleet)
    );

    const gSpacing = 42;
    const gCols = Math.max(1, Math.ceil(Math.sqrt(matchedGround.length)));
    matchedGround.forEach((g, i) => {
      const col = i % gCols;
      const row = Math.floor(i / gCols);
      const ox = (col - (gCols - 1) * 0.5) * gSpacing;
      const oz = (row - Math.floor((matchedGround.length - 1) / gCols) * 0.5) * gSpacing;
      const tx = targetPos.x + ox;
      const tz = targetPos.z + oz;
      const th = this.terrain.getTerrainHeight(tx, tz);
      g.rtsMoveTarget = new THREE.Vector3(tx, Math.max(0.5, th), tz);
    });

    const lcCheck = this.terrain.validateBeachPlacement(targetPos.x, targetPos.z);
    if (lcCheck.ok) {
      const lcSpacing = 55;
      for (const lc of this.landingCraft) {
        if (lc.alive && idSet.has(`lc-${lc.id}`) && (allowedFleet === 'both' || lc.fleet === allowedFleet)) {
          const off = lcSpacing * 0;
          lc.rtsMoveTarget = new THREE.Vector3(targetPos.x + off, 0, targetPos.z);
        }
      }
    }
    let movedAmphib = 0;
    for (const as of this.amphibShips) {
      if (as.alive && idSet.has(`as-${as.id}`) && (allowedFleet === 'both' || as.fleet === allowedFleet)) {
        as.rtsMoveTarget = new THREE.Vector3(targetPos.x, 0.5, targetPos.z);
        movedAmphib++;
      }
    }

    return matchedGround.length + matchedLC.length + movedAmphib;
  }

  public applyRTSStopToUnits(unitIds: string[], allowedFleet: FleetSide | 'both'): number {
    const idSet = new Set(unitIds);
    let count = 0;
    for (const g of this.groundUnits) {
      if (g.alive && idSet.has(`gu-${g.id}`) && (allowedFleet === 'both' || g.fleet === allowedFleet)) {
        g.rtsMoveTarget = null;
        count++;
      }
    }
    for (const lc of this.landingCraft) {
      if (lc.alive && idSet.has(`lc-${lc.id}`) && (allowedFleet === 'both' || lc.fleet === allowedFleet)) {
        lc.rtsMoveTarget = null;
        count++;
      }
    }
    for (const as of this.amphibShips) {
      if (as.alive && idSet.has(`as-${as.id}`) && (allowedFleet === 'both' || as.fleet === allowedFleet)) {
        as.rtsMoveTarget = null;
        count++;
      }
    }
    return count;
  }

  public checkProjectileImpact(
    proj: Projectile,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): boolean {
    if (!this.mapConfig || (!this.mapConfig.isAmphibious && this.mapConfig.islands.length === 0)) return false;
    const terrainY = this.terrain.getTerrainHeight(proj.position.x, proj.position.z);

    // 1. Direct hit on floating Amphibious Carrier Ships (APA / LSD / LST)
    for (const as of this.amphibShips) {
      if (!as.alive || as.fleet === proj.ownerFleet) continue;
      const hitRad = Math.max(28, as.spec.length * 0.42);
      if (Math.hypot(proj.position.x - as.position.x, proj.position.z - as.position.z) <= hitRad && proj.position.y <= 34) {
        const dmg = Math.max(22, proj.spec.damage * (proj.spec.caliberMm >= 200 ? 110 : 58));
        as.hp -= dmg;
        this.effects.spawnHitExplosion(proj.position.clone(), as.hp <= 0 ? 'citadel' : 'penetration', proj.spec.caliberMm);
        if (as.hp <= 0) {
          as.hp = 0;
          as.alive = false;
          this.root.remove(as.mesh);
          onLog({
            time: battleTime,
            fleet: as.fleet,
            severity: 'sink',
            text: `💥 ${as.spec.nameCn} 被击沉，舰上未投放的 ${as.craftList.length} 艘登陆艇随之损失！`,
          });
          as.craftList = [];
        }
        return true;
      }
    }

    // 2. Direct hit on floating Landing Craft (Modular Hull Buoyancy / Engine / Ramp!)
    for (const lc of this.landingCraft) {
      if (!lc.alive || lc.fleet === proj.ownerFleet) continue;
      if (proj.position.distanceTo(lc.position) <= 19) {
        this.damageLandingCraft(lc, Math.max(0.45, proj.spec.damage * 1.15), proj.spec.caliberMm, battleTime, onLog);
        return true;
      }
    }

    // 2. Terrain impact (naval shell, aerial bomb, field artillery, or infantry mortar!)
    if (!proj.isTorpedo && terrainY >= 0 && proj.position.y <= terrainY + 2.6) {
      const impactPt = new THREE.Vector3(proj.position.x, terrainY + 1.0, proj.position.z);
      if (proj.spec.caliberMm <= 85) {
        this.effects.spawnMortarBlast(impactPt);
      } else {
        this.effects.spawnHitExplosion(
          impactPt,
          proj.spec.caliberMm >= 300 ? 'citadel' : 'penetration',
          proj.spec.caliberMm
        );
      }

      const blastR = proj.spec.caliberMm >= 300 ? 74 : proj.spec.caliberMm >= 150 ? 48 : 34;
      const dmgPower = Math.max(0.24, proj.spec.damage);

      for (const cb of this.batteries) {
        if (cb.destroyed || cb.fleet === proj.ownerFleet) continue;
        const d = impactPt.distanceTo(cb.position);
        if (d <= blastR) {
          const factor = 1 - (d / blastR) * 0.65;
          this.damageCoastalBattery(cb, 0.72 * dmgPower * factor, proj.ownerFleet, battleTime, onLog, false);
        }
      }

      for (const af of this.airfields) {
        if (af.destroyed || af.fleet === proj.ownerFleet) continue;
        const d = impactPt.distanceTo(af.position);
        if (d <= blastR + 52) {
          this.damageAirfield(af, 0.55 * dmgPower, proj.ownerFleet, battleTime, onLog);
        }
      }

      for (const fort of this.fortifications) {
        if (fort.destroyed || fort.fleet === proj.ownerFleet) continue;
        const d = impactPt.distanceTo(fort.position);
        if (d <= blastR + 12) {
          const factor = 1 - (d / (blastR + 12)) * 0.6;
          this.damageFortification(fort, 0.85 * dmgPower * factor, proj.ownerFleet, battleTime, onLog, false);
        }
      }

      for (const gu of this.groundUnits) {
        if (!gu.alive || gu.fleet === proj.ownerFleet) continue;
        const d = impactPt.distanceTo(gu.position);
        if (d <= blastR) {
          const falloff = 1 - (d / blastR) * 0.55;
          this.damageGroundUnit(
            gu,
            {
              attackerFleet: proj.ownerFleet,
              attackerLabel: proj.spec.label,
              attackerPos: impactPt,
              penetrationMm: proj.spec.penetrationMm,
              explosivePower: dmgPower * falloff * 1.15,
              infantryDmg: 92 * dmgPower * falloff,
              isSplash: true,
              caliberMm: proj.spec.caliberMm,
            },
            battleTime,
            onLog
          );
        }
      }

      this.syncAllXRayVisuals();
      return true;
    }

    return false;
  }

  private damageLandingCraft(
    lc: LandingCraftRuntime,
    power: number,
    caliberMm: number,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    const res = applyLandingCraftModularHit(lc.damage, power);
    this.effects.spawnHitExplosion(lc.position, 'penetration', caliberMm);
    if (res.sunk) {
      lc.alive = false;
      this.root.remove(lc.mesh);
      onLog({
        time: battleTime,
        fleet: lc.fleet,
        severity: 'hit',
        text: `💥 1 艘两栖登陆艇（${res.hitDesc}）在抢滩途中沉没！`,
      });
    }
  }

  private damageCoastalBattery(
    cb: CoastalBatteryRuntime,
    power: number,
    attackerFleet: FleetSide,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    isFlamethrower: boolean
  ): void {
    const prevRf = cb.damage.rangefinder;
    const armorDivisor = Math.max(0.55, cb.modelSpec.armorScale || 1.0);
    const res = applyCoastalBatteryModularHit(cb.damage, power / armorDivisor, isFlamethrower);
    if (res.detonated) {
      cb.destroyed = true;
      this.effects.spawnMagazineDetonation(cb.position, 140);
      onLog({
        time: battleTime,
        fleet: attackerFleet,
        severity: 'citadel',
        text: `💥 ${cb.label} 发生 ${res.hitDesc}`,
      });
    } else if (res.destroyed) {
      cb.destroyed = true;
      this.effects.spawnHitExplosion(cb.position, 'detonation', 380);
      onLog({
        time: battleTime,
        fleet: attackerFleet,
        severity: 'citadel',
        text: `💥 ${cb.label} 遭摧毁（${res.hitDesc}）！`,
      });
    } else if (prevRf > 0.1 && cb.damage.rangefinder <= 0.1) {
      onLog({
        time: battleTime,
        fleet: attackerFleet,
        severity: 'hit',
        text: `🎯 ${cb.label} ${res.hitDesc}！`,
      });
    }
  }

  private damageAirfield(
    af: AirfieldRuntime,
    power: number,
    attackerFleet: FleetSide,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    const res = applyAirfieldModularHit(af.damage, power);
    if (res.planesDestroyedOnGround > 0) {
      let rem = res.planesDestroyedOnGround;
      for (const entry of af.stock) {
        if (rem <= 0) break;
        const cut = Math.min(entry.count, rem);
        entry.count -= cut;
        rem -= cut;
      }
      this.syncAirfieldRoleTotals(af);
    }
    if (res.destroyed) {
      af.destroyed = true;
      this.effects.spawnHitExplosion(af.position, 'detonation', 406);
      onLog({
        time: battleTime,
        fleet: attackerFleet,
        severity: 'citadel',
        text: `💥 ${af.label} 瘫痪停飞（${res.hitDesc}）！`,
      });
    }
  }

  private damageFortification(
    fort: FortificationRuntime,
    power: number,
    attackerFleet: FleetSide,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    isFlamethrower: boolean
  ): void {
    const res = applyFortificationModularHit(fort.damage, power, isFlamethrower);
    if (res.destroyed) {
      fort.destroyed = true;
      if (fort.trenchSegment) {
        // Destroy only this logical segment, swapping its mesh to a scorched bomb crater & collapsed rubble
        this.root.remove(fort.mesh);
        const ruined = buildRuinedTrenchSegmentMesh(fort.trenchSegment, (x, z) =>
          this.terrain.getTerrainHeight(x, z)
        );
        this.root.add(ruined);
        fort.mesh = ruined;
      }
      this.effects.spawnHitExplosion(fort.position, res.cookoff ? 'detonation' : 'citadel', res.cookoff ? 240 : 150);
      onLog({
        time: battleTime,
        fleet: attackerFleet,
        severity: 'hit',
        text: `💥 ${fort.label} 被拔除（${res.hitDesc}）！`,
      });
    }
  }

  private damageGroundUnit(
    gu: GroundUnitRuntime,
    hit: {
      attackerFleet: FleetSide;
      attackerLabel: string;
      attackerPos: THREE.Vector3;
      penetrationMm: number;
      explosivePower: number;
      infantryDmg: number;
      isSplash: boolean;
      caliberMm: number;
    },
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    if (!gu.alive) return;

    if (gu.type === 'tank' && gu.tankDamage) {
      const incomingYaw = Math.atan2(hit.attackerPos.x - gu.position.x, hit.attackerPos.z - gu.position.z);
      const relAngle = normalizeAngle(incomingYaw - gu.heading);
      const res = applyTankModularHit(
        gu.tankDamage,
        hit.penetrationMm,
        hit.explosivePower,
        hit.isSplash,
        relAngle
      );

      if (res.outcome === 'ricochet' || res.outcome === 'nonpen') {
        this.effects.spawnHitExplosion(gu.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 'ricochet', 75);
        return;
      }

      if (res.outcome === 'ammo_detonation') {
        gu.alive = false;
        this.root.remove(gu.mesh);
        this.effects.spawnMagazineDetonation(gu.position, 82);
        onLog({
          time: battleTime,
          fleet: hit.attackerFleet,
          severity: 'citadel',
          text: `💥 ${gu.label} 遭击穿，${res.hitDesc}`,
        });
      } else if (res.destroyed) {
        gu.alive = false;
        this.root.remove(gu.mesh);
        this.effects.spawnHitExplosion(gu.position, 'citadel', 120);
        onLog({
          time: battleTime,
          fleet: hit.attackerFleet,
          severity: 'hit',
          text: `💥 ${gu.label} 被击毁（${res.hitDesc}）！`,
        });
      } else if (res.hitDesc.includes('履带') || res.hitDesc.includes('起火') || res.hitDesc.includes('炮闩')) {
        onLog({
          time: battleTime,
          fleet: gu.fleet,
          severity: 'hit',
          text: `🔧 ${gu.label} 模块受损：${res.hitDesc}`,
        });
      }
      return;
    }

    if (gu.type === 'artillery' && gu.artDamage) {
      const res = applyArtilleryModularHit(gu.artDamage, hit.explosivePower);
      if (res.destroyed) {
        gu.alive = false;
        this.root.remove(gu.mesh);
        this.effects.spawnHitExplosion(gu.position, res.ammoCookoff ? 'detonation' : 'penetration', res.ammoCookoff ? 200 : 100);
        onLog({
          time: battleTime,
          fleet: hit.attackerFleet,
          severity: 'hit',
          text: `💥 ${gu.label} 损毁（${res.hitDesc}）！`,
        });
      }
      return;
    }

    // Infantry keeps simple squad strength with trench cover mitigation!
    const coverMult = this.getTrenchCoverMultiplier(gu);
    gu.hp -= hit.infantryDmg * coverMult;
    if (gu.hp <= 0) {
      gu.alive = false;
      this.root.remove(gu.mesh);
      this.effects.spawnHitExplosion(gu.position, 'penetration', Math.min(75, hit.caliberMm));
    }
  }

  private getTrenchCoverMultiplier(gu: GroundUnitRuntime): number {
    if (gu.type !== 'infantry') return 1.0;
    for (const f of this.fortifications) {
      if (f.destroyed || f.type !== 'trench' || f.fleet !== gu.fleet) continue;
      const coverDist = f.trenchSegment ? Math.max(22, f.length * 1.45) : Math.max(55, f.length * 0.95);
      if (gu.position.distanceTo(f.position) <= coverDist) {
        // Trench cover scales with trench parapet structural integrity!
        return THREE.MathUtils.lerp(0.85, 0.48, f.damage.structure);
      }
    }
    return 1.0;
  }

  public update(
    dt: number,
    battleTime: number,
    teamA: Battleship[],
    teamB: Battleship[],
    onLog: (entry: BattleLogEntry) => void,
    findEnemyAircraft?: (
      friendlyFleet: FleetSide,
      fromPos: THREE.Vector3,
      maxRange: number
    ) => { position: THREE.Vector3; velocity: THREE.Vector3 } | null
  ): { shoreShells: ShoreFiredShell[]; airLaunches: AirfieldLaunchEvent[]; aaFires: LandAAFireEvent[] } {
    const shoreShells: ShoreFiredShell[] = [];
    const airLaunches: AirfieldLaunchEvent[] = [];
    const aaFires: LandAAFireEvent[] = [];

    if (!this.mapConfig || (!this.mapConfig.isAmphibious && this.mapConfig.islands.length === 0)) {
      return { shoreShells, airLaunches, aaFires };
    }

    const attackerFleet = this.mapConfig.amphibiousAttacker ?? 'teamA';
    const defenderFleet: FleetSide = attackerFleet === 'teamA' ? 'teamB' : 'teamA';
    const attackerShips = (attackerFleet === 'teamA' ? teamA : teamB).filter((s) => s.statusState === 'combat');
    const summaryNow = this.getSummary();

    // 1. Dispatch Amphibious Landing Craft Waves (ONLY when NO player-controlled amphibious ships / eco-deploy mode!)
    const currentAttackerGround = this.groundUnits.filter((g) => g.alive && g.fleet === attackerFleet).length;
    if (
      !this.disableAutoWaves &&
      this.amphibShips.length === 0 &&
      this.mapConfig.isAmphibious &&
      attackerShips.length > 0 &&
      !summaryNow.islandConquered &&
      currentAttackerGround < 18 &&
      this.landingCraft.length < 8
    ) {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.waveTimer = Math.max(6, this.battleConfig.amphibious.landingWaveIntervalSec);
        this.wavesDispatched++;
        const targetIslands = this.mapConfig.islands.filter(
          (isl) => isl.owner !== attackerFleet && isl.beaches.length > 0
        );
        if (targetIslands.length > 0 && this.getUnitCap('landing_craft') > 0) {
          const isl = targetIslands[this.wavesDispatched % targetIslands.length];
          const rawCargoOrder: GroundUnitType[] = ['infantry', 'tank', 'infantry', 'infantry', 'artillery'];
          const allowedCargo = rawCargoOrder.filter((gt) => this.getUnitCap(gt as PVPExtraUnitType) > 0);
          let launchedCount = 0;
          const lcCap = this.getUnitCap('landing_craft');

          if (allowedCargo.length > 0) {
            isl.beaches.forEach((beach, idx) => {
              const curLC = this.landingCraft.filter((l) => l.alive && l.fleet === attackerFleet).length;
              if (curLC >= lcCap) return;
              // Pick cargo type that hasn't hit its active ground unit limit
              let cargo: GroundUnitType | null = null;
              for (let tryOff = 0; tryOff < allowedCargo.length; tryOff++) {
                const cand = allowedCargo[(this.wavesDispatched + idx + tryOff) % allowedCargo.length];
                const curG = this.groundUnits.filter((g) => g.alive && g.fleet === attackerFleet && g.type === cand).length;
                if (curG < this.getUnitCap(cand as PVPExtraUnitType)) {
                  cargo = cand;
                  break;
                }
              }
              if (!cargo) return;
              const outX = beach.x - beach.inwardX;
              const outZ = beach.z - beach.inwardZ;
              const outLen = Math.hypot(outX, outZ) || 1;
              const spawnX = beach.x + (outX / outLen) * 320 + (Math.random() - 0.5) * 55;
              const spawnZ = beach.z + (outZ / outLen) * 320 + (Math.random() - 0.5) * 55;
              const weapon =
                cargo === 'infantry'
                  ? INFANTRY_WEAPON_ROTATION[(this.wavesDispatched * 2 + idx) % INFANTRY_WEAPON_ROTATION.length]
                  : undefined;
              this.spawnLandingCraft(attackerFleet, spawnX, spawnZ, beach, cargo, weapon);
              launchedCount++;
            });
          }
          if (launchedCount > 0) {
            onLog({
              time: battleTime,
              fleet: attackerFleet,
              severity: 'info',
              text: `🚤 第 ${this.wavesDispatched} 波两栖登陆艇（共 ${launchedCount} 艘）向 ${isl.name} 抢滩！`,
            });
          }
        }
      }
    }

    // 1b. Defender Reserve Counter-Attacks from remaining held Capture Points!
    const heldDefenderCPs = this.capturePoints.filter((cp) => cp.owner === defenderFleet);
    const currentDefenderGround = this.groundUnits.filter((g) => g.alive && g.fleet === defenderFleet).length;
    if (heldDefenderCPs.length > 0 && this.defenderReservesLeft > 0 && currentDefenderGround < 16 && !summaryNow.islandConquered) {
      this.defenderReinforceTimer -= dt;
      if (this.defenderReinforceTimer <= 0) {
        this.defenderReinforceTimer = 17.5;
        this.defenderReinforceCount++;
        const spawnCP = heldDefenderCPs[this.defenderReinforceCount % heldDefenderCPs.length];
        const batch = Math.min(2, this.defenderReservesLeft);
        this.defenderReservesLeft -= batch;
        let spawnedDef = 0;
        for (let k = 0; k < batch; k++) {
          const wantTank = k === 0 && this.defenderReinforceCount % 3 === 0;
          const curDefTanks = this.groundUnits.filter((g) => g.alive && g.fleet === defenderFleet && g.type === 'tank').length;
          const curDefInf = this.groundUnits.filter((g) => g.alive && g.fleet === defenderFleet && g.type === 'infantry').length;
          const canTank = curDefTanks < this.getUnitCap('tank');
          const canInf = curDefInf < this.getUnitCap('infantry');
          const ang = Math.random() * Math.PI * 2;
          const sx = spawnCP.position.x + Math.cos(ang) * 42;
          const sz = spawnCP.position.z + Math.sin(ang) * 42;
          if (wantTank && canTank) {
            this.spawnGroundUnit('tank', defenderFleet, sx, sz, `守岛反击九七式坦克`);
            spawnedDef++;
          } else if (canInf) {
            const w = INFANTRY_WEAPON_ROTATION[(this.defenderReinforceCount + k) % INFANTRY_WEAPON_ROTATION.length];
            const wName =
              w === 'flamethrower' ? '喷火反击班' : w === 'mortar' ? '迫击炮支援班' : w === 'grenade' ? '手榴弹敢死班' : '重机枪增援班';
            this.spawnGroundUnit('infantry', defenderFleet, sx, sz, `守岛坑道${wName}`, w);
            spawnedDef++;
          } else if (canTank) {
            this.spawnGroundUnit('tank', defenderFleet, sx, sz, `守岛反击九七式坦克`);
            spawnedDef++;
          }
        }
        if (spawnedDef > 0) {
          onLog({
            time: battleTime,
            fleet: defenderFleet,
            severity: 'info',
            text: `🪖 守军从据点 [${spawnCP.code}] ${spawnCP.name} 地下坑道派出 ${spawnedDef} 支预备队反扑（剩余预备队 ${this.defenderReservesLeft}）！`,
          });
        }
      }
    }

    // 2. Step Landing Craft -> Beach Landing & Unloading
    for (let i = this.landingCraft.length - 1; i >= 0; i--) {
      const lc = this.landingCraft[i];
      if (!lc.alive) {
        this.landingCraft.splice(i, 1);
        continue;
      }

      // Tick modular flooding & fire on landing craft!
      if (stepLandingCraftDamage(lc.damage, dt)) {
        lc.alive = false;
        this.root.remove(lc.mesh);
        this.landingCraft.splice(i, 1);
        onLog({
          time: battleTime,
          fleet: lc.fleet,
          severity: 'flood',
          text: `🌊 1 艘两栖登陆艇因破口进水浮力耗尽沉没！`,
        });
        continue;
      }
      if (lc.damage.onFire && Math.random() < dt * 2.5) {
        this.effects.spawnFirePlume(lc.position);
      }

      const lcGoal = lc.rtsMoveTarget ?? lc.targetBeach;
      let dx = lcGoal.x - lc.position.x;
      let dz = lcGoal.z - lc.position.z;
      const dist = Math.hypot(dx, dz);

      // En-route fire-density avoidance: gently curve around dense coastal battery / bunker fire zones
      if (dist > 140) {
        const baseX = dx / (dist || 1);
        const baseZ = dz / (dist || 1);
        const perpX = -baseZ;
        const perpZ = baseX;
        const lookAhead = Math.min(260, dist * 0.55);
        const ax = lc.position.x + baseX * lookAhead;
        const az = lc.position.z + baseZ * lookAhead;
        const threatFwd = this.computeFireThreatAt(ax, az, lc.fleet);
        if (threatFwd > 0.6) {
          const threatL = this.computeFireThreatAt(ax + perpX * 160, az + perpZ * 160, lc.fleet);
          const threatR = this.computeFireThreatAt(ax - perpX * 160, az - perpZ * 160, lc.fleet);
          const steerSign = threatL <= threatR ? 1 : -1;
          const steerAmt = Math.min(0.75, threatFwd * 0.22);
          dx = (baseX + perpX * steerSign * steerAmt) * dist;
          dz = (baseZ + perpZ * steerSign * steerAmt) * dist;
        }
      }

      const heading = Math.atan2(dx, dz);
      const curZone = this.terrain.getCoastalZone(lc.position.x, lc.position.z);
      const reefSlow =
        curZone.kind === 'reef'
          ? lc.cargo === 'tank'
            ? 0.72
            : 0.45
          : 1.0;
      const effSpeed = lc.speed * (0.25 + 0.75 * lc.damage.engine) * reefSlow;

      const nextX = lc.position.x + Math.sin(heading) * effSpeed * dt;
      const nextZ = lc.position.z + Math.cos(heading) * effSpeed * dt;
      const nextZone = this.terrain.getCoastalZone(nextX, nextZ);

      // Block beaching on steep red cliffs: divert automatically to nearest passable green beach
      if (nextZone.kind === 'cliff') {
        const altBeach = nextZone.islandId
          ? this.terrain.findBestBeachLandingPoint(nextZone.islandId, lc.position.x, lc.position.z)
          : null;
        if (altBeach) {
          lc.targetBeach = altBeach;
          lc.rtsMoveTarget = null;
        }
        continue;
      }

      lc.position.x = nextX;
      lc.position.z = nextZ;
      lc.position.y = 0.4 - (1 - lc.damage.buoyancy) * 1.1;
      lc.mesh.position.copy(lc.position);
      lc.mesh.rotation.y = heading;

      lc.wakeAccum += dt;
      if (lc.wakeAccum >= 0.25) {
        lc.wakeAccum = 0;
        this.effects.spawnWake(lc.position, 6);
      }

      const groundH = this.terrain.getTerrainHeight(lc.position.x, lc.position.z);
      if (dist < 26 || groundH >= 0.5) {
        const unloadX = THREE.MathUtils.lerp(lc.position.x, lc.targetBeach.inwardX, 0.38);
        const unloadZ = THREE.MathUtils.lerp(lc.position.z, lc.targetBeach.inwardZ, 0.38);
        if (lc.cargoList && lc.cargoList.length > 0) {
          lc.cargoList.forEach((it, idx) => {
            const ox = (idx - (lc.cargoList!.length - 1) * 0.5) * 18;
            this.spawnGroundUnit(it.kind, lc.fleet, unloadX + ox, unloadZ, it.label, it.weapon, it.modelId);
          });
        } else {
          let unitLabel = '海军陆战队步兵班';
          if (lc.cargo === 'tank') {
            unitLabel = 'M4 谢尔曼登陆坦克';
          } else if (lc.cargo === 'artillery') {
            unitLabel = '105mm 登陆野战炮';
          } else {
            unitLabel =
              lc.infantryWeapon === 'flamethrower'
                ? '陆战队 M2 喷火工兵班'
                : lc.infantryWeapon === 'mortar'
                ? '陆战队 60mm 迫击炮班'
                : lc.infantryWeapon === 'grenade'
                ? '陆战队手榴弹突击班'
                : '陆战队重机枪火力班';
          }
          this.spawnGroundUnit(lc.cargo, lc.fleet, unloadX, unloadZ, unitLabel, lc.infantryWeapon);
        }
        this.root.remove(lc.mesh);
        this.landingCraft.splice(i, 1);
      }
    }

    // 2b. Step Amphibious Carrier Ships (player/AI RTS movement!)
    for (const as of this.amphibShips) {
      if (!as.alive) continue;
      if (as.rtsMoveTarget) {
        const dx = as.rtsMoveTarget.x - as.position.x;
        const dz = as.rtsMoveTarget.z - as.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 45) {
          as.rtsMoveTarget = null;
        } else {
          const yaw = Math.atan2(dx, dz);
          const nx = as.position.x + Math.sin(yaw) * as.spec.speed * dt;
          const nz = as.position.z + Math.cos(yaw) * as.spec.speed * dt;
          if (this.terrain.getTerrainHeight(nx, nz) < 0.3) {
            as.heading = yaw;
            as.position.set(nx, 0.5, nz);
            as.mesh.position.copy(as.position);
            as.mesh.rotation.y = yaw;
            as.wakeAccum += dt;
            if (as.wakeAccum >= 0.35) {
              as.wakeAccum = 0;
              this.effects.spawnWake(as.position, 14);
            }
          } else {
            as.rtsMoveTarget = null;
          }
        }
      }
    }

    // 3. Battlefield V–Style Multi-Point Capture Logic!
    const capSpeed = Math.max(0.25, this.battleConfig.amphibious.captureSpeed);
    for (const cp of this.capturePoints) {
      let redWeight = 0;
      let blueWeight = 0;
      for (const gu of this.groundUnits) {
        if (!gu.alive || gu.type === 'artillery') continue;
        const d = Math.hypot(gu.position.x - cp.position.x, gu.position.z - cp.position.z);
        if (d <= cp.radius) {
          const w = gu.type === 'tank' ? 1.5 : 1.0;
          if (gu.fleet === 'teamA') redWeight += w;
          else blueWeight += w;
        }
      }

      cp.contested = redWeight > 0 && blueWeight > 0;
      const prevOwner = cp.owner;

      if (!cp.contested && redWeight !== blueWeight) {
        const net = THREE.MathUtils.clamp(redWeight - blueWeight, -4, 4);
        cp.progress = THREE.MathUtils.clamp(cp.progress + net * 0.048 * capSpeed * dt, -1, 1);

        if (cp.progress >= 0.99 && cp.owner !== 'teamA') {
          cp.owner = 'teamA';
          onLog({
            time: battleTime,
            fleet: 'teamA',
            severity: 'sink',
            text: `🚩 红方陆军成功攻占战略据点 [${cp.code}] ${cp.name}！`,
          });
        } else if (cp.progress <= -0.99 && cp.owner !== 'teamB') {
          cp.owner = 'teamB';
          onLog({
            time: battleTime,
            fleet: 'teamB',
            severity: 'sink',
            text: `🚩 蓝方守军成功夺回战略据点 [${cp.code}] ${cp.name}！`,
          });
        } else if (Math.abs(cp.progress) < 0.08 && prevOwner !== 'neutral') {
          cp.owner = 'neutral';
          onLog({
            time: battleTime,
            fleet: net > 0 ? 'teamA' : 'teamB',
            severity: 'info',
            text: `⚡ 据点 [${cp.code}] ${cp.name} 已被清空，进入中立争夺！`,
          });
        }
      }

      // Sync 3D flagpole height & ring glow color live!
      const strength = Math.abs(cp.progress);
      cp.flagMesh.position.y = THREE.MathUtils.lerp(12, cp.poleHeight - 10, strength);
      const colHex = cp.contested
        ? 0xfacc15
        : cp.progress > 0.12
        ? 0xff5a3d
        : cp.progress < -0.12
        ? 0x38bdf8
        : 0xe2e8f0;
      (cp.flagMesh.material as THREE.MeshBasicMaterial).color.setHex(colHex);
      (cp.ringLine.material as THREE.LineBasicMaterial).color.setHex(colHex);
    }

    // 4. Coastal Defense Batteries Fire at Enemy Warships, Landing Craft & (if Dual-Purpose) Aircraft
    for (const cb of this.batteries) {
      if (cb.destroyed) continue;
      if (cb.reloadTimer > 0) cb.reloadTimer -= dt;
      if (cb.aaReloadTimer > 0) cb.aaReloadTimer -= dt;

      // Dual-purpose Cat 1 coastal batteries (90mm / 88mm / 120mm) also fire flak at hostile aircraft!
      if (cb.modelSpec.aaRange && findEnemyAircraft) {
        const plane = findEnemyAircraft(cb.fleet, cb.position, cb.modelSpec.aaRange);
        if (plane) {
          const planeYaw = Math.atan2(plane.position.x - cb.position.x, plane.position.z - cb.position.z);
          cb.turretGroup.rotation.y = normalizeAngle(planeYaw - cb.baseHeading);
          const horizD = Math.max(10, Math.hypot(plane.position.x - cb.position.x, plane.position.z - cb.position.z));
          const elev = Math.atan2(Math.max(10, plane.position.y - cb.position.y), horizD);
          cb.barrelGroup.rotation.x = -Math.min(cb.maxPitchRad, elev);
          if (cb.aaReloadTimer <= 0) {
            cb.aaReloadTimer = (cb.modelSpec.aaReload ?? 1.8) * (0.85 + Math.random() * 0.3);
            aaFires.push({
              fleet: cb.fleet,
              label: cb.label,
              origin: cb.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
              targetPos: plane.position,
              targetVel: plane.velocity,
            });
          }
          continue;
        }
      }

      const isRestrictedArc = cb.yawHalfArcRad < Math.PI * 0.98;
      const isWithinFiringArc = (pos: THREE.Vector3): boolean => {
        if (!isRestrictedArc) return true;
        const wYaw = Math.atan2(pos.x - cb.position.x, pos.z - cb.position.z);
        return Math.abs(normalizeAngle(wYaw - cb.baseHeading)) <= cb.yawHalfArcRad;
      };

      const enemyShips = (cb.fleet === 'teamA' ? teamB : teamA).filter((s) => !s.isSinking());
      let targetPos: THREE.Vector3 | null = null;
      let targetVel = new THREE.Vector3();
      let bestDist = cb.range;

      for (const s of enemyShips) {
        const d = cb.position.distanceTo(s.position);
        if (d < bestDist && isWithinFiringArc(s.position)) {
          bestDist = d;
          targetPos = s.position.clone().add(new THREE.Vector3(0, s.config.freeboard * 0.5, 0));
          targetVel = s.velocity.clone();
        }
      }
      for (const lc of this.landingCraft) {
        if (!lc.alive || lc.fleet === cb.fleet) continue;
        const d = cb.position.distanceTo(lc.position);
        if (d < bestDist * 0.72 && isWithinFiringArc(lc.position)) {
          bestDist = d;
          targetPos = lc.position.clone();
          targetVel.set(0, 0, 0);
        }
      }

      if (!targetPos) continue;

      const ms = cb.modelSpec;
      const shellSpec: TurretSpec = {
        id: cb.id,
        label: cb.label,
        category: 'main',
        caliberMm: cb.caliberMm,
        barrels: ms.barrels,
        shellType: ms.shellType,
        position: [0, 0, 0],
        restYaw: 0,
        arcHalfWidth: cb.yawHalfArcRad,
        minRange: 100,
        maxRange: cb.range,
        reloadTime: cb.reloadTime,
        muzzleVelocity: ms.muzzleVelocity,
        dragCoeff: 0.00013,
        damage: ms.damage,
        penetrationMm: ms.penetrationMm,
        fireChance: ms.shellType === 'HE' ? 0.24 : 0.14,
        floodChance: cb.caliberMm >= 200 ? 0.30 : 0.18,
        dispersionRad: cb.damage.rangefinder <= 0.1 ? 0.028 : THREE.MathUtils.lerp(0.020, 0.0085, cb.damage.rangefinder),
        traverseSpeed: 0.5,
        elevationSpeed: 0.5,
        maxElevation: cb.maxPitchRad,
        barrelLength: 13,
        turretScale: 1,
      };

      const sol = solveBallisticSolution(cb.position, targetPos, targetVel, shellSpec);
      if (!sol.valid) continue;

      const relYaw = normalizeAngle(sol.worldYaw - cb.baseHeading);
      if (isRestrictedArc && Math.abs(relYaw) > cb.yawHalfArcRad) continue;
      const clampedPitch = Math.max(-0.08, Math.min(cb.maxPitchRad, sol.pitch));

      cb.turretGroup.rotation.y = THREE.MathUtils.clamp(relYaw, -cb.yawHalfArcRad, cb.yawHalfArcRad);
      cb.barrelGroup.rotation.x = -clampedPitch;

      if (cb.reloadTimer <= 0) {
        cb.reloadTimer = cb.reloadTime * (0.9 + Math.random() * 0.2);
        const barrelCount = Math.max(1, ms.barrels);
        cb.mesh.updateMatrixWorld(true);
        for (let b = 0; b < barrelCount; b++) {
          const yaw = sol.worldYaw + (Math.random() - 0.5) * shellSpec.dispersionRad;
          const pitch = Math.max(0.02, sol.pitch + (Math.random() - 0.5) * shellSpec.dispersionRad * 0.38);
          const hv = Math.cos(pitch) * shellSpec.muzzleVelocity;
          const vel = new THREE.Vector3(Math.sin(yaw) * hv, Math.sin(pitch) * shellSpec.muzzleVelocity, Math.cos(yaw) * hv);
          const muzzle = new THREE.Vector3();
          if (cb.muzzlePoints[b]) {
            cb.muzzlePoints[b].getWorldPosition(muzzle);
          } else {
            muzzle.copy(cb.position).addScaledVector(vel.clone().normalize(), 13);
          }
          this.effects.spawnMuzzleFlash(muzzle, vel.clone().normalize(), cb.caliberMm);
          shoreShells.push({ fleet: cb.fleet, label: cb.label, muzzlePos: muzzle, velocity: vel, spec: shellSpec });
        }
      }
    }

    // 5. Island Airfields Launch Land-Based Fighters & Bombers (and flip ownership if airfield CP is captured!)
    for (const af of this.airfields) {
      if (af.destroyed) {
        af.smokeAccum += dt;
        if (af.smokeAccum >= 0.35) {
          af.smokeAccum = 0;
          this.effects.spawnFirePlume(af.position);
        }
        continue;
      }

      // Sync airfield ownership with nearest capture point if co-located!
      const nearCP = this.capturePoints.find(
        (cp) => cp.position.distanceTo(af.position) < cp.radius + 30
      );
      if (nearCP && nearCP.owner !== 'neutral' && nearCP.owner !== af.fleet) {
        af.fleet = nearCP.owner;
        af.capturedBy = nearCP.owner;
        (af.flagMesh.material as THREE.MeshBasicMaterial).color.setHex(
          af.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8
        );
        onLog({
          time: battleTime,
          fleet: af.fleet,
          severity: 'sink',
          text: `✈ 随着据点 [${nearCP.code}] 易手，${af.label} 已被接管！`,
        });
      }

      if (af.damage.onFire) {
        af.smokeAccum += dt;
        if (af.smokeAccum >= 0.45) {
          af.smokeAccum = 0;
          this.effects.spawnFirePlume(af.position);
        }
      }

      const towerRate = 0.45 + 0.55 * af.damage.controlTower;
      const enemyShips = (af.fleet === 'teamA' ? teamB : teamA).filter((s) => !s.isSinking());
      if (enemyShips.length === 0 || af.damage.runway < 0.25) continue;

      af.fighterTimer -= dt * towerRate;
      const availFighters = af.stock.filter((e) => e.count > 0 && getAircraftModel(e.modelId).role === 'fighter');
      if (af.fighterTimer <= 0 && availFighters.length > 0) {
        const picked = availFighters[af.nextFighterCursor % availFighters.length];
        af.nextFighterCursor++;
        const cnt = Math.min(4, picked.count);
        picked.count -= cnt;
        this.syncAirfieldRoleTotals(af);
        af.fighterTimer = 28;
        airLaunches.push({
          fleet: af.fleet,
          label: af.label,
          position: af.position.clone(),
          heading: af.heading,
          role: 'fighter',
          modelId: picked.modelId,
          count: cnt,
          target: null,
        });
      }

      af.launchTimer -= dt * towerRate;
      const availStrikes = af.stock.filter((e) => e.count > 0 && getAircraftModel(e.modelId).role !== 'fighter');
      if (af.launchTimer <= 0 && availStrikes.length > 0) {
        const picked = availStrikes[af.nextStrikeCursor % availStrikes.length];
        af.nextStrikeCursor++;
        const modelSpec = getAircraftModel(picked.modelId);
        const cnt = Math.min(6, picked.count);
        if (cnt > 0) {
          picked.count -= cnt;
          // Scramble 2-3 escort fighters alongside strike wave if runway has fighters in stock!
          let escortModelId: AircraftModelId | undefined;
          let escortCount = 0;
          const availEscortF = af.stock.filter((e) => e.count > 0 && getAircraftModel(e.modelId).role === 'fighter');
          if (availEscortF.length > 0) {
            const efEntry = availEscortF[af.nextFighterCursor % availEscortF.length];
            af.nextFighterCursor++;
            escortCount = Math.min(3, efEntry.count);
            if (escortCount > 0) {
              efEntry.count -= escortCount;
              escortModelId = efEntry.modelId;
            }
          }
          this.syncAirfieldRoleTotals(af);
          af.launchTimer = 27;
          const enemyCVs = enemyShips.filter((s) => s.config.category === 'CV');
          const pool = enemyCVs.length > 0 ? enemyCVs : enemyShips;
          const target = pool[Math.floor(Math.random() * pool.length)];
          airLaunches.push({
            fleet: af.fleet,
            label: af.label,
            position: af.position.clone(),
            heading: af.heading,
            role: modelSpec.role as 'dive_bomber' | 'torp_bomber',
            modelId: picked.modelId,
            count: cnt,
            target,
            escortModelId,
            escortCount: escortCount > 0 ? escortCount : undefined,
          });
        }
      }
    }

    // 5b. Land Fortifications & Trenches Combat (Pillboxes, AT Bunkers, AA Flak Forts, Trenches!)
    for (const fort of this.fortifications) {
      if (fort.destroyed) {
        if (Math.random() < dt * 1.4) this.effects.spawnFirePlume(fort.position);
        continue;
      }
      if (fort.reloadTimer > 0) fort.reloadTimer -= dt;

      if (fort.type === 'aa_fort') {
        // AA Flak Fort engages hostile aircraft overhead with real 3D timed-fuze AA shells!
        if (findEnemyAircraft) {
          const plane = findEnemyAircraft(fort.fleet, fort.position, fort.range);
          if (plane) {
            if (fort.turretGroup) {
              fort.turretGroup.rotation.y =
                Math.atan2(plane.position.x - fort.position.x, plane.position.z - fort.position.z) - fort.heading;
            }
            if (fort.reloadTimer <= 0) {
              fort.reloadTimer = fort.reloadTime * (0.85 + Math.random() * 0.3);
              const bursts = fort.aaSpec?.burstCount ?? 1;
              for (let b = 0; b < bursts; b++) {
                aaFires.push({
                  fleet: fort.fleet,
                  label: fort.label,
                  origin: fort.position.clone().add(new THREE.Vector3((b - (bursts - 1) * 0.5) * 0.8, 3.5, 0)),
                  targetPos: plane.position,
                  targetVel: plane.velocity,
                });
              }
            }
          }
        }
        continue;
      }

      // Pillboxes, AT Bunkers & Trenches engage approaching enemy ground units & landing craft!
      let bestU: GroundUnitRuntime | null = null;
      let bestLC: LandingCraftRuntime | null = null;
      let bestD = fort.range;

      for (const gu of this.groundUnits) {
        if (!gu.alive || gu.fleet === fort.fleet) continue;
        const d = fort.position.distanceTo(gu.position);
        // AT Bunkers strongly prioritize tanks!
        const weight = fort.type === 'at_bunker' && gu.type === 'tank' ? 0.55 : 1.0;
        if (d * weight < bestD) {
          bestD = d;
          bestU = gu;
          bestLC = null;
        }
      }
      if (fort.type === 'at_bunker' || fort.type === 'pillbox') {
        for (const lc of this.landingCraft) {
          if (!lc.alive || lc.fleet === fort.fleet) continue;
          const d = fort.position.distanceTo(lc.position);
          if (d < bestD) {
            bestD = d;
            bestU = null;
            bestLC = lc;
          }
        }
      }

      const tgtPos = bestU?.position ?? bestLC?.position ?? null;
      if (!tgtPos) continue;

      if (fort.turretGroup) {
        fort.turretGroup.rotation.y =
          Math.atan2(tgtPos.x - fort.position.x, tgtPos.z - fort.position.z) - fort.heading;
      }

      if (fort.reloadTimer <= 0) {
        fort.reloadTimer = fort.reloadTime * (0.85 + Math.random() * 0.3);
        const origin = fort.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        const dir = tgtPos.clone().sub(origin).normalize();
        this.effects.spawnAirTracer(origin, dir, fort.fleet);
        if (fort.type === 'at_bunker') {
          this.effects.spawnMuzzleFlash(origin, dir, 75);
        }

        const dmg = fort.type === 'at_bunker' ? 62 : fort.type === 'pillbox' ? 22 : 14;
        if (bestU) {
          this.damageGroundUnit(
            bestU,
            {
              attackerFleet: fort.fleet,
              attackerLabel: fort.label,
              attackerPos: fort.position,
              penetrationMm: fort.type === 'at_bunker' ? 115 : 18,
              explosivePower: fort.type === 'at_bunker' ? 0.95 : 0.28,
              infantryDmg: dmg * (0.8 + Math.random() * 0.4),
              isSplash: false,
              caliberMm: fort.type === 'at_bunker' ? 75 : 20,
            },
            battleTime,
            onLog
          );
        } else if (bestLC) {
          this.damageLandingCraft(bestLC, fort.type === 'at_bunker' ? 0.72 : 0.28, fort.type === 'at_bunker' ? 75 : 20, battleTime, onLog);
        }
      }
    }

    // 6. Multi-Weapon Ground Combat & Capture Point Push AI!
    this.groundSmokeAccum += dt;
    const emitDestroyedSmoke = this.groundSmokeAccum >= 0.35;
    if (emitDestroyedSmoke) this.groundSmokeAccum = 0;

    if (emitDestroyedSmoke) {
      for (const cb of this.batteries) {
        if (cb.destroyed) this.effects.spawnFirePlume(cb.position);
      }
    }

    for (let i = this.groundUnits.length - 1; i >= 0; i--) {
      const gu = this.groundUnits[i];
      if (!gu.alive) {
        this.groundUnits.splice(i, 1);
        continue;
      }

      if (gu.reloadTimer > 0) {
        const crewMult = gu.tankDamage
          ? Math.max(0.45, gu.tankDamage.crewAlive / gu.tankDamage.crewTotal)
          : gu.artDamage
          ? Math.max(0.45, gu.artDamage.crewAlive / gu.artDamage.crewTotal)
          : 1.0;
        gu.reloadTimer -= dt * crewMult;
      }

      // Tick modular fire & field track repair on tanks!
      if (gu.tankDamage) {
        const tStep = stepTankDamage(gu.tankDamage, dt);
        if (gu.tankDamage.onFire && Math.random() < dt * 2.2) {
          this.effects.spawnFirePlume(gu.position);
        }
        if (tStep.justBurnedOut) {
          gu.alive = false;
          this.root.remove(gu.mesh);
          if (tStep.ammoCookoff) this.effects.spawnMagazineDetonation(gu.position, 82);
          else this.effects.spawnHitExplosion(gu.position, 'citadel', 120);
          onLog({
            time: battleTime,
            fleet: gu.fleet,
            severity: tStep.ammoCookoff ? 'citadel' : 'fire',
            text: `🔥 ${gu.label} ${gu.tankDamage.killReason ?? '车体焚毁'}！`,
          });
          this.groundUnits.splice(i, 1);
          continue;
        }
      }

      // A. Find nearest hostile ground unit / coastal battery / fortification / landing craft within engagement scan
      let targetPos: THREE.Vector3 | null = null;
      let targetUnit: GroundUnitRuntime | null = null;
      let targetBattery: CoastalBatteryRuntime | null = null;
      let targetFort: FortificationRuntime | null = null;
      let targetLC: LandingCraftRuntime | null = null;
      let combatDist = Infinity;

      for (const other of this.groundUnits) {
        if (!other.alive || other.fleet === gu.fleet) continue;
        const d = gu.position.distanceTo(other.position);
        if (d < combatDist) {
          combatDist = d;
          targetPos = other.position;
          targetUnit = other;
          targetBattery = null;
          targetFort = null;
          targetLC = null;
        }
      }
      for (const cb of this.batteries) {
        if (cb.destroyed || cb.fleet === gu.fleet) continue;
        const d = gu.position.distanceTo(cb.position);
        // Flamethrowers & tanks eagerly assault bunkers!
        const prioBonus = gu.weapon === 'flamethrower' ? 0.65 : 1.0;
        if (d * prioBonus < combatDist) {
          combatDist = d;
          targetPos = cb.position;
          targetUnit = null;
          targetBattery = cb;
          targetFort = null;
          targetLC = null;
        }
      }
      for (const fort of this.fortifications) {
        if (fort.destroyed || fort.fleet === gu.fleet) continue;
        const d = gu.position.distanceTo(fort.position);
        const prioBonus = gu.weapon === 'flamethrower' ? 0.6 : gu.type === 'tank' ? 0.85 : 1.05;
        if (d * prioBonus < combatDist) {
          combatDist = d;
          targetPos = fort.position;
          targetUnit = null;
          targetBattery = null;
          targetFort = fort;
          targetLC = null;
        }
      }
      if (gu.type !== 'infantry' || gu.weapon === 'mg') {
        for (const lc of this.landingCraft) {
          if (!lc.alive || lc.fleet === gu.fleet) continue;
          const d = gu.position.distanceTo(lc.position);
          if (d < combatDist && d < gu.range) {
            combatDist = d;
            targetPos = lc.position;
            targetUnit = null;
            targetBattery = null;
            targetLC = lc;
          }
        }
      }

      // B. Choose Strategic Movement Goal (RTS manual waypoint overrides AI sector push!)
      let moveTarget: THREE.Vector3 | null = null;
      if (gu.rtsMoveTarget) {
        if (gu.position.distanceTo(gu.rtsMoveTarget) < 30) {
          gu.rtsMoveTarget = null;
        } else {
          moveTarget = gu.rtsMoveTarget;
        }
      }
      if (!moveTarget && gu.speed > 0 && this.capturePoints.length > 0) {
        // Priority 1: nearest Capture Point NOT securely owned by my fleet (or contested!)
        let bestCP: CapturePointRuntime | null = null;
        let bestCPDist = Infinity;
        for (const cp of this.capturePoints) {
          const needsAction = cp.owner !== gu.fleet || cp.contested;
          if (!needsAction) continue;
          const d = gu.position.distanceTo(cp.position);
          if (d < bestCPDist) {
            bestCPDist = d;
            bestCP = cp;
          }
        }
        if (bestCP) {
          moveTarget = bestCP.position;
        }
      }

      // Defenders hold their assigned sector until attackers enter their sector (< 620m) or a capture point is contested/lost!
      const isSectorDefender = gu.fleet === defenderFleet && moveTarget === null;
      const engageClose =
        targetPos !== null &&
        combatDist <= (isSectorDefender ? 580 : Math.max(gu.range * 0.95, 240));
      const navTarget = gu.rtsMoveTarget ? moveTarget : engageClose ? targetPos : moveTarget;

      const effGroundSpeed = gu.tankDamage ? gu.speed * getTankSpeedFactor(gu.tankDamage) : gu.speed;
      if (navTarget && effGroundSpeed > 0) {
        const navDist = gu.position.distanceTo(navTarget);
        const stopDist = engageClose
          ? gu.weapon === 'flamethrower'
            ? 85
            : gu.weapon === 'grenade'
            ? 125
            : gu.type === 'tank'
            ? 175
            : 165
          : 55;
        if (navDist > stopDist) {
          const moveYaw = Math.atan2(navTarget.x - gu.position.x, navTarget.z - gu.position.z);
          const curZone = this.terrain.getCoastalZone(gu.position.x, gu.position.z);
          // Volcanic black sand beaches lightly slow heavy vehicles (tanks / artillery)
          const terrainMult =
            gu.type === 'infantry' ? 1.0 : Math.max(0.65, curZone.speedMultiplier || 1.0);
          const nextX = gu.position.x + Math.sin(moveYaw) * effGroundSpeed * terrainMult * dt;
          const nextZ = gu.position.z + Math.cos(moveYaw) * effGroundSpeed * terrainMult * dt;
          const nextH = this.terrain.getTerrainHeight(nextX, nextZ);
          const nextSlope = this.terrain.getTerrainSlopeDeg(nextX, nextZ, 7);
          const maxClimbDeg = gu.type === 'infantry' ? 48 : 34;
          if (nextH >= 0.4 && nextSlope <= maxClimbDeg) {
            gu.heading = moveYaw;
            gu.position.set(nextX, nextH, nextZ);
            gu.mesh.position.copy(gu.position);
            gu.mesh.rotation.y = gu.heading;
          }
        }
      }

      if (!targetPos) continue;

      const aimYaw = Math.atan2(targetPos.x - gu.position.x, targetPos.z - gu.position.z);
      if (gu.turretGroup && (!gu.tankDamage || gu.tankDamage.turretRing > 0.05)) {
        gu.turretGroup.rotation.y = aimYaw - gu.heading;
      }

      // Disabled gun breech / barrel halts firing!
      const gunOperational =
        (!gu.tankDamage || gu.tankDamage.gunBreech > 0.05) &&
        (!gu.artDamage || gu.artDamage.gunBarrel > 0.05);

      // C. Weapon-Specific Firing & VFX!
      if (gunOperational && combatDist <= gu.range && gu.reloadTimer <= 0) {
        gu.reloadTimer = gu.reloadTime * (0.85 + Math.random() * 0.3);
        const fireOrigin = gu.position.clone().add(new THREE.Vector3(0, 3.4, 0));
        const dir = targetPos.clone().sub(fireOrigin).normalize();

        if (gu.type === 'artillery' || gu.weapon === 'mortar') {
          // Real parabolic artillery, direct-fire AT guns (PaK 40 / 88mm), or 60mm/81mm mortar shells!
          const isMortar = gu.weapon === 'mortar';
          const as = gu.artSpec;
          const shellSpec: TurretSpec = {
            id: `land-${gu.id}`,
            label: gu.label,
            category: 'secondary',
            caliberMm: isMortar ? 81 : as?.caliberMm ?? 120,
            barrels: 1,
            shellType: isMortar ? 'HE' : as?.shellType ?? 'HE',
            position: [0, 0, 0],
            restYaw: 0,
            arcHalfWidth: Math.PI,
            minRange: as?.directFire ? 20 : 65,
            maxRange: gu.range,
            reloadTime: gu.reloadTime,
            muzzleVelocity: isMortar ? 235 : as?.muzzleVelocity ?? 390,
            dragCoeff: as?.directFire ? 0.00012 : 0.00028,
            damage: isMortar ? 0.32 : as?.damage ?? 0.40,
            penetrationMm: isMortar ? 25 : as?.penetrationMm ?? 65,
            fireChance: as?.shellType === 'AP' ? 0.10 : 0.16,
            floodChance: 0.02,
            dispersionRad: isMortar ? 0.045 : as?.dispersionRad ?? 0.032,
            traverseSpeed: 0.8,
            elevationSpeed: 0.8,
            maxElevation: 0.78,
            barrelLength: as?.barrelLength ?? 5,
            turretScale: 1,
          };
          const sol = solveBallisticSolution(fireOrigin, targetPos, new THREE.Vector3(), shellSpec);
          if (sol.valid) {
            const yaw = sol.worldYaw + (Math.random() - 0.5) * shellSpec.dispersionRad;
            const pitch = Math.max(0.12, sol.pitch + (Math.random() - 0.5) * 0.035);
            const hv = Math.cos(pitch) * shellSpec.muzzleVelocity;
            const vel = new THREE.Vector3(
              Math.sin(yaw) * hv,
              Math.sin(pitch) * shellSpec.muzzleVelocity,
              Math.cos(yaw) * hv
            );
            this.effects.spawnMuzzleFlash(fireOrigin, dir, shellSpec.caliberMm);
            shoreShells.push({ fleet: gu.fleet, label: gu.label, muzzlePos: fireOrigin, velocity: vel, spec: shellSpec });
          }
        } else if (gu.weapon === 'flamethrower') {
          // Continuous liquid napalm stream — devastating vs bunkers, trenches & infantry!
          this.effects.spawnFlamethrowerJet(fireOrigin, dir);
          if (targetUnit) {
            this.damageGroundUnit(
              targetUnit,
              {
                attackerFleet: gu.fleet,
                attackerLabel: gu.label,
                attackerPos: gu.position,
                penetrationMm: 15,
                explosivePower: 0.45,
                infantryDmg: 34 * (0.85 + Math.random() * 0.35),
                isSplash: true,
                caliberMm: 30,
              },
              battleTime,
              onLog
            );
          } else if (targetBattery) {
            this.effects.spawnFirePlume(targetBattery.position);
            this.damageCoastalBattery(targetBattery, 0.72, gu.fleet, battleTime, onLog, true);
          } else if (targetFort) {
            this.effects.spawnFirePlume(targetFort.position);
            this.damageFortification(targetFort, 0.85, gu.fleet, battleTime, onLog, true);
          }
        } else if (gu.weapon === 'grenade') {
          // Short-range lobbed hand grenade with AoE fragmentation splash!
          this.effects.spawnGrenadeBurst(targetPos);
          for (const other of this.groundUnits) {
            if (!other.alive || other.fleet === gu.fleet) continue;
            const splashD = other.position.distanceTo(targetPos);
            if (splashD <= 45) {
              this.damageGroundUnit(
                other,
                {
                  attackerFleet: gu.fleet,
                  attackerLabel: gu.label,
                  attackerPos: targetPos,
                  penetrationMm: 12,
                  explosivePower: 0.35 * (1 - splashD / 65),
                  infantryDmg: 38 * (1 - splashD / 65),
                  isSplash: true,
                  caliberMm: 40,
                },
                battleTime,
                onLog
              );
            }
          }
          if (targetBattery) {
            this.damageCoastalBattery(targetBattery, 0.38, gu.fleet, battleTime, onLog, false);
          } else if (targetFort) {
            this.damageFortification(targetFort, 0.48, gu.fleet, battleTime, onLog, false);
          }
        } else {
          // Tank 75mm AP/HE cannon OR Heavy Machine Gun rapid burst!
          this.effects.spawnAirTracer(fireOrigin, dir, gu.fleet);
          if (gu.type === 'tank') {
            this.effects.spawnMuzzleFlash(fireOrigin, dir, 75);
          } else {
            this.effects.spawnAirTracer(
              fireOrigin.clone().add(new THREE.Vector3(0, 0.4, 0)),
              dir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.05, 0, (Math.random() - 0.5) * 0.05)).normalize(),
              gu.fleet
            );
          }

          const isTank = gu.type === 'tank';
          const ts = gu.tankSpec;
          if (targetUnit) {
            this.damageGroundUnit(
              targetUnit,
              {
                attackerFleet: gu.fleet,
                attackerLabel: gu.label,
                attackerPos: gu.position,
                penetrationMm: isTank ? (ts?.penetrationMm ?? (gu.fleet === 'teamA' ? 92 : 68)) : 14,
                explosivePower: isTank ? (ts?.explosivePower ?? 0.88) : 0.18,
                infantryDmg: (isTank ? (ts?.infantryDmg ?? 46) : 19) * (0.78 + Math.random() * 0.45),
                isSplash: false,
                caliberMm: isTank ? (ts?.caliberMm ?? 75) : 13,
              },
              battleTime,
              onLog
            );
          } else if (targetBattery) {
            this.damageCoastalBattery(targetBattery, isTank ? 0.48 : 0.10, gu.fleet, battleTime, onLog, false);
          } else if (targetFort) {
            this.damageFortification(targetFort, isTank ? 0.62 : 0.16, gu.fleet, battleTime, onLog, false);
          } else if (targetLC) {
            this.damageLandingCraft(targetLC, isTank ? 0.68 : 0.22, isTank ? 75 : 13, battleTime, onLog);
          }
        }
      }
    }

    if (emitDestroyedSmoke) this.syncAllXRayVisuals();
    return { shoreShells, airLaunches, aaFires };
  }

  /**
   * Returns ALL live land/amphibious units with rich modular damage telemetry for universal camera view!
   */
  public getSelectableUnits(): SelectableUnitInfo[] {
    const list: SelectableUnitInfo[] = [];

    for (const as of this.amphibShips) {
      if (!as.alive) continue;
      list.push({
        id: `as-${as.id}`,
        kind: 'landing_craft',
        label: `${as.spec.nameCn} (待投 ${as.craftList.length})`,
        sublabel: `舰体 ${Math.round((as.hp / as.maxHp) * 100)}%`,
        fleet: as.fleet,
        position: as.position.clone(),
        heading: as.heading,
        followDist: Math.max(120, as.spec.length * 1.15),
        followHeight: 52,
      });
    }

    for (const lc of this.landingCraft) {
      if (!lc.alive) continue;
      list.push({
        id: `lc-${lc.id}`,
        kind: 'landing_craft',
        label: `两栖登陆艇 #${lc.id}`,
        sublabel: `${formatLandingCraftSummary(lc.damage)}`,
        fleet: lc.fleet,
        position: lc.position.clone(),
        heading: lc.mesh.rotation.y,
        followDist: 65,
        followHeight: 24,
        modulePills: [
          { name: '艇体浮力', integrity: lc.damage.buoyancy, destroyed: lc.damage.buoyancy <= 0.02 },
          { name: '推进主机', integrity: lc.damage.engine, onFire: lc.damage.onFire, destroyed: lc.damage.engine <= 0.05 },
          { name: '艇首跳板', integrity: lc.damage.bowRamp, destroyed: lc.damage.bowRamp <= 0.05 },
        ],
      });
    }

    for (const gu of this.groundUnits) {
      if (!gu.alive) continue;
      const sublabel = gu.tankDamage
        ? formatTankDamageSummary(gu.tankDamage)
        : gu.artDamage
        ? formatArtilleryDamageSummary(gu.artDamage)
        : `兵力 ${Math.round((gu.hp / gu.maxHp) * 100)}%`;
      const modulePills = gu.tankDamage
        ? getTankModulePills(gu.tankDamage)
        : gu.artDamage
        ? [
            { name: '火炮炮管', integrity: gu.artDamage.gunBarrel, destroyed: gu.artDamage.gunBarrel <= 0.05 },
            { name: '炮架瞄具', integrity: gu.artDamage.carriage, destroyed: gu.artDamage.carriage <= 0.05 },
            { name: '阵地弹药', integrity: gu.artDamage.ammoPile, destroyed: gu.artDamage.ammoPile <= 0.1 },
            { name: `炮班 ${gu.artDamage.crewAlive}/${gu.artDamage.crewTotal}`, integrity: gu.artDamage.crewAlive / gu.artDamage.crewTotal, destroyed: gu.artDamage.crewAlive <= 1 },
          ]
        : undefined;
      list.push({
        id: `gu-${gu.id}`,
        kind: 'ground',
        label: gu.label,
        sublabel,
        fleet: gu.fleet,
        position: gu.position.clone(),
        heading: gu.heading,
        followDist: gu.type === 'tank' ? 62 : 52,
        followHeight: 26,
        modulePills,
      });
    }

    for (const cb of this.batteries) {
      if (cb.destroyed) continue;
      list.push({
        id: `cb-${cb.id}`,
        kind: 'battery',
        label: cb.label,
        sublabel: formatCoastalBatterySummary(cb.damage),
        fleet: cb.fleet,
        position: cb.position.clone(),
        heading: cb.turretGroup.rotation.y,
        followDist: 95,
        followHeight: 42,
        modulePills: [
          { name: '混凝土炮廓', integrity: cb.damage.casemate, destroyed: cb.damage.casemate <= 0.05 },
          { name: '火炮机构', integrity: cb.damage.gunMount, onFire: cb.damage.onFire, destroyed: cb.damage.gunMount <= 0.05 },
          { name: '高程测距仪', integrity: cb.damage.rangefinder, destroyed: cb.damage.rangefinder <= 0.1 },
          { name: '地下弹药库', integrity: cb.damage.magazine, onFire: cb.damage.onFire, destroyed: cb.damage.magazine <= 0.08 },
        ],
      });
    }

    for (const af of this.airfields) {
      if (af.destroyed) continue;
      const stockSummary = af.stock
        .filter((e) => e.count > 0)
        .map((e) => `${getAircraftModel(e.modelId).nameCn.replace(/俯冲轰炸机|战斗机|鱼雷机|高速舰爆|高速舰攻|双翼鱼雷机|岸基轰炸机/g, '')}×${e.count}`)
        .join(' · ');
      list.push({
        id: `af-${af.id}`,
        kind: 'airfield',
        label: af.label,
        sublabel: `${formatAirfieldDamageSummary(af.damage)} · ${stockSummary || '机库空虚'}`,
        fleet: af.fleet,
        position: af.position.clone(),
        heading: af.heading,
        followDist: 210,
        followHeight: 95,
        modulePills: [
          { name: '机场跑道', integrity: af.damage.runway, destroyed: af.damage.runway < 0.22 },
          { name: '机库停机坪', integrity: af.damage.hangar, onFire: af.damage.onFire, destroyed: af.damage.hangar <= 0.05 },
          { name: '指挥塔台', integrity: af.damage.controlTower, destroyed: af.damage.controlTower <= 0.05 },
          { name: '航油库', integrity: af.damage.fuelDepot, onFire: af.damage.onFire, destroyed: af.damage.fuelDepot <= 0.1 },
        ],
      });
    }

    for (const fort of this.fortifications) {
      if (fort.destroyed) continue;
      list.push({
        id: `fort-${fort.id}`,
        kind: 'fortification',
        label: fort.label,
        sublabel: formatFortificationSummary(fort.damage),
        fleet: fort.fleet,
        position: fort.position.clone(),
        heading: fort.heading,
        followDist: 85,
        followHeight: 38,
        modulePills: [
          { name: '掩体结构', integrity: fort.damage.structure, destroyed: fort.damage.structure <= 0.05 },
          { name: '武器架', integrity: fort.damage.weaponMount, onFire: fort.damage.onFire, destroyed: fort.damage.weaponMount <= 0.05 },
          { name: '弹药储位', integrity: fort.damage.ammoStorage, destroyed: fort.damage.ammoStorage <= 0.08 },
          { name: `守军 ${fort.damage.garrisonAlive}/${fort.damage.garrisonTotal}`, integrity: fort.damage.garrisonAlive / fort.damage.garrisonTotal, destroyed: fort.damage.garrisonAlive <= 0 },
        ],
      });
    }

    for (const cp of this.capturePoints) {
      list.push({
        id: `cp-${cp.id}`,
        kind: 'capture_point',
        label: `据点 [${cp.code}] ${cp.name}`,
        sublabel: cp.contested ? '激烈争夺中' : `${Math.round(Math.abs(cp.progress) * 100)}%`,
        fleet: cp.owner,
        position: cp.position.clone(),
        heading: 0,
        followDist: 240,
        followHeight: 110,
      });
    }

    return list;
  }

  public getSummary(): AmphibiousSummary {
    if (!this.mapConfig?.isAmphibious) {
      return {
        enabled: false,
        batteriesAlive: 0,
        batteriesTotal: 0,
        airfieldsOperational: 0,
        airfieldsTotal: 0,
        redGroundCount: 0,
        blueGroundCount: 0,
        defenderReservesLeft: 0,
        landingCraftActive: 0,
        capturePoints: [],
        islandConquered: false,
      };
    }

    const attacker = this.mapConfig.amphibiousAttacker ?? 'teamA';
    const defender: FleetSide = attacker === 'teamA' ? 'teamB' : 'teamA';

    // BFV Conquest Victory Rule:
    // If map has Capture Points, attacker MUST capture EVERY SINGLE objective (destroying coastal bunkers alone NEVER wins!)
    let islandConquered = false;
    if (this.capturePoints.length > 0) {
      islandConquered = this.capturePoints.every((cp) => cp.owner === attacker);
    } else {
      const defBatteriesAlive = this.batteries.filter((b) => !b.destroyed && b.fleet === defender).length;
      const defAirfieldsAlive = this.airfields.filter((a) => !a.destroyed && a.fleet === defender).length;
      const defGroundAlive = this.groundUnits.filter((g) => g.alive && g.fleet === defender).length;
      islandConquered = defBatteriesAlive === 0 && defAirfieldsAlive === 0 && defGroundAlive === 0;
    }

    return {
      enabled: true,
      batteriesAlive: this.batteries.filter((b) => !b.destroyed).length,
      batteriesTotal: this.batteries.length,
      airfieldsOperational: this.airfields.filter((a) => !a.destroyed).length,
      airfieldsTotal: this.airfields.length,
      redGroundCount: this.groundUnits.filter((g) => g.alive && g.fleet === 'teamA').length,
      blueGroundCount: this.groundUnits.filter((g) => g.alive && g.fleet === 'teamB').length,
      defenderReservesLeft: this.defenderReservesLeft,
      landingCraftActive: this.landingCraft.filter((l) => l.alive).length,
      capturePoints: this.capturePoints.map((cp) => ({
        id: cp.id,
        code: cp.code,
        name: cp.name,
        owner: cp.owner,
        progress: cp.progress,
        contested: cp.contested,
      })),
      islandConquered,
    };
  }

  public getRemainingLandingPower(fleet: FleetSide): {
    embarkedCraft: number;
    activeCraft: number;
    aliveGround: number;
    total: number;
  } {
    let embarkedCraft = 0;
    for (const as of this.amphibShips) {
      if (as.alive && as.fleet === fleet) {
        embarkedCraft += as.craftList.length;
      }
    }
    const activeCraft = this.landingCraft.filter((l) => l.alive && l.fleet === fleet).length;
    const aliveGround = this.groundUnits.filter((g) => g.alive && g.fleet === fleet).length;
    return {
      embarkedCraft,
      activeCraft,
      aliveGround,
      total: embarkedCraft + activeCraft + aliveGround,
    };
  }

  /**
   * Evaluates landing-exhaustion victory/defeat rules for economy-deployed capture-point battles:
   * 1. Single-side assault: if attacker runs out of all landing craft & ground troops without capturing all flags -> attacker loses!
   * 2. Mutual assault: if one side runs out without all flags -> it loses; if both run out -> compare held flag counts!
   */
  public evaluateAssaultOutcome(
    battleTime: number,
    initialFlags: { teamA: number; teamB: number } | null
  ): AssaultOutcome {
    if (!this.disableAutoWaves || this.capturePoints.length === 0 || battleTime < 1.5) {
      return { decided: false, winner: null, reason: '' };
    }

    const totalFlags = this.capturePoints.length;
    const flagsA = this.capturePoints.filter((cp) => cp.owner === 'teamA').length;
    const flagsB = this.capturePoints.filter((cp) => cp.owner === 'teamB').length;

    const initA = initialFlags?.teamA ?? 0;
    const initB = initialFlags?.teamB ?? 0;
    const attackerA = initB > 0 || (initA === 0 && initB === 0);
    const attackerB = initA > 0 || (initA === 0 && initB === 0);

    // Check immediate total capture victory
    if (attackerA && flagsA === totalFlags) {
      return { decided: true, winner: 'teamA', reason: '红方已夺取全部旗子据点！' };
    }
    if (attackerB && flagsB === totalFlags) {
      return { decided: true, winner: 'teamB', reason: '蓝方已夺取全部旗子据点！' };
    }

    const powerA = this.getRemainingLandingPower('teamA').total;
    const powerB = this.getRemainingLandingPower('teamB').total;

    // Case 1: Single-side assault (only A attacks OR only B attacks)
    if (attackerA && !attackerB) {
      if (powerA === 0 && flagsA < totalFlags) {
        return { decided: true, winner: 'teamB', reason: '红方登陆艇与登陆兵力耗尽，未能夺下全部据点，蓝方守岛获胜！' };
      }
      return { decided: false, winner: null, reason: '' };
    }
    if (attackerB && !attackerA) {
      if (powerB === 0 && flagsB < totalFlags) {
        return { decided: true, winner: 'teamA', reason: '蓝方登陆艇与登陆兵力耗尽，未能夺下全部据点，红方守岛获胜！' };
      }
      return { decided: false, winner: null, reason: '' };
    }

    // Case 2: Both sides are attackers (mutual island conquest)
    const aExhausted = powerA === 0 && flagsA < totalFlags;
    const bExhausted = powerB === 0 && flagsB < totalFlags;

    if (aExhausted && bExhausted) {
      if (flagsA > flagsB) {
        return { decided: true, winner: 'teamA', reason: `双方登陆艇耗尽，红方占领更多据点 (${flagsA} vs ${flagsB}) 获胜！` };
      }
      if (flagsB > flagsA) {
        return { decided: true, winner: 'teamB', reason: `双方登陆艇耗尽，蓝方占领更多据点 (${flagsB} vs ${flagsA}) 获胜！` };
      }
      return { decided: true, winner: 'draw', reason: `双方登陆艇耗尽，据点数量持平 (${flagsA} vs ${flagsB})！` };
    }
    if (aExhausted) {
      return { decided: true, winner: 'teamB', reason: '红方登陆艇耗尽且未夺下全部据点，蓝方获胜！' };
    }
    if (bExhausted) {
      return { decided: true, winner: 'teamA', reason: '蓝方登陆艇耗尽且未夺下全部据点，红方获胜！' };
    }

    return { decided: false, winner: null, reason: '' };
  }
}
