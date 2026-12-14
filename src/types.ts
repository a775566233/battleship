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
  | 'akagi';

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
  aaMuzzleVelocity?: number;
  aaReloadTime?: number;
  aaBlastRadius?: number;
  aaDamage?: number;
}

export interface CarrierAirWingSpec {
  totalAircraft: number;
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

export interface FleetRosterConfig {
  teamA: ShipClassId[];
  teamB: ShipClassId[];
}

export type MapId = 'open_ocean' | 'archipelago' | 'strait_fortress' | 'iwo_jima';

export type GroundUnitType = 'tank' | 'artillery' | 'infantry';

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
  peaks: IslandPeakSpec[];
  owner: FleetSide;
  /** Beach landing points (world coordinates) where amphibious craft come ashore */
  beaches: Array<{ x: number; z: number; inwardX: number; inwardZ: number }>;
  /** Coastal defense battery specs */
  coastalBatteries: Array<{
    id: string;
    label: string;
    x: number;
    z: number;
    caliberMm: number;
    range: number;
    reloadTime: number;
  }>;
  /** Optional island airfield */
  airfield?: {
    id: string;
    label: string;
    x: number;
    z: number;
    heading: number;
    length: number;
    aircraftReserve: number;
    fighterReserve: number;
  };
  /** Initial defending ground units */
  initialGarrison: Array<{
    type: GroundUnitType;
    x: number;
    z: number;
    label: string;
  }>;
}

export interface MapConfig {
  id: MapId;
  name: string;
  subtitle: string;
  isAmphibious: boolean;
  /** If true, Team A is the amphibious attacker storming Team B's islands */
  amphibiousAttacker?: FleetSide;
  islands: IslandSpec[];
  recommendedRoster?: FleetRosterConfig;
}

