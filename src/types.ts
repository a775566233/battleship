import * as THREE from 'three';

export type ShipClassId =
  | 'bismarck'
  | 'hood'
  | 'yamato'
  | 'iowa'
  | 'scharnhorst'
  | 'prinz_eugen'
  | 'fletcher'
  | 's100'
  | 'dreadnought'
  | 'derfflinger'
  | 'warspite'
  | 'emden'
  | 'v25'
  | 'enterprise'
  | 'akagi'
  | 'vittorio_veneto'
  | 'richelieu'
  | 'kongo'
  | 'helena'
  | 'shimakaze'
  | 'illustrious'
  | 'iron_duke'
  | 'yorktown'
  | 'hornet'
  | 'essex'
  | 'kaga'
  | 'hiryu'
  | 'soryu'
  | 'shokaku'
  | 'kgv'
  | 'atlanta'
  | 'tone'
  | 'mogami'
  | 'yukikaze';

export type ShipCategory = 'BB' | 'BC' | 'CA' | 'CL' | 'DD' | 'TB' | 'CV';

export type ShipEra = 'WWI' | 'WWII';

export type FleetSide = 'teamA' | 'teamB';

export type WeaponCategory = 'main' | 'secondary' | 'light' | 'torpedo';

export type ShellType = 'AP' | 'HE' | 'TORP';

export type AAFuzeType = 'contact' | 'timed' | 'vt_proximity';

export type CompartmentZone = 'bow' | 'citadel' | 'stern' | 'superstructure';

export type CompartmentSide = 'port' | 'center' | 'starboard' | 'super';

export type HitZone =
  | 'bow'
  | 'citadel'
  | 'belt'
  | 'deck'
  | 'superstructure'
  | 'stern'
  | 'turret';

export type HitOutcome =
  | 'citadel'
  | 'penetration'
  | 'overpen'
  | 'ricochet'
  | 'shatter'
  | 'detonation'
  | 'torpedo';

export type CameraMode = 'overview' | 'free' | 'cinematic' | 'follow';

export type ShipStatusState = 'combat' | 'mission_kill' | 'sinking' | 'sunk';

export type SinkMode = 'founder' | 'capsize' | 'detonation';

export type SubsystemType =
  | 'boiler'
  | 'turbine'
  | 'generator'
  | 'bridge_fcs'
  | 'radar_director'
  | 'steering'
  | 'magazine'
  | 'pump';

export type DCTaskType =
  | 'idle'
  | 'firefighting'
  | 'patching'
  | 'pumping'
  | 'sealing'
  | 'counterflood'
  | 'flood_magazine';

export interface ArmorProfile {
  beltMm: number;
  deckMm: number;
  citadelBeltMm: number;
  bowSternMm: number;
  superstructureMm: number;
  turretFaceMm: number;
}

export interface LocalBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface SubsystemState {
  id: string;
  label: string;
  type: SubsystemType;
  compartmentId: string;
  integrity: number;
  destroyed: boolean;
  floodedOut?: boolean;
  boilerExploded?: boolean;
  linkedTurretId?: string;
  localPos: THREE.Vector3;
}

export interface CompartmentState {
  id: string;
  label: string;
  sectionIdx: number;
  side: CompartmentSide;
  zone: CompartmentZone;
  localBox: LocalBox;
  center: THREE.Vector3;
  volumeM3: number;
  waterM3: number;
  breachAreaM2: number;
  armorIntegrity: number;
  fireIntensity: number;
  temperatureC: number;
  counterFlooded: boolean;
  doors: Record<string, 'intact' | 'damaged' | 'sealed'>;
  subsystemIds: string[];
  dcTask: DCTaskType;
}

export interface TurretSpec {
  id: string;
  label: string;
  category: WeaponCategory;
  caliberMm: number;
  barrels: number;
  shellType: ShellType;
  position: [number, number, number];
  restYaw: number;
  arcHalfWidth: number;
  minRange: number;
  maxRange: number;
  reloadTime: number;
  muzzleVelocity: number;
  dragCoeff: number;
  damage: number;
  penetrationMm: number;
  fireChance: number;
  floodChance: number;
  dispersionRad: number;
  traverseSpeed: number;
  elevationSpeed: number;
  maxElevation: number;
  barrelLength: number;
  turretScale: number;
  /** Anti-aircraft capability: if set, this turret physically elevates and fires AA shells at aircraft! */
  aaFuze?: AAFuzeType;
  aaRange?: number;
  /** Maximum effective engagement altitude (m) — light AA & WWI guns cannot reach high-altitude bombers! */
  aaCeiling?: number;
  /** Era / fire-control AA dispersion multiplier (1.0 = WWII director baseline; >2.5 = rudimentary WWI) */
  aaDispersionMult?: number;
  aaMuzzleVelocity?: number;
  aaReloadTime?: number;
  aaBlastRadius?: number;
  aaDamage?: number;
}

export type AircraftRoleType = 'dive_bomber' | 'torp_bomber' | 'fighter';

export type AircraftModelId =
  | 'f4f'
  | 'f6f'
  | 'f4u'
  | 'p51'
  | 'a6m2'
  | 'a6m5'
  | 'seafire'
  | 'sbd'
  | 'sb2c'
  | 'b25'
  | 'd3a'
  | 'd4y'
  | 'barracuda'
  | 'mosquito'
  | 'tbd'
  | 'tbf'
  | 'b5n'
  | 'b6n'
  | 'swordfish';

export type AirframeVisualStyle = 'usn_midway' | 'usn_late' | 'usn_corsair' | 'ijn_midway' | 'ijn_late' | 'rn';

export type AircraftGeometryType = 'monoplane' | 'gull_wing' | 'twin_h_tail' | 'twin_single_tail' | 'biplane';

export interface AircraftAirframeSpec {
  /** Number of engines & propellers (1 = single-engine, 2 = twin-engine with independent L/R engine redundancy) */
  engineCount: 1 | 2;
  /** 3D airframe layout */
  geometry: AircraftGeometryType;
  /** Visual & wingspan scale multiplier (e.g. 0.78 fighter, 1.0 dive bomber, 1.38 B-25 medium bomber) */
  sizeScale: number;
  /** Structural toughness multiplier (higher = harder to snap wings/cripple modules; e.g. 0.74 A6M2 vs 1.62 B-25) */
  structuralToughness: number;
  /** Fuel tank fire-risk multiplier (lower = self-sealing tanks resist ignition; higher = unarmored tanks ignite easily) */
  fuelFireRiskMult: number;
  /** Cockpit armor & pilot protection rating (higher = harder for light splinters/7.7mm to kill pilot) */
  pilotArmorRating: number;
}

export interface AircraftDefensiveGunSpec {
  /** Historical defensive armament description (e.g. "后座双联7.62mm旋回机枪") */
  label: string;
  /** Effective defensive firing range (m) */
  range: number;
  /** Equivalent modular damage per burst */
  damagePerBurst: number;
  /** Seconds between defensive bursts */
  cooldownSec: number;
  /** True for rear-cockpit/dorsal-rear guns; false for multi-turret bombers like B-25 with near-all-aspect arcs */
  rearHemisphereOnly: boolean;
}

export interface AircraftLightBombSpec {
  /** Historical fighter-bomber light bomb label (e.g. "2×100kg轻型航弹" / "2×60kg翼下炸弹") */
  label: string;
  /** Smaller explosive damage compared to dedicated 500kg dive-bomber AP bombs */
  damage: number;
  /** Lower armor penetration (targets deck AA mounts, radar & superstructure rather than BB main citadel) */
  penetrationMm: number;
  /** Extra AA suppression inflicted on ship deck gunners upon impact/near-miss */
  aaSuppressionImpact: number;
}

export interface AircraftModelSpec {
  id: AircraftModelId;
  nameCn: string;
  nation: string;
  role: AircraftRoleType;
  speed: number;
  firepower?: number;
  bombDamage?: number;
  bombPenetrationMm?: number;
  torpDamage?: number;
  /** Historical defensive gunner armament — ONLY present on models that actually carried defensive guns */
  defensiveGun?: AircraftDefensiveGunSpec;
  /** Light underwing/centerline bomb carried by fighters for deck/AA-suppression strikes under air superiority */
  lightBomb?: AircraftLightBombSpec;
  /** Forward cannon/MG strafing effectiveness for suppressing enemy ship AA batteries (0.5..1.5) */
  strafeSuppressionPower?: number;
  /** Physical airframe toughness, engine redundancy & 3D geometry spec */
  airframe: AircraftAirframeSpec;
  style: AirframeVisualStyle;
  summary: string;
}

export interface AircraftLoadoutEntry {
  modelId: AircraftModelId;
  count: number;
}

export interface CarrierAirWingSpec {
  /** Total strike aircraft (diveBomberReserve + torpBomberReserve, kept synced) */
  totalAircraft: number;
  /** Separate dive bomber count */
  diveBomberReserve?: number;
  /** Separate torpedo bomber count */
  torpBomberReserve?: number;
  /** Concrete aircraft model IDs for each wing slot */
  fighterModelId?: AircraftModelId;
  diveBomberModelId?: AircraftModelId;
  torpBomberModelId?: AircraftModelId;
  squadronSize: number;
  launchCooldownSec: number;
  strikeRange: number;
  planeSpeed: number;
  bombDamage: number;
  bombPenetrationMm: number;
  torpDamage: number;
  diveBomberName: string;
  torpBomberName: string;
  fighterName: string;
  fighterReserve: number;
  fighterSpeed: number;
  fighterFirepower: number;
  /** Visual airframe & livery style for 3D WWII aircraft differentiation */
  airframeStyle?: AirframeVisualStyle;
}

export interface ShipConfig {
  id: string;              // Unique runtime instance ID (e.g. 'teamA-0-bismarck')
  classId: ShipClassId;
  era: ShipEra;
  category: ShipCategory;
  categoryCn: string;
  fleet: FleetSide;
  name: string;
  nameCn: string;
  shipClass: string;
  year: number;
  nation: string;
  accentColor: string;
  length: number;
  beam: number;
  freeboard: number;
  draft: number;
  /** Real historical full-load displacement in metric tons (drives collision momentum & overmatch!) */
  displacementTons: number;
  reserveBuoyancyM3: number;
  capsizeAngleDeg: number;
  crewTotal: number;
  dcTeamCapacity: number;
  pumpRateM3PerSec: number;
  maxSpeedKnots: number;
  maxSpeedUnits: number;
  acceleration: number;
  turnRateRad: number;
  rudderShiftTime: number;
  armor: ArmorProfile;
  turrets: TurretSpec[];
  /** Optional aircraft carrier air wing specification */
  airWing?: CarrierAirWingSpec;
}

export interface TurretRuntime {
  spec: TurretSpec;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  barrelMeshes: THREE.Object3D[];
  barrelTips: THREE.Object3D[];
  currentYaw: number;
  currentPitch: number;
  reloadTimer: number;
  recoilOffset: number;
  integrity: number;
  jammedTimer: number;
  destroyed: boolean;
  ammoLost: boolean;
  magazineId?: string;
  inRange: boolean;
  inArc: boolean;
  aimed: boolean;
}

export type AircraftHitContext =
  | 'flak_below'
  | 'rear_pursuit'
  | 'head_on'
  | 'defensive_gun'
  | 'side_beam';

export type AABatteryTier = 'heavy_aa' | 'medium_aa' | 'close_mg';

export interface AAEmplacement {
  tier: 'medium_aa' | 'close_mg';
  /** Normalized longitudinal position along ship hull (-1 stern .. +1 bow) */
  zNorm: number;
  /** Port (-1), Center (0), or Starboard (+1) deck mount location */
  side: -1 | 0 | 1;
  /** Permanently destroyed by direct blast/fire/explosion (irreversible) */
  destroyed: boolean;
  /** Temporary crew-casualty/cover/jamming outage timer in seconds (recoverable when crews re-man) */
  disabledTimer: number;
}

export interface AATierSummary {
  total: number;
  intact: number;       // not permanently destroyed
  active: number;       // intact & not currently disabled/jammed
  tempDisabled: number; // intact but currently pinned/jammed/re-manning
  destroyed: number;    // permanently destroyed
  efficiency: number;   // 0..1 combined active ratio after suppression & crew/power
}

export interface ShipAABatteryState {
  /** Distributed deck medium AA autocannon mounts (40mm Bofors / 37mm / 25mm) */
  mediumMounts: AAEmplacement[];
  /** Distributed close-range AA machine guns (20mm Oerlikon / 12.7mm / 13.2mm) — inner AA bubble ~440m */
  closeMGMounts: AAEmplacement[];
  /** Close-range AA MG firing cooldown accumulator */
  closeMGReloadTimer: number;
}

export interface ShipStats {
  shotsFired: number;
  mainShots: number;
  secondaryShots: number;
  lightShots: number;
  torpedoesFired: number;
  hits: number;
  citadels: number;
  penetrations: number;
  overpens: number;
  ricochets: number;
  torpedoHits: number;
  firesStarted: number;
  breachesCaused: number;
  turretsDestroyed: number;
  subsystemsDestroyed: number;
  magazinesFloodedByDC: number;
  counterFloodActions: number;
  boilerExplosions: number;
  planesLaunched: number;
  planesShotDown: number;
  airToAirKills: number;
}

export interface BattleLogEntry {
  time: number;
  text: string;
  severity: 'info' | 'hit' | 'citadel' | 'fire' | 'flood' | 'dcp' | 'sink';
  fleet?: FleetSide;
}

export interface ShipCustomOverride {
  // Hull, Mobility, Buoyancy & Armor (Zero-HP physical stats!)
  maxSpeedKnots?: number;
  reserveBuoyancyM3?: number;
  crewTotal?: number;
  dcTeamCapacity?: number;
  pumpRateM3PerSec?: number;
  beltMm?: number;
  deckMm?: number;
  turretFaceMm?: number;
  // Armament tuning
  mainReloadTime?: number;
  mainPenetrationMm?: number;
  mainDamageMult?: number;
  gunRangeMult?: number;
  aaEffectivenessMult?: number;
  // Carrier Air Wing tuning (all CV classes, per concrete aircraft model!)
  fighterModelId?: AircraftModelId;
  diveBomberModelId?: AircraftModelId;
  torpBomberModelId?: AircraftModelId;
  fighterReserve?: number;
  diveBomberReserve?: number;
  torpBomberReserve?: number;
  /** Legacy combined strike total (still supported if present) */
  totalAircraft?: number;
  squadronSize?: number;
  launchCooldownSec?: number;
  strikeRange?: number;
  planeSpeed?: number;
  fighterSpeed?: number;
  bombDamage?: number;
  torpDamage?: number;
}

/** Key format: `${fleet}:${rosterIndex}:${classId}` */
export type ShipOverrideMap = Record<string, ShipCustomOverride>;

/** Per-airfield custom aircraft model loadout keyed by airfield ID */
export type AirfieldOverrideMap = Record<string, AircraftLoadoutEntry[]>;

export interface FleetRosterConfig {
  teamA: ShipClassId[];
  teamB: ShipClassId[];
}

export type MapId = 'open_ocean' | 'midway' | 'archipelago' | 'strait_fortress' | 'iwo_jima' | 'sandbox';

export type GroundUnitType = 'tank' | 'artillery' | 'infantry';

export type InfantryWeaponType = 'mg' | 'mortar' | 'grenade' | 'flamethrower';

export type FortificationType = 'pillbox' | 'at_bunker' | 'aa_fort' | 'trench';

export interface TrenchPoint {
  x: number;
  z: number;
}

export interface TrenchLineSpec {
  id: string;
  label: string;
  points: TrenchPoint[];
  totalLength: number;
  fleet: FleetSide;
  fortificationType: FortificationType;
  isClosed: boolean;
}

export interface FortificationSpec {
  id: string;
  label: string;
  type: FortificationType;
  /** Optional historical AA model variant (for type === 'aa_fort') */
  modelId?: string;
  x: number;
  z: number;
  heading?: number;
  fleet?: FleetSide;
  length?: number;
}

export interface AirfieldSpec {
  id: string;
  label: string;
  x: number;
  z: number;
  heading: number;
  length: number;
  /** Maximum total aircraft capacity of this airfield hangar */
  hangarCapacity?: number;
  /** Concrete per-model aircraft roster stationed at this airfield */
  aircraftLoadout?: AircraftLoadoutEntry[];
  /** Legacy dive bomber reserve count (kept for backward compatibility with sandbox saves) */
  aircraftReserve: number;
  /** Legacy torpedo bomber reserve count */
  torpBomberReserve?: number;
  fighterReserve: number;
  fleet?: FleetSide;
}

export interface FleetSpawnSpec {
  x: number;
  z: number;
  heading: number;
  /** X-axis width (m) of the deployment zone centered at (x, z) */
  deployWidth?: number;
  /** Z-axis length (m) of the deployment zone centered at (x, z) */
  deployDepth?: number;
}

export type SelectableUnitKind =
  | 'ship'
  | 'aircraft'
  | 'landing_craft'
  | 'ground'
  | 'battery'
  | 'airfield'
  | 'fortification'
  | 'capture_point';

export interface SelectableUnitInfo {
  id: string;
  kind: SelectableUnitKind;
  label: string;
  sublabel: string;
  fleet: FleetSide | 'neutral';
  position: THREE.Vector3;
  heading: number;
  followDist: number;
  followHeight: number;
  modulePills?: Array<{ name: string; integrity: number; onFire?: boolean; destroyed?: boolean }>;
}

export interface CapturePointSpec {
  id: string;
  code: string; // 'A', 'B', 'C', 'D'
  name: string;
  x: number;
  z: number;
  radius: number;
  initialOwner?: FleetSide | 'neutral';
}

export type IslandShapePreset =
  | 'porkchop'
  | 'crescent_atoll'
  | 'elongated_ridge'
  | 'bay_peninsula';

export interface IslandTerrainGenConfig {
  shape: IslandShapePreset;
  seed: number;
  /** Primary landing beach facing angle in degrees (0 = +Z, 90 = +X, 180 = -Z, -90 = -X) */
  beachHeadingDeg: number;
  /** Number of passable landing beach sectors (1..3) */
  beachCount: 1 | 2 | 3;
  /** Angular half-width of each beach sector in degrees (18..48) */
  beachWidthDeg: number;
  /** Target coastal beach coverage ratio (0..100%) */
  beachRatio?: number;
  /** Non-beach cliff / steep rocky coast ratio (0..100%) */
  cliffRatio: number;
  /** Outer coral reef / shoal coverage ratio (0..100%) */
  reefCoverage: number;
}

export interface IslandPeakSpec {
  /** Local offset relative to island center */
  dx: number;
  dz: number;
  radiusX: number;
  radiusZ: number;
  height: number;
  rotation?: number;
}

export interface IslandSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  /** Approximate collision avoidance radius for warships */
  avoidRadius: number;
  biome: 'volcanic_black' | 'tropical' | 'rocky';
  /** Optional procedural Pacific island morphology & coastal geology parameters (backwards compatible) */
  terrainGen?: IslandTerrainGenConfig;
  peaks: IslandPeakSpec[];
  owner: FleetSide;
  /** Beach landing points (world coordinates) where amphibious craft come ashore */
  beaches: Array<{ x: number; z: number; inwardX: number; inwardZ: number }>;
  /** Coastal defense battery specs */
  coastalBatteries: Array<{
    id: string;
    label: string;
    /** Optional historical coastal battery 3D model variant */
    modelId?: string;
    x: number;
    z: number;
    /** Base facing yaw (radians); critical for casemate bunkers with restricted firing arcs */
    heading?: number;
    caliberMm: number;
    range: number;
    reloadTime: number;
    fleet?: FleetSide;
  }>;
  /** Optional island airfield (legacy single-airfield shorthand) */
  airfield?: AirfieldSpec;
  /** Optional additional airfields (for multi-airfield or Sandbox custom maps) */
  airfields?: AirfieldSpec[];
  /** Land fortifications: concrete pillboxes, anti-tank bunkers, AA flak forts, and legacy discrete trenches */
  fortifications?: FortificationSpec[];
  /** Continuous procedural spline trench lines (auto-segmented at runtime) */
  trenchLines?: TrenchLineSpec[];
  /** Initial defending ground units */
  initialGarrison: Array<{
    type: GroundUnitType;
    weapon?: InfantryWeaponType;
    /** Optional historical tank or artillery model variant */
    modelId?: string;
    x: number;
    z: number;
    heading?: number;
    label: string;
    fleet?: FleetSide;
  }>;
  /** Battlefield-style multi-sector capture objectives on this island */
  capturePoints: CapturePointSpec[];
}

export interface MapConfig {
  id: MapId;
  name: string;
  subtitle: string;
  isAmphibious: boolean;
  /** If true, Team A is the amphibious attacker storming Team B's islands */
  amphibiousAttacker?: FleetSide;
  islands: IslandSpec[];
  /** Optional custom fleet spawn anchors (used by Sandbox Map Designer!) */
  fleetSpawns?: {
    teamA?: FleetSpawnSpec;
    teamB?: FleetSpawnSpec;
  };
  /** Optional recommended initial engagement distance (m) for historic battle demos */
  recommendedStartDistance?: number;
  recommendedRoster?: FleetRosterConfig;
  /** Optional map-bundled Battle Preset (used as default preset whenever this custom map is played or shared) */
  defaultPreset?: unknown;
  defaultPresetName?: string;
  /** Optional map economy, faction pools, and deployment timer settings */
  economy?: {
    budgetA: number;
    budgetB: number;
    deployTimeSec: number;
    allowedFactions: {
      teamA: 'allies' | 'axis' | 'both';
      teamB: 'allies' | 'axis' | 'both';
    };
    allowLandUnits: boolean;
    allowAirfields: boolean;
  };
  /** Optional persistent preset ships placed in the Sandbox Map Editor (survives save & export) */
  presetShips?: PresetShipPlacement[];
}

export interface PresetShipPlacement {
  id: string;
  fleet: FleetSide;
  classId: ShipClassId;
  x: number;
  z: number;
  heading: number;
  /** Optional custom aircraft inventory configured for preset carriers in the Sandbox Editor */
  aircraftLoadout?: AircraftLoadoutEntry[];
}

// =========================================================================
// Game Modes, RTS Command, Custom Deployment, Cloud/Local Saves & PVP
// =========================================================================
export type GameMode = 'demo' | 'sandbox' | 'pvp';

export type SaveKind = GameMode | 'preset';

export type PVPSubMode = 'vs_ai' | 'vs_player';

export interface ShipDeploymentPose {
  rosterIdx: number;
  classId: ShipClassId;
  x: number;
  z: number;
  heading: number;
  /** Optional per-ship custom aircraft inventory (used for sandbox preset carriers in Demo & Battle) */
  aircraftLoadout?: AircraftLoadoutEntry[];
}

export interface RTSOrder {
  kind: 'move' | 'attack_ship' | 'air_strike' | 'stop';
  targetPos?: { x: number; z: number };
  targetShipId?: string;
}

export interface SavedConfigPayload {
  version: 1;
  mode: SaveKind;
  mapId: MapId;
  presetName?: string;
  roster: FleetRosterConfig;
  shipOverrides: ShipOverrideMap;
  airfieldOverrides: AirfieldOverrideMap;
  battleConfig: unknown;
  sandboxMap?: MapConfig;
  customDeployments?: {
    teamA: ShipDeploymentPose[];
    teamB: ShipDeploymentPose[];
  };
}

export interface LocalSaveSlot {
  id: string;
  name: string;
  mode: SaveKind;
  description: string;
  payload: SavedConfigPayload;
  updatedAt: string;
}

export interface ServerUser {
  id: number;
  username: string;
  email?: string;
  emailVerified?: boolean;
  role: 'user' | 'admin';
  maxSlots: number | null;
  effectiveMaxSlots: number;
  usedSlots: number;
  banned: boolean;
}

export interface ServerSaveSlot {
  id: number;
  userId: number;
  name: string;
  mode: SaveKind;
  description: string;
  payloadJson: string;
  updatedAt: string;
}

export interface ExportCodeRecord {
  code: string;
  authorName: string;
  title: string;
  mode: SaveKind;
  description: string;
  payloadJson: string;
  downloads: number;
  createdAt: string;
}

export type PVPExtraUnitType =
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

export interface PVPLimits {
  maxShipsPerFleet: number;
  maxTotalTons: number;
  allowedCategories: ShipCategory[];
  maxPerCategory: Record<string, number>;
  allowedShipIds: ShipClassId[];
  /** Extended amphibious, fortification, ground artillery/tank/infantry & aviation unit limits */
  allowedUnitTypes?: PVPExtraUnitType[];
  maxPerUnitType?: Record<string, number>;
  /** Optional serialized economy, faction pools, and deploy timer config */
  economyConfigJson?: string;
}

export interface PVPRoomSummary {
  id: string;
  code: string;
  name: string;
  mapId: MapId;
  hasCustomMap?: boolean;
  customMapName?: string;
  presetName?: string;
  hasPassword: boolean;
  hidden: boolean;
  status: 'waiting' | 'deploying' | 'playing' | 'finished';
  hostName: string;
  guestName?: string;
  playerCount: number;
  maxPlayers: number;
  limits: PVPLimits;
  createdAt: string;
}

export interface PVPRoomPlayer {
  userId: number;
  username: string;
  fleet: FleetSide;
  roster: ShipClassId[];
  deployments: ShipDeploymentPose[];
  deployJson?: string;
  ready: boolean;
  deployReady: boolean;
  connected: boolean;
}

export interface PVPRoomState {
  id: string;
  code: string;
  name: string;
  mapId: MapId;
  hasCustomMap?: boolean;
  customMapName?: string;
  customMapJson?: string;
  presetName?: string;
  presetJson?: string;
  hidden: boolean;
  status: 'waiting' | 'deploying' | 'playing' | 'finished';
  hostUserId: number;
  limits: PVPLimits;
  teamA: PVPRoomPlayer | null;
  teamB: PVPRoomPlayer | null;
  battleSeed: number;
}


