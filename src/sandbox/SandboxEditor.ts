import * as THREE from 'three';
import {
  AircraftLoadoutEntry,
  AircraftModelId,
  AirfieldSpec,
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  IslandShapePreset,
  IslandSpec,
  MapConfig,
  ShipClassId,
  TrenchLineSpec,
  TrenchPoint,
} from '../types';
import { SHIP_CATALOG } from '../config/ships';
import { RangeArcOverlay, getLandUnitRangeAndArc, getShipDisplayRange } from '../scene/RangeArcOverlay';
import { getAircraftModel } from '../config/aircraft';
import { getMapConfig } from '../config/maps';
import {
  DEFAULT_AIRFIELD_CAPACITY,
  clampLoadoutToCapacity,
  getCarrierHangarCapacity,
  getDefaultCarrierLoadout,
  getLoadoutTotalCount,
  getTrenchLineCost,
} from '../config/economy';
import {
  DEFAULT_DEPLOY_SIZE,
  DeployZoneBox,
  computeMapDeployZones,
  doDeployZonesOverlap,
  makeDeployZoneFromCenter,
} from '../services/StorageManager';
import {
  AA_GUN_CATALOG,
  AAGunModelId,
  ARTILLERY_CATALOG,
  ArtilleryModelId,
  COASTAL_BATTERY_CATALOG,
  CoastalBatteryModelId,
  TANK_CATALOG,
  TankModelId,
} from '../config/landUnits';
import {
  BIOME_DEFAULT_TERRAIN_GEN,
  IslandTerrainManager,
  SHAPE_DEFAULT_HEIGHT,
  normalizeIslandTerrainGen,
} from '../scene/IslandTerrain';
import {
  ContourResult,
  ContourTrenchGenerator,
  ContourTrenchLinesResult,
} from './ContourTrenchGenerator';
import {
  buildTrenchLinePreviewMesh,
  computePolylineLength,
  distancePointToTrenchLine,
  eraseTrenchLineByCircle,
  filterPointsByMinDist,
  mergeTrenchLineIntoList,
  smoothPathChaikin,
  snapPathEndpointsToExisting,
} from '../models/TrenchMeshBuilder';
import {
  ENTITY_REGISTRY,
  NAVAL_FORMATIONS,
  NavalFormationId,
  PlacementSlot,
  SandboxEditorMode,
  SandboxEntityKind,
  SandboxEntityRef,
  collectMapEntities,
  computeLineDeploySlots,
  computeNavalFormationSlots,
  getEntityDescriptor,
  validateEntityPlacement,
} from './SandboxEntityRegistry';
import { GhostBuildParams, SandboxVisuals, buildSandboxPresetShipModel } from './SandboxVisuals';
import { SandboxEntityEditPatch } from './SandboxOverlayUI';

export type SandboxTool =
  | 'select'
  | 'island'
  | 'battery'
  | 'airfield'
  | 'capture_point'
  | 'fortification'
  | 'garrison'
  | 'spawn_red'
  | 'spawn_blue'
  | 'preset_ship'
  | 'erase';

export type SandboxEraseTarget =
  | 'all_units'
  | 'trench'
  | 'battery'
  | 'airfield'
  | 'capture_point'
  | 'bunker'
  | 'garrison'
  | 'preset_ship'
  | 'island';

export type SandboxTrenchEraseMode = 'brush' | 'whole';

export interface SandboxBrushOptions {
  tool: SandboxTool;
  fleet: FleetSide;
  biome: IslandSpec['biome'];
  islandShape: IslandShapePreset;
  islandSeed: number;
  islandBeachHeadingDeg: number;
  islandBeachCount: 1 | 2 | 3;
  islandBeachWidthDeg: number;
  islandCliffRatio: number;
  islandReefCoverage: number;
  islandRadius: number;
  islandHeight: number;
  batteryCaliberMm: number;
  batteryModelId: CoastalBatteryModelId;
  airfieldCapacity: number;
  airfieldSelectedModelId: AircraftModelId;
  airfieldAddCount: number;
  airfieldLoadout: AircraftLoadoutEntry[];
  airfieldFighters: number;
  airfieldDiveBombers: number;
  airfieldTorpBombers: number;
  captureRadius: number;
  captureOwner: FleetSide | 'neutral';
  fortType: FortificationType;
  fortPlaceMode: 'freehand' | 'contour';
  contourArcDegrees: number;
  contourSpacingScale: number;
  contourZigzag: boolean;
  contourMaxSlopeDeg: number;
  contourSeaMargin: number;
  contourTrenchLength: number;
  eraserRadius: number;
  eraseTarget: SandboxEraseTarget;
  trenchEraseMode: SandboxTrenchEraseMode;
  aaModelId: AAGunModelId;
  groundType: GroundUnitType;
  tankModelId: TankModelId;
  artModelId: ArtilleryModelId;
  infantryWeapon: InfantryWeaponType;
  ecoBudgetA: number;
  ecoBudgetB: number;
  ecoDeploySec: number;
  ecoFactionA: 'allies' | 'axis' | 'both';
  ecoFactionB: 'allies' | 'axis' | 'both';
  ecoAllowLand: boolean;
  ecoAllowAirfields: boolean;
  presetShipClassId: ShipClassId;
  carrierSelectedModelId: AircraftModelId;
  carrierAddCount: number;
  navalFormation: NavalFormationId;
  spawnDeployWidthA: number;
  spawnDeployDepthA: number;
  spawnDeployWidthB: number;
  spawnDeployDepthB: number;
  placementHeadingDeg: number;
}

export interface SelectedSandboxUnit {
  kind: 'battery' | 'fort' | 'garrison' | 'preset_ship' | 'airfield' | 'capture_point';
  id?: string;
  islandId?: string;
  index: number;
  isLegacyAirfield?: boolean;
  label: string;
  detailText?: string;
  x: number;
  z: number;
  heading: number;
  range: number;
  yawHalfArcDeg: number;
}

export interface SandboxCarrierHangarState {
  shipIndex: number;
  shipName: string;
  capacity: number;
  loadout: AircraftLoadoutEntry[];
}

export interface SandboxEditState {
  canUndo: boolean;
  canRedo: boolean;
  canCopy: boolean;
  canPaste: boolean;
  hasSelection: boolean;
  selectedCount: number;
  clipboardLabel: string | null;
  selectedLabel: string | null;
  selectedDetail: string | null;
  selectedCanRotate: boolean;
  selectedCarrierHangar?: SandboxCarrierHangarState | null;
  editorMode: SandboxEditorMode;
}

type SandboxClipboardItem =
  | { kind: 'battery'; label: string; dx: number; dz: number; data: IslandSpec['coastalBatteries'][number] }
  | { kind: 'bunker'; label: string; dx: number; dz: number; data: NonNullable<IslandSpec['fortifications']>[number] }
  | { kind: 'garrison'; label: string; dx: number; dz: number; data: IslandSpec['initialGarrison'][number] }
  | { kind: 'preset_ship'; label: string; dx: number; dz: number; data: NonNullable<MapConfig['presetShips']>[number] }
  | { kind: 'airfield'; label: string; dx: number; dz: number; data: AirfieldSpec }
  | { kind: 'capture_point'; label: string; dx: number; dz: number; data: IslandSpec['capturePoints'][number] };

interface PlacementDragState {
  kind: SandboxEntityKind;
  anchorX: number;
  anchorZ: number;
  currentX: number;
  currentZ: number;
  heading: number;
  isLineMode: boolean;
  flipLineFacing: boolean;
  dragged: boolean;
  slots: PlacementSlot[];
}

interface MoveDragSnapshotItem {
  key: string;
  kind: SandboxEntityKind;
  id?: string;
  islandId?: string;
  index: number;
  isLegacyAirfield?: boolean;
  spawnFleet?: FleetSide;
  startX: number;
  startZ: number;
  curX: number;
  curZ: number;
  heading: number;
  shipClassId?: ShipClassId;
}

interface MoveDragState {
  beforeSnap: string;
  anchorX: number;
  anchorZ: number;
  items: MoveDragSnapshotItem[];
  moved: boolean;
  lastValid: boolean;
  lastReason: string | null;
}

interface RotateHandleDragState {
  beforeSnap: string;
  entityKey: string;
  moved: boolean;
}

const STORAGE_KEY = 'battleship_sandbox_map_v1';

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

function replaceFleetPrefix(label: string, fleet: FleetSide): string {
  const targetPrefix = fleet === 'teamA' ? '红方' : '蓝方';
  if (label.startsWith('红方')) return `${targetPrefix}${label.slice(2)}`;
  if (label.startsWith('蓝方')) return `${targetPrefix}${label.slice(2)}`;
  return label;
}

export function createDefaultSandboxMap(): MapConfig {
  return {
    id: 'sandbox',
    name: '自定义沙盒地图',
    subtitle: '由沙盒地图编辑器自由设计：自定义岛屿、岸防炮、机场机种、夺旗据点、堡垒战壕与舰队出生点',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    fleetSpawns: {
      teamA: { x: -1900, z: 0, heading: 0 },
      teamB: { x: 2600, z: -900, heading: Math.PI },
    },
    islands: [
      {
        id: 'sb-isl-1',
        name: '沙盒主岛 #1',
        x: 750,
        z: 0,
        avoidRadius: 920,
        biome: 'tropical',
        terrainGen: {
          shape: 'bay_peninsula',
          seed: 1944,
          beachHeadingDeg: -90,
          beachCount: 2,
          beachWidthDeg: 34,
          cliffRatio: 52,
          reefCoverage: 45,
        },
        owner: 'teamB',
        peaks: [
          { dx: 0, dz: 0, radiusX: 600, radiusZ: 540, height: 82 },
          { dx: 180, dz: -240, radiusX: 340, radiusZ: 300, height: 128 },
        ],
        beaches: [
          { x: 220, z: -80, inwardX: 520, inwardZ: -60 },
          { x: 260, z: 180, inwardX: 560, inwardZ: 140 },
        ],
        coastalBatteries: [
          { id: 'sb-cb-1', label: '沙盒 203mm 岸防炮 #1', x: 560, z: -180, caliberMm: 203, range: 3300, reloadTime: 9.5, fleet: 'teamB' },
        ],
        airfields: [
          {
            id: 'sb-af-1',
            label: '沙盒野战机场 #1',
            x: 820,
            z: 80,
            heading: 0.25,
            length: 300,
            aircraftReserve: 10,
            torpBomberReserve: 6,
            fighterReserve: 10,
            fleet: 'teamB',
          },
        ],
        fortifications: [
          { id: 'sb-f-2', label: '沙盒机枪碉堡 #1', type: 'pillbox', x: 520, z: 40, heading: -1.5, fleet: 'teamB' },
          { id: 'sb-f-3', label: '沙盒防空高炮阵地 #1', type: 'aa_fort', x: 780, z: -80, heading: 0, fleet: 'teamB' },
        ],
        trenchLines: [
          {
            id: 'sb-tl-1',
            label: '蓝方野战防御战壕',
            fleet: 'teamB',
            fortificationType: 'trench',
            isClosed: false,
            totalLength: 168,
            points: [
              { x: 428, z: -130 },
              { x: 446, z: -85 },
              { x: 458, z: -40 },
              { x: 455, z: 8 },
              { x: 442, z: 54 },
            ],
          },
        ],
        capturePoints: [
          { id: 'sb-cp-1', code: 'A', name: '据点 A', x: 540, z: -40, radius: 170, initialOwner: 'teamB' },
          { id: 'sb-cp-2', code: 'B', name: '据点 B', x: 840, z: 80, radius: 180, initialOwner: 'teamB' },
        ],
        initialGarrison: [
          { type: 'tank', x: 600, z: 20, label: '沙盒守备坦克', fleet: 'teamB' },
          { type: 'infantry', weapon: 'mg', x: 480, z: -50, label: '沙盒重机枪班', fleet: 'teamB' },
        ],
      },
    ],
  };
}

export class SandboxEditor {
  private scene: THREE.Scene;
  private terrain: IslandTerrainManager;
  private overlayGroup = new THREE.Group();
  private contourPreviewGroup = new THREE.Group();
  private freehandPreviewGroup = new THREE.Group();
  private eraserRingGroup = new THREE.Group();
  private contourGen = new ContourTrenchGenerator();
  private lastContourHit: { x: number; z: number; h: number } | null = null;
  private lastContourResult: ContourResult | null = null;
  private lastContourTrenchLines: ContourTrenchLinesResult | null = null;
  private lastContourKey = '';
  private freehandRawPoints: TrenchPoint[] = [];
  private freehandDraftWaypoints: TrenchPoint[] = [];
  private isFreehandDragging = false;
  private lastEraserPos: TrenchPoint | null = null;
  private lastCursorWorldPos: THREE.Vector3 | null = null;
  private selectedIslandId: string | null = null;
  private cursorRing: THREE.Mesh;
  private rangeArcOverlay: RangeArcOverlay;
  public visuals: SandboxVisuals;
  private presetShipMeshes: THREE.Group[] = [];
  private saveDebounceTimer: number | null = null;

  // Unified entity cache & multi-selection
  private cachedEntities: SandboxEntityRef[] = [];
  private entitiesDirty = true;
  public selectedKeys = new Set<string>();
  public hoveredEntityKey: string | null = null;
  public lastClickMutated = false;

  // Interactive gesture states
  private placementDrag: PlacementDragState | null = null;
  private moveDrag: MoveDragState | null = null;
  private rotateDrag: RotateHandleDragState | null = null;

  // History & multi-item clipboard
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private clipboard: SandboxClipboardItem[] = [];
  private lastRotateUndoMs = 0;
  private lastIslandBrushUndoMs = 0;
  private eraserStrokeCaptured = false;
  private readonly maxUndoSteps = 50;

  public active = false;
  public map: MapConfig;
  public brush: SandboxBrushOptions = {
    tool: 'select',
    fleet: 'teamB',
    biome: 'volcanic_black',
    islandShape: 'porkchop',
    islandSeed: 1945,
    islandBeachHeadingDeg: -90,
    islandBeachCount: 2,
    islandBeachWidthDeg: 32,
    islandCliffRatio: 74,
    islandReefCoverage: 18,
    islandRadius: 640,
    islandHeight: 120,
    batteryCaliberMm: 150,
    batteryModelId: 'de_m272_150',
    airfieldCapacity: DEFAULT_AIRFIELD_CAPACITY,
    airfieldSelectedModelId: 'a6m2',
    airfieldAddCount: 6,
    airfieldLoadout: [
      { modelId: 'a6m2', count: 12 },
      { modelId: 'd3a', count: 12 },
      { modelId: 'b5n', count: 6 },
    ],
    airfieldFighters: 12,
    airfieldDiveBombers: 12,
    airfieldTorpBombers: 6,
    captureRadius: 175,
    captureOwner: 'teamB',
    fortType: 'trench',
    fortPlaceMode: 'freehand',
    contourArcDegrees: 360,
    contourSpacingScale: 0.95,
    contourZigzag: false,
    contourMaxSlopeDeg: 35,
    contourSeaMargin: 3,
    contourTrenchLength: 64,
    eraserRadius: 18,
    eraseTarget: 'all_units',
    trenchEraseMode: 'brush',
    aaModelId: 'flak36_88',
    groundType: 'tank',
    tankModelId: 'tiger_i',
    artModelId: 'm1_155_long_tom',
    infantryWeapon: 'flamethrower',
    ecoBudgetA: 6000,
    ecoBudgetB: 6000,
    ecoDeploySec: 120,
    ecoFactionA: 'allies',
    ecoFactionB: 'axis',
    ecoAllowLand: true,
    ecoAllowAirfields: true,
    presetShipClassId: 'enterprise',
    carrierSelectedModelId: 'f6f',
    carrierAddCount: 6,
    navalFormation: 'single',
    spawnDeployWidthA: DEFAULT_DEPLOY_SIZE.width,
    spawnDeployDepthA: DEFAULT_DEPLOY_SIZE.depth,
    spawnDeployWidthB: DEFAULT_DEPLOY_SIZE.width,
    spawnDeployDepthB: DEFAULT_DEPLOY_SIZE.depth,
    placementHeadingDeg: 0,
  };

  private nextItemId = 100;

  constructor(scene: THREE.Scene, terrain: IslandTerrainManager) {
    this.scene = scene;
    this.terrain = terrain;
    this.map = this.loadSavedMap();

    const ringGeo = new THREE.RingGeometry(24, 34, 28);
    ringGeo.rotateX(-Math.PI / 2);
    this.cursorRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    this.cursorRing.visible = false;
    this.overlayGroup.add(this.cursorRing);
    this.scene.add(this.overlayGroup);
    this.contourPreviewGroup.visible = false;
    this.scene.add(this.contourPreviewGroup);
    this.freehandPreviewGroup.visible = false;
    this.scene.add(this.freehandPreviewGroup);
    this.eraserRingGroup.visible = false;
    this.scene.add(this.eraserRingGroup);

    this.rangeArcOverlay = new RangeArcOverlay(this.scene);
    this.visuals = new SandboxVisuals(this.scene, this.terrain);
    this.syncNextItemIdFromMap(true);
  }

  /**
   * Scans all entity IDs in `this.map`, deduplicates any colliding IDs (e.g. from older saves),
   * and advances `this.nextItemId` strictly past the highest existing numeric ID suffix.
   */
  private syncNextItemIdFromMap(deduplicate = true): void {
    let maxNum = Math.max(this.nextItemId - 1, 99);
    const scanMax = (id?: string) => {
      if (!id) return;
      const m = id.match(/(\d+)$/);
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    };

    for (const ps of this.map.presetShips ?? []) scanMax(ps.id);
    for (const isl of this.map.islands) {
      scanMax(isl.id);
      for (const cb of isl.coastalBatteries ?? []) scanMax(cb.id);
      if (isl.airfield) scanMax(isl.airfield.id);
      for (const af of isl.airfields ?? []) scanMax(af.id);
      for (const f of isl.fortifications ?? []) scanMax(f.id);
      for (const tl of isl.trenchLines ?? []) scanMax(tl.id);
      for (const cp of isl.capturePoints ?? []) scanMax(cp.id);
    }
    this.nextItemId = maxNum + 1;

    if (!deduplicate) return;

    const seen = new Set<string>();
    const ensureUnique = (curId: string | undefined, prefix: string): string => {
      if (curId && !seen.has(curId)) {
        seen.add(curId);
        return curId;
      }
      let next = `${prefix}-${this.nextItemId++}`;
      while (seen.has(next)) {
        next = `${prefix}-${this.nextItemId++}`;
      }
      seen.add(next);
      return next;
    };

    for (const ps of this.map.presetShips ?? []) {
      ps.id = ensureUnique(ps.id, 'ps');
    }
    for (const isl of this.map.islands) {
      isl.id = ensureUnique(isl.id, 'sb-isl');
      for (const cb of isl.coastalBatteries ?? []) cb.id = ensureUnique(cb.id, 'sb-cb');
      if (isl.airfield) isl.airfield.id = ensureUnique(isl.airfield.id, 'sb-af');
      for (const af of isl.airfields ?? []) af.id = ensureUnique(af.id, 'sb-af');
      for (const f of isl.fortifications ?? []) f.id = ensureUnique(f.id, 'sb-ft');
      for (const tl of isl.trenchLines ?? []) tl.id = ensureUnique(tl.id, 'sb-tl');
      for (const cp of isl.capturePoints ?? []) cp.id = ensureUnique(cp.id, 'sb-cp');
    }
  }

  private generateUniqueId(prefix: string): string {
    const existing = new Set<string>();
    for (const ps of this.map.presetShips ?? []) existing.add(ps.id);
    for (const isl of this.map.islands) {
      existing.add(isl.id);
      for (const cb of isl.coastalBatteries ?? []) existing.add(cb.id);
      if (isl.airfield) existing.add(isl.airfield.id);
      for (const af of isl.airfields ?? []) existing.add(af.id);
      for (const f of isl.fortifications ?? []) existing.add(f.id);
      for (const tl of isl.trenchLines ?? []) existing.add(tl.id);
      for (const cp of isl.capturePoints ?? []) existing.add(cp.id);
    }
    let id = `${prefix}-${this.nextItemId++}`;
    while (existing.has(id)) {
      id = `${prefix}-${this.nextItemId++}`;
    }
    return id;
  }

  // =========================================================================
  // Input Mode State Machine
  // =========================================================================

  public getEditorMode(): SandboxEditorMode {
    const t = this.brush.tool;
    if (t === 'select') return 'SELECT_EDIT';
    if (t === 'island') return 'TERRAIN_EDIT';
    if (t === 'erase') {
      return this.isTrenchBrushEraserActive() ? 'TRENCH_BRUSH' : 'DELETE_BRUSH';
    }
    if (t === 'fortification') {
      if (this.brush.fortType === 'trench' || this.brush.fortPlaceMode === 'contour') {
        return 'TRENCH_BRUSH';
      }
      return 'PLACE_ENTITY';
    }
    return 'PLACE_ENTITY';
  }

  public getActivePlacementKind(): SandboxEntityKind | null {
    if (this.getEditorMode() !== 'PLACE_ENTITY') return null;
    const t = this.brush.tool;
    if (t === 'battery') return 'battery';
    if (t === 'airfield') return 'airfield';
    if (t === 'capture_point') return 'capture_point';
    if (t === 'fortification') return 'bunker';
    if (t === 'garrison') return 'garrison';
    if (t === 'preset_ship') return 'preset_ship';
    if (t === 'spawn_red' || t === 'spawn_blue') return 'spawn_point';
    return null;
  }

  public exitToolToSelect(): boolean {
    this.cancelPlacementDrag();
    this.clearFreehandPreview();
    this.clearContourPreview();
    if (this.brush.tool !== 'select') {
      this.brush.tool = 'select';
      this.syncCoastlineOverlay();
      this.invalidateContourPreview();
      return true;
    }
    return false;
  }

  public isDraggingEntityOrHandle(): boolean {
    return this.moveDrag !== null || this.rotateDrag !== null;
  }

  public isPlacementDragging(): boolean {
    return this.placementDrag !== null;
  }

  // =========================================================================
  // Unified Entity Enumeration & Selection
  // =========================================================================

  public markEntitiesDirty(): void {
    this.entitiesDirty = true;
  }

  public getAllEntities(): SandboxEntityRef[] {
    if (this.entitiesDirty) {
      this.cachedEntities = collectMapEntities(this.map);
      this.entitiesDirty = false;
      // Prune stale selected keys
      const validKeys = new Set(this.cachedEntities.map((e) => e.key));
      for (const k of Array.from(this.selectedKeys)) {
        if (!validKeys.has(k)) this.selectedKeys.delete(k);
      }
      if (this.hoveredEntityKey && !validKeys.has(this.hoveredEntityKey)) {
        this.hoveredEntityKey = null;
      }
    }
    return this.cachedEntities;
  }

  public getEntityByKey(key: string): SandboxEntityRef | null {
    return this.getAllEntities().find((e) => e.key === key) ?? null;
  }

  public getSelectedEntities(): SandboxEntityRef[] {
    if (this.selectedKeys.size === 0) return [];
    return this.getAllEntities().filter((e) => this.selectedKeys.has(e.key));
  }

  public getSingleSelectedEntity(): SandboxEntityRef | null {
    if (this.selectedKeys.size !== 1) return null;
    const onlyKey = this.selectedKeys.values().next().value;
    return onlyKey ? this.getEntityByKey(onlyKey) : null;
  }

  /** Backward-compatible getter for legacy callers */
  public get selectedUnit(): SelectedSandboxUnit | null {
    const s = this.getSingleSelectedEntity();
    if (!s || s.kind === 'spawn_point') return null;
    return {
      kind: s.kind === 'bunker' ? 'fort' : s.kind,
      id: s.id,
      islandId: s.islandId,
      index: s.index,
      isLegacyAirfield: s.isLegacyAirfield,
      label: s.label,
      detailText: s.detailText,
      x: s.x,
      z: s.z,
      heading: s.heading,
      range: s.range,
      yawHalfArcDeg: s.yawHalfArcDeg,
    };
  }

  public selectEntityByKey(key: string, additive = false): SandboxEntityRef | null {
    const ent = this.getEntityByKey(key);
    if (!ent) return null;
    if (additive) {
      if (this.selectedKeys.has(key)) this.selectedKeys.delete(key);
      else this.selectedKeys.add(key);
    } else {
      this.selectedKeys.clear();
      this.selectedKeys.add(key);
    }
    const single = this.getSingleSelectedEntity();
    if (single && single.capabilities.hasFacing) {
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(single.heading) % 360) + 360) % 360);
    }
    this.syncSelectionVisuals();
    return ent;
  }

  public selectEntitiesByKeys(keys: string[]): void {
    this.selectedKeys.clear();
    const valid = new Set(this.getAllEntities().map((e) => e.key));
    for (const k of keys) {
      if (valid.has(k)) this.selectedKeys.add(k);
    }
    this.syncSelectionVisuals();
  }

  public clearSelectedUnit(): void {
    this.selectedKeys.clear();
    this.rangeArcOverlay.hide();
    this.visuals.updateSelectionVisuals([]);
    this.visuals.hideHeadingHandle();
  }

  public selectEntitiesInScreenBox(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    camera: THREE.Camera,
    viewportW: number,
    viewportH: number,
    additive = false
  ): number {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const proj = new THREE.Vector3();

    if (!additive) {
      this.selectedKeys.clear();
    }

    let matched = 0;
    for (const ent of this.getAllEntities()) {
      // Do not scoop up spawn points during unit marquee selection unless they are the only thing
      if (ent.kind === 'spawn_point') continue;
      const wy =
        ent.capabilities.domain === 'WATER'
          ? 4.0
          : Math.max(1.0, this.terrain.getTerrainHeight(ent.x, ent.z) + 4.0);
      proj.set(ent.x, wy, ent.z).project(camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * viewportW;
      const sy = (-proj.y * 0.5 + 0.5) * viewportH;
      if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
        this.selectedKeys.add(ent.key);
        matched++;
      }
    }

    this.syncSelectionVisuals();
    return matched;
  }

  public findEntityAtWorld(x: number, z: number): SandboxEntityRef | null {
    let best: SandboxEntityRef | null = null;
    let bestDist = Infinity;
    for (const ent of this.getAllEntities()) {
      const desc = getEntityDescriptor(ent.kind);
      const d = Math.hypot(x - ent.x, z - ent.z);
      if (d <= desc.pickRadius && d < bestDist) {
        bestDist = d;
        best = ent;
      }
    }
    return best;
  }

  public syncSelectionVisuals(invalidDrag = false, forceRebuild = false): void {
    if (!this.active || this.getEditorMode() !== 'SELECT_EDIT') {
      this.visuals.updateSelectionVisuals([]);
      this.visuals.hideHeadingHandle();
      if (this.getEditorMode() !== 'PLACE_ENTITY') {
        this.rangeArcOverlay.hide();
      }
      return;
    }

    const selected = this.getSelectedEntities();
    this.visuals.updateSelectionVisuals(selected, invalidDrag, forceRebuild);

    if (selected.length === 1) {
      this.showSelectedRangeArc();
    } else {
      this.rangeArcOverlay.hide();
    }
  }

  public syncFrameVisuals(camera: THREE.Camera): void {
    if (!this.active) return;
    if (this.getEditorMode() === 'SELECT_EDIT' && !this.moveDrag) {
      const single = this.getSingleSelectedEntity();
      this.visuals.updateHeadingHandle(single, camera);
    } else {
      this.visuals.hideHeadingHandle();
    }
  }

  public setAltFirepowerWeb(visible: boolean): void {
    this.visuals.setFirepowerWebVisible(this.active && visible, this.active ? this.map : null);
  }

  // =========================================================================
  // Economy & Spawn Zone Helpers (preserved)
  // =========================================================================

  public getDeployZones(): Record<FleetSide, DeployZoneBox> {
    return computeMapDeployZones(this.map);
  }

  public syncSpawnSizesFromMap(): void {
    const z = this.getDeployZones();
    this.brush.spawnDeployWidthA = Math.round(z.teamA.maxX - z.teamA.minX);
    this.brush.spawnDeployDepthA = Math.round(z.teamA.maxZ - z.teamA.minZ);
    this.brush.spawnDeployWidthB = Math.round(z.teamB.maxX - z.teamB.minX);
    this.brush.spawnDeployDepthB = Math.round(z.teamB.maxZ - z.teamB.minZ);
  }

  public updateSpawnDeploySize(fleet: FleetSide, width: number, depth: number): { ok: boolean; msg: string } {
    const w = Math.max(600, Math.min(6000, Math.round(width)));
    const d = Math.max(600, Math.min(7000, Math.round(depth)));
    if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
    const cur =
      this.map.fleetSpawns[fleet] ??
      (fleet === 'teamA' ? { x: -1800, z: 0, heading: 0 } : { x: 1800, z: 0, heading: Math.PI });
    const otherFleet: FleetSide = fleet === 'teamA' ? 'teamB' : 'teamA';
    const otherZone = this.getDeployZones()[otherFleet];
    const candZone = makeDeployZoneFromCenter(cur.x, cur.z, w, d);
    if (doDeployZonesOverlap(candZone, otherZone)) {
      this.syncSpawnSizesFromMap();
      return { ok: false, msg: '部署区域不可重叠' };
    }
    this.pushUndoSnapshot();
    this.map.fleetSpawns[fleet] = { ...cur, deployWidth: w, deployDepth: d };
    this.markEntitiesDirty();
    this.syncSpawnSizesFromMap();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: `已更新${fleet === 'teamA' ? '红方' : '蓝方'}部署范围：${w} × ${d} m` };
  }

  public syncEconomyFromMap(): void {
    const eco = this.map.economy;
    if (!eco) return;
    this.brush.ecoBudgetA = eco.budgetA;
    this.brush.ecoBudgetB = eco.budgetB;
    this.brush.ecoDeploySec = eco.deployTimeSec;
    this.brush.ecoFactionA = eco.allowedFactions.teamA;
    this.brush.ecoFactionB = eco.allowedFactions.teamB;
    this.brush.ecoAllowLand = eco.allowLandUnits;
    this.brush.ecoAllowAirfields = eco.allowAirfields;
  }

  public syncEconomyToMap(): void {
    this.map.economy = {
      budgetA: Math.max(500, Math.round(this.brush.ecoBudgetA || 6000)),
      budgetB: Math.max(500, Math.round(this.brush.ecoBudgetB || 6000)),
      deployTimeSec: Math.max(30, Math.min(600, Math.round(this.brush.ecoDeploySec || 120))),
      allowedFactions: {
        teamA: this.brush.ecoFactionA,
        teamB: this.brush.ecoFactionB,
      },
      allowLandUnits: this.brush.ecoAllowLand,
      allowAirfields: this.brush.ecoAllowAirfields,
    };
    this.saveMap();
  }

  public loadSavedMap(): MapConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MapConfig;
        if (parsed && Array.isArray(parsed.islands)) {
          parsed.id = 'sandbox';
          for (const isl of parsed.islands) normalizeIslandTerrainGen(isl);
          return parsed;
        }
      }
    } catch {
      // ignore invalid saved data
    }
    return createDefaultSandboxMap();
  }

  public saveMap(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.map));
    } catch {
      // ignore storage quota
    }
  }

  // =========================================================================
  // Undo / Redo & Edit State
  // =========================================================================

  public clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.eraserStrokeCaptured = false;
  }

  public pushUndoSnapshot(snapshotJson?: string): void {
    const snap = snapshotJson ?? JSON.stringify(this.map);
    if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === snap) {
      return;
    }
    this.undoStack.push(snap);
    if (this.undoStack.length > this.maxUndoSteps) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  public getEditState(): SandboxEditState {
    const selected = this.getSelectedEntities();
    const single = selected.length === 1 ? selected[0] : null;
    const canCopy = selected.some((s) => s.capabilities.allowCopy);
    const hasDeletable = selected.some((s) => s.capabilities.allowDelete);
    const clipLabel =
      this.clipboard.length === 0
        ? null
        : this.clipboard.length === 1
        ? this.clipboard[0].label
        : `${this.clipboard.length} 个单位`;

    let selectedCarrierHangar: SandboxCarrierHangarState | null = null;
    if (single?.kind === 'preset_ship') {
      const ps = (this.map.presetShips ?? [])[single.index];
      if (ps) {
        const cap = getCarrierHangarCapacity(ps.classId);
        if (cap > 0) {
          const meta = SHIP_CATALOG.find((s) => s.classId === ps.classId);
          const loadout =
            ps.aircraftLoadout !== undefined
              ? ps.aircraftLoadout.map((e) => ({ ...e }))
              : getDefaultCarrierLoadout(ps.classId);
          selectedCarrierHangar = {
            shipIndex: single.index,
            shipName: meta?.nameCn ?? ps.classId,
            capacity: cap,
            loadout,
          };
        }
      }
    }

    return {
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      canCopy,
      canPaste: this.clipboard.length > 0,
      hasSelection: hasDeletable,
      selectedCount: selected.length,
      clipboardLabel: clipLabel,
      selectedLabel: single ? single.label : selected.length > 1 ? `已选 ${selected.length} 个单位` : null,
      selectedDetail: single ? single.detailText : selected.length > 1 ? '可拖拽整体移动、切换阵营、复制或删除' : null,
      selectedCanRotate: single !== null && single.capabilities.hasFacing,
      selectedCarrierHangar,
      editorMode: this.getEditorMode(),
    };
  }

  public updateSelectedCarrierLoadout(
    action: 'add' | 'adjust' | 'remove' | 'clear' | 'reset',
    modelId?: AircraftModelId,
    delta = 1
  ): { ok: boolean; msg: string } {
    const single = this.getSingleSelectedEntity();
    if (!single || single.kind !== 'preset_ship') {
      return { ok: false, msg: '请先选中预设航母' };
    }
    const ps = (this.map.presetShips ?? [])[single.index];
    if (!ps) return { ok: false, msg: '预设舰船不存在' };
    const cap = getCarrierHangarCapacity(ps.classId);
    if (cap <= 0) return { ok: false, msg: '该舰不是航空母舰' };

    const beforeSnap = JSON.stringify(this.map);
    let list: AircraftLoadoutEntry[] =
      ps.aircraftLoadout !== undefined
        ? ps.aircraftLoadout.map((e) => ({ ...e }))
        : getDefaultCarrierLoadout(ps.classId);

    if (action === 'reset') {
      list = getDefaultCarrierLoadout(ps.classId);
    } else if (action === 'clear') {
      list = [];
    } else if (action === 'remove' && modelId) {
      list = list.filter((e) => e.modelId !== modelId);
    } else if (action === 'add' && modelId) {
      const used = getLoadoutTotalCount(list);
      const rem = Math.max(0, cap - used);
      const add = Math.min(rem, Math.max(1, Math.round(delta || 1)));
      if (add <= 0) return { ok: false, msg: `已达机库容量上限（${cap} 架）` };
      const exist = list.find((e) => e.modelId === modelId);
      if (exist) exist.count += add;
      else list.push({ modelId, count: add });
    } else if (action === 'adjust' && modelId) {
      const used = getLoadoutTotalCount(list);
      if (delta > 0 && used >= cap) {
        return { ok: false, msg: `已达机库容量上限（${cap} 架）` };
      }
      const exist = list.find((e) => e.modelId === modelId);
      if (!exist) return { ok: false, msg: '该机型不在库存中' };
      const adj = delta > 0 ? Math.min(delta, cap - used) : delta;
      exist.count = Math.max(0, exist.count + adj);
      list = list.filter((e) => e.count > 0);
    }

    ps.aircraftLoadout = clampLoadoutToCapacity(list, cap);
    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.saveMap();
    const total = getLoadoutTotalCount(ps.aircraftLoadout);
    return { ok: true, msg: `舰载机库存已更新（${total}/${cap} 架）` };
  }

  public undo(): { ok: boolean; msg: string } {
    if (this.undoStack.length === 0) {
      return { ok: false, msg: '无可撤销操作' };
    }
    this.redoStack.push(JSON.stringify(this.map));
    if (this.redoStack.length > this.maxUndoSteps) {
      this.redoStack.shift();
    }
    const prevJson = this.undoStack.pop()!;
    this.map = JSON.parse(prevJson) as MapConfig;
    this.map.id = 'sandbox';
    this.syncNextItemIdFromMap(false);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    this.clearFreehandPreview();
    this.cancelPlacementDrag();
    this.syncEconomyFromMap();
    this.syncSpawnSizesFromMap();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: '已撤销' };
  }

  public redo(): { ok: boolean; msg: string } {
    if (this.redoStack.length === 0) {
      return { ok: false, msg: '无可重做操作' };
    }
    this.undoStack.push(JSON.stringify(this.map));
    if (this.undoStack.length > this.maxUndoSteps) {
      this.undoStack.shift();
    }
    const nextJson = this.redoStack.pop()!;
    this.map = JSON.parse(nextJson) as MapConfig;
    this.map.id = 'sandbox';
    this.syncNextItemIdFromMap(false);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    this.clearFreehandPreview();
    this.cancelPlacementDrag();
    this.syncEconomyFromMap();
    this.syncSpawnSizesFromMap();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: '已重做' };
  }

  // =========================================================================
  // Multi-Unit Clipboard (Copy / Paste / Duplicate) & Delete
  // =========================================================================

  private extractEntityForClipboard(ent: SandboxEntityRef, cx: number, cz: number): SandboxClipboardItem | null {
    if (!ent.capabilities.allowCopy) return null;
    const dx = Math.round(ent.x - cx);
    const dz = Math.round(ent.z - cz);
    if (ent.kind === 'preset_ship') {
      const ps = (this.map.presetShips ?? [])[ent.index];
      if (!ps) return null;
      return { kind: 'preset_ship', label: ent.label, dx, dz, data: JSON.parse(JSON.stringify(ps)) };
    }
    if (!ent.islandId) return null;
    const isl = this.map.islands.find((i) => i.id === ent.islandId);
    if (!isl) return null;
    if (ent.kind === 'battery') {
      const cb = isl.coastalBatteries[ent.index];
      if (!cb) return null;
      const cloned = JSON.parse(JSON.stringify(cb)) as IslandSpec['coastalBatteries'][number];
      if (!cloned.fleet && ent.fleet !== 'neutral') cloned.fleet = ent.fleet;
      return { kind: 'battery', label: cb.label, dx, dz, data: cloned };
    }
    if (ent.kind === 'bunker') {
      const f = isl.fortifications?.[ent.index];
      if (!f) return null;
      const cloned = JSON.parse(JSON.stringify(f)) as NonNullable<IslandSpec['fortifications']>[number];
      if (!cloned.fleet && ent.fleet !== 'neutral') cloned.fleet = ent.fleet;
      return { kind: 'bunker', label: f.label, dx, dz, data: cloned };
    }
    if (ent.kind === 'garrison') {
      const g = isl.initialGarrison?.[ent.index];
      if (!g) return null;
      const cloned = JSON.parse(JSON.stringify(g)) as IslandSpec['initialGarrison'][number];
      if (!cloned.fleet && ent.fleet !== 'neutral') cloned.fleet = ent.fleet;
      return { kind: 'garrison', label: g.label, dx, dz, data: cloned };
    }
    if (ent.kind === 'airfield') {
      const af = ent.isLegacyAirfield ? isl.airfield : isl.airfields?.[ent.index];
      if (!af) return null;
      const cloned = JSON.parse(JSON.stringify(af)) as AirfieldSpec;
      if (!cloned.fleet && ent.fleet !== 'neutral') cloned.fleet = ent.fleet;
      return { kind: 'airfield', label: af.label, dx, dz, data: cloned };
    }
    if (ent.kind === 'capture_point') {
      const cp = isl.capturePoints?.[ent.index];
      if (!cp) return null;
      const cloned = JSON.parse(JSON.stringify(cp)) as IslandSpec['capturePoints'][number];
      if (!cloned.initialOwner) cloned.initialOwner = ent.fleet;
      return { kind: 'capture_point', label: cp.name || `据点 [${cp.code}]`, dx, dz, data: cloned };
    }
    return null;
  }

  public copySelectedUnit(): { ok: boolean; msg: string } {
    let targets = this.getSelectedEntities().filter((e) => e.capabilities.allowCopy);
    if (targets.length === 0 && this.lastCursorWorldPos) {
      const hit = this.findEntityAtWorld(this.lastCursorWorldPos.x, this.lastCursorWorldPos.z);
      if (hit && hit.capabilities.allowCopy) {
        this.selectEntityByKey(hit.key, false);
        targets = [hit];
      }
    }
    if (targets.length === 0) {
      return { ok: false, msg: '请先选中可复制的单位' };
    }
    const cx = targets.reduce((s, e) => s + e.x, 0) / targets.length;
    const cz = targets.reduce((s, e) => s + e.z, 0) / targets.length;
    const items: SandboxClipboardItem[] = [];
    for (const t of targets) {
      const it = this.extractEntityForClipboard(t, cx, cz);
      if (it) items.push(it);
    }
    if (items.length === 0) {
      return { ok: false, msg: '未找到可复制的单位' };
    }
    this.clipboard = items;
    return {
      ok: true,
      msg: items.length === 1 ? `已复制 ${items[0].label}` : `已复制 ${items.length} 个单位`,
    };
  }

  public pasteClipboard(atWorldPos?: THREE.Vector3 | null, offsetMode = false): { ok: boolean; msg: string } {
    if (this.clipboard.length === 0) {
      return { ok: false, msg: '剪贴板为空' };
    }
    const baseCentroidX = this.clipboard.reduce((s, it) => s + it.data.x, 0) / this.clipboard.length;
    const baseCentroidZ = this.clipboard.reduce((s, it) => s + it.data.z, 0) / this.clipboard.length;

    const findBestPasteAnchor = (): { x: number; z: number } => {
      if (!offsetMode) {
        const cursor = atWorldPos ?? this.lastCursorWorldPos;
        if (cursor) {
          const allCursorValid = this.clipboard.some((item) => {
            const heading =
              item.kind === 'preset_ship'
                ? item.data.heading
                : item.kind === 'capture_point'
                ? 0
                : (item.data as any).heading ?? 0;
            return validateEntityPlacement(
              item.kind,
              Math.round(cursor.x + item.dx),
              Math.round(cursor.z + item.dz),
              heading,
              this.terrain,
              this.map,
              { shipClassId: item.kind === 'preset_ship' ? item.data.classId : undefined }
            ).valid;
          });
          if (allCursorValid) return { x: cursor.x, z: cursor.z };
        }
      }
      // Try radial offsets near original position so toolbar Paste / Ctrl+D always finds a clean nearby spot
      const radii = [70, 110, 160, 220];
      for (const r of radii) {
        for (let step = 0; step < 8; step++) {
          const a = (step / 8) * Math.PI * 2 + Math.PI / 4;
          const cx = baseCentroidX + Math.cos(a) * r;
          const cz = baseCentroidZ + Math.sin(a) * r;
          const anyValid = this.clipboard.some((item) => {
            const heading =
              item.kind === 'preset_ship'
                ? item.data.heading
                : item.kind === 'capture_point'
                ? 0
                : (item.data as any).heading ?? 0;
            return validateEntityPlacement(
              item.kind,
              Math.round(cx + item.dx),
              Math.round(cz + item.dz),
              heading,
              this.terrain,
              this.map,
              { shipClassId: item.kind === 'preset_ship' ? item.data.classId : undefined }
            ).valid;
          });
          if (anyValid) return { x: cx, z: cz };
        }
      }
      return { x: baseCentroidX + 68, z: baseCentroidZ + 68 };
    };

    const anchor = findBestPasteAnchor();
    const baseX = anchor.x;
    const baseZ = anchor.z;

    const beforeSnap = JSON.stringify(this.map);
    const newKeys: string[] = [];
    let skipped = 0;

    for (const item of this.clipboard) {
      const tx = Math.round(baseX + item.dx);
      const tz = Math.round(baseZ + item.dz);
      const heading =
        item.kind === 'preset_ship'
          ? item.data.heading
          : item.kind === 'capture_point'
          ? 0
          : (item.data as any).heading ?? 0;
      const check = validateEntityPlacement(item.kind, tx, tz, heading, this.terrain, this.map, {
        shipClassId: item.kind === 'preset_ship' ? item.data.classId : undefined,
      });
      if (!check.valid) {
        skipped++;
        continue;
      }

      if (item.kind === 'preset_ship') {
        if (!this.map.presetShips) this.map.presetShips = [];
        const cloned = JSON.parse(JSON.stringify(item.data)) as NonNullable<MapConfig['presetShips']>[number];
        cloned.id = this.generateUniqueId('ps');
        cloned.x = tx;
        cloned.z = tz;
        const idx = this.map.presetShips.length;
        this.map.presetShips.push(cloned);
        newKeys.push(`preset_ship:${idx}`);
        continue;
      }

      const isl = this.findNearestHostIsland(tx, tz);
      if (!isl) {
        skipped++;
        continue;
      }
      this.map.isAmphibious = true;

      if (item.kind === 'battery') {
        const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['coastalBatteries'][number];
        cloned.id = this.generateUniqueId('sb-cb');
        cloned.x = tx;
        cloned.z = tz;
        const idx = isl.coastalBatteries.length;
        isl.coastalBatteries.push(cloned);
        newKeys.push(`battery:${isl.id}:${idx}`);
      } else if (item.kind === 'bunker') {
        if (!isl.fortifications) isl.fortifications = [];
        const cloned = JSON.parse(JSON.stringify(item.data)) as NonNullable<IslandSpec['fortifications']>[number];
        cloned.id = this.generateUniqueId('sb-ft');
        cloned.x = tx;
        cloned.z = tz;
        const idx = isl.fortifications.length;
        isl.fortifications.push(cloned);
        newKeys.push(`bunker:${isl.id}:${idx}`);
      } else if (item.kind === 'garrison') {
        const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['initialGarrison'][number];
        cloned.x = tx;
        cloned.z = tz;
        const idx = isl.initialGarrison.length;
        isl.initialGarrison.push(cloned);
        newKeys.push(`garrison:${isl.id}:${idx}`);
      } else if (item.kind === 'airfield') {
        if (!isl.airfields) isl.airfields = [];
        const cloned = JSON.parse(JSON.stringify(item.data)) as AirfieldSpec;
        cloned.id = this.generateUniqueId('sb-af');
        cloned.x = tx;
        cloned.z = tz;
        const idx = isl.airfields.length;
        isl.airfields.push(cloned);
        newKeys.push(`airfield:${isl.id}:${idx}`);
      } else if (item.kind === 'capture_point') {
        const totalCPs = this.map.islands.reduce((sum, i) => sum + (i.capturePoints?.length ?? 0), 0);
        const code = String.fromCharCode(65 + (totalCPs % 26));
        const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['capturePoints'][number];
        cloned.id = this.generateUniqueId('sb-cp');
        cloned.code = code;
        cloned.name = `战略据点 ${code}`;
        cloned.x = tx;
        cloned.z = tz;
        const idx = isl.capturePoints.length;
        isl.capturePoints.push(cloned);
        newKeys.push(`capture_point:${isl.id}:${idx}`);
      }
    }

    if (newKeys.length === 0) {
      return { ok: false, msg: '当前位置不符合地形或水域要求，无法粘贴' };
    }

    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.brush.tool = 'select';
    this.selectEntitiesByKeys(newKeys);
    this.saveMap();
    this.rebuildSpawnMarkers();
    const skipText = skipped > 0 ? `（跳过 ${skipped} 处非法位置）` : '';
    return {
      ok: true,
      msg: newKeys.length === 1 ? `已粘贴 ${this.clipboard[0].label}` : `已粘贴 ${newKeys.length} 个单位${skipText}`,
    };
  }

  public duplicateSelectedUnit(): { ok: boolean; msg: string } {
    const cp = this.copySelectedUnit();
    if (!cp.ok) return cp;
    return this.pasteClipboard(null, true);
  }

  public deleteSelectedUnit(): { ok: boolean; msg: string } {
    const targets = this.getSelectedEntities().filter((e) => e.capabilities.allowDelete);
    if (targets.length === 0) return { ok: false, msg: '未选中可删除的单位' };

    const beforeSnap = JSON.stringify(this.map);
    // Delete in descending index order per array so splicing never shifts earlier targets!
    const sorted = [...targets].sort((a, b) => b.index - a.index);
    let removed = 0;

    for (const u of sorted) {
      if (u.kind === 'preset_ship' && this.map.presetShips && this.map.presetShips[u.index]) {
        this.map.presetShips.splice(u.index, 1);
        removed++;
      } else if (u.islandId) {
        const isl = this.map.islands.find((i) => i.id === u.islandId);
        if (!isl) continue;
        if (u.kind === 'battery' && isl.coastalBatteries[u.index]) {
          isl.coastalBatteries.splice(u.index, 1);
          removed++;
        } else if (u.kind === 'bunker' && isl.fortifications?.[u.index]) {
          isl.fortifications.splice(u.index, 1);
          removed++;
        } else if (u.kind === 'garrison' && isl.initialGarrison?.[u.index]) {
          isl.initialGarrison.splice(u.index, 1);
          removed++;
        } else if (u.kind === 'airfield') {
          if (u.isLegacyAirfield && isl.airfield) {
            isl.airfield = undefined;
            removed++;
          } else if (isl.airfields?.[u.index]) {
            isl.airfields.splice(u.index, 1);
            removed++;
          }
        } else if (u.kind === 'capture_point' && isl.capturePoints[u.index]) {
          isl.capturePoints.splice(u.index, 1);
          removed++;
        }
      }
    }

    if (removed === 0) {
      return { ok: false, msg: '单位已不存在' };
    }

    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return {
      ok: true,
      msg: removed === 1 ? `已删除 ${targets[0].label}` : `已删除 ${removed} 个单位`,
    };
  }

  public toggleSelectedFleet(explicitFleet?: FleetSide): { ok: boolean; msg: string } {
    const targets = this.getSelectedEntities().filter((e) => e.capabilities.allowFleetToggle);
    if (targets.length === 0) return { ok: false, msg: '当前选中单位不支持切换阵营' };

    const beforeSnap = JSON.stringify(this.map);
    let changed = 0;

    for (const ent of targets) {
      const nextFleet: FleetSide | 'neutral' = explicitFleet
        ? explicitFleet
        : ent.capabilities.allowNeutralOwner
        ? ent.fleet === 'teamA'
          ? 'teamB'
          : ent.fleet === 'teamB'
          ? 'neutral'
          : 'teamA'
        : ent.fleet === 'teamA'
        ? 'teamB'
        : 'teamA';

      if (ent.kind === 'preset_ship' && this.map.presetShips?.[ent.index]) {
        const fl = nextFleet === 'neutral' ? 'teamB' : nextFleet;
        this.map.presetShips[ent.index].fleet = fl;
        changed++;
      } else if (ent.islandId) {
        const isl = this.map.islands.find((i) => i.id === ent.islandId);
        if (!isl) continue;
        if (ent.kind === 'battery' && isl.coastalBatteries[ent.index]) {
          const fl = nextFleet === 'neutral' ? 'teamB' : nextFleet;
          isl.coastalBatteries[ent.index].fleet = fl;
          isl.coastalBatteries[ent.index].label = replaceFleetPrefix(isl.coastalBatteries[ent.index].label, fl);
          changed++;
        } else if (ent.kind === 'bunker' && isl.fortifications?.[ent.index]) {
          const fl = nextFleet === 'neutral' ? 'teamB' : nextFleet;
          isl.fortifications[ent.index].fleet = fl;
          isl.fortifications[ent.index].label = replaceFleetPrefix(isl.fortifications[ent.index].label, fl);
          changed++;
        } else if (ent.kind === 'garrison' && isl.initialGarrison?.[ent.index]) {
          const fl = nextFleet === 'neutral' ? 'teamB' : nextFleet;
          isl.initialGarrison[ent.index].fleet = fl;
          isl.initialGarrison[ent.index].label = replaceFleetPrefix(isl.initialGarrison[ent.index].label, fl);
          changed++;
        } else if (ent.kind === 'airfield') {
          const fl = nextFleet === 'neutral' ? 'teamB' : nextFleet;
          const af = ent.isLegacyAirfield ? isl.airfield : isl.airfields?.[ent.index];
          if (af) {
            af.fleet = fl;
            af.label = replaceFleetPrefix(af.label, fl);
            changed++;
          }
        } else if (ent.kind === 'capture_point' && isl.capturePoints?.[ent.index]) {
          isl.capturePoints[ent.index].initialOwner = nextFleet;
          changed++;
        }
      }
    }

    if (changed === 0) return { ok: false, msg: '未修改任何单位' };
    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.saveMap();
    this.rebuildSpawnMarkers();
    this.syncSelectionVisuals(false, true);
    const flLabel = explicitFleet === 'teamA' ? '红方' : explicitFleet === 'teamB' ? '蓝方' : '';
    return {
      ok: true,
      msg: changed === 1 ? `已切换阵营` : `已将 ${changed} 个单位切换为${flLabel || '另一阵营'}`,
    };
  }

  public applyEntityPatch(entityKey: string, patch: SandboxEntityEditPatch): { ok: boolean; msg: string } {
    const ent = this.getEntityByKey(entityKey);
    if (!ent) return { ok: false, msg: '目标单位不存在' };

    if (ent.kind === 'spawn_point' && ent.spawnFleet && (patch.spawnWidth !== undefined || patch.spawnDepth !== undefined)) {
      const sp = this.map.fleetSpawns?.[ent.spawnFleet];
      const w = patch.spawnWidth ?? sp?.deployWidth ?? DEFAULT_DEPLOY_SIZE.width;
      const d = patch.spawnDepth ?? sp?.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth;
      return this.updateSpawnDeploySize(ent.spawnFleet, w, d);
    }

    const beforeSnap = JSON.stringify(this.map);

    if (ent.kind === 'preset_ship' && this.map.presetShips?.[ent.index]) {
      const ps = this.map.presetShips[ent.index];
      if (patch.fleet && patch.fleet !== 'neutral') ps.fleet = patch.fleet;
      if (patch.shipClassId && patch.shipClassId !== ps.classId) {
        ps.classId = patch.shipClassId;
        const newCap = getCarrierHangarCapacity(ps.classId);
        if (newCap > 0) {
          ps.aircraftLoadout =
            ps.aircraftLoadout !== undefined
              ? clampLoadoutToCapacity(ps.aircraftLoadout, newCap)
              : getDefaultCarrierLoadout(ps.classId);
        } else {
          delete ps.aircraftLoadout;
        }
      }
      if (patch.carrierLoadout !== undefined) {
        const cap = getCarrierHangarCapacity(ps.classId);
        if (cap > 0) {
          ps.aircraftLoadout = clampLoadoutToCapacity(patch.carrierLoadout, cap);
        }
      }
    } else if (ent.islandId) {
      const isl = this.map.islands.find((i) => i.id === ent.islandId);
      if (!isl) return { ok: false, msg: '宿主岛屿不存在' };

      if (ent.kind === 'battery' && isl.coastalBatteries[ent.index]) {
        const cb = isl.coastalBatteries[ent.index];
        if (patch.fleet && patch.fleet !== 'neutral') {
          cb.fleet = patch.fleet;
          cb.label = replaceFleetPrefix(cb.label, patch.fleet);
        }
        if (patch.batteryModelId && patch.batteryModelId in COASTAL_BATTERY_CATALOG) {
          const spec = COASTAL_BATTERY_CATALOG[patch.batteryModelId];
          const fl: FleetSide = cb.fleet ?? isl.owner;
          cb.modelId = spec.id;
          cb.caliberMm = spec.caliberMm;
          cb.range = spec.range;
          cb.reloadTime = spec.reloadTime;
          cb.label = `${fl === 'teamA' ? '红方' : '蓝方'} ${spec.nameCn}`;
        }
      } else if (ent.kind === 'bunker' && isl.fortifications?.[ent.index]) {
        const f = isl.fortifications[ent.index];
        if (patch.fleet && patch.fleet !== 'neutral') {
          f.fleet = patch.fleet;
          f.label = replaceFleetPrefix(f.label, patch.fleet);
        }
        if (patch.fortType && patch.fortType !== 'trench') {
          f.type = patch.fortType;
          const fl: FleetSide = f.fleet ?? isl.owner;
          const prefix = fl === 'teamA' ? '红方' : '蓝方';
          if (f.type === 'aa_fort') {
            const aaId = (f.modelId as AAGunModelId) || 'flak36_88';
            f.modelId = aaId;
            f.label = `${prefix}${AA_GUN_CATALOG[aaId]?.nameCn ?? '防空高炮'}阵地`;
          } else {
            f.modelId = undefined;
            f.label = f.type === 'at_bunker' ? `${prefix}75mm 反坦克碉堡` : `${prefix}混凝土机枪碉堡`;
          }
        }
        if (patch.aaModelId && f.type === 'aa_fort' && patch.aaModelId in AA_GUN_CATALOG) {
          const fl: FleetSide = f.fleet ?? isl.owner;
          f.modelId = patch.aaModelId;
          f.label = `${fl === 'teamA' ? '红方' : '蓝方'}${AA_GUN_CATALOG[patch.aaModelId].nameCn}阵地`;
        }
      } else if (ent.kind === 'garrison' && isl.initialGarrison?.[ent.index]) {
        const g = isl.initialGarrison[ent.index];
        if (patch.fleet && patch.fleet !== 'neutral') {
          g.fleet = patch.fleet;
          g.label = replaceFleetPrefix(g.label, patch.fleet);
        }
        const fl: FleetSide = g.fleet ?? isl.owner;
        const prefix = fl === 'teamA' ? '红方' : '蓝方';
        if (patch.tankModelId && g.type === 'tank' && patch.tankModelId in TANK_CATALOG) {
          g.modelId = patch.tankModelId;
          g.label = `${prefix}${TANK_CATALOG[patch.tankModelId].nameCn}`;
        }
        if (patch.artModelId && g.type === 'artillery' && patch.artModelId in ARTILLERY_CATALOG) {
          g.modelId = patch.artModelId;
          g.label = `${prefix}${ARTILLERY_CATALOG[patch.artModelId].nameCn}`;
        }
        if (patch.infantryWeapon && g.type === 'infantry') {
          const wMap: Record<InfantryWeaponType, string> = {
            mg: '重机枪班',
            flamethrower: '喷火工兵班',
            mortar: '迫击炮班',
            grenade: '手榴弹突击班',
          };
          g.weapon = patch.infantryWeapon;
          g.label = `${prefix}${wMap[patch.infantryWeapon]}`;
        }
      } else if (ent.kind === 'capture_point' && isl.capturePoints?.[ent.index]) {
        const cp = isl.capturePoints[ent.index];
        if (patch.fleet) cp.initialOwner = patch.fleet;
        if (patch.captureCode) cp.code = patch.captureCode;
        if (patch.captureName) cp.name = patch.captureName;
        if (patch.captureRadius !== undefined) cp.radius = Math.max(100, Math.min(320, Math.round(patch.captureRadius)));
      } else if (ent.kind === 'airfield') {
        const af = ent.isLegacyAirfield ? isl.airfield : isl.airfields?.[ent.index];
        if (af) {
          if (patch.fleet && patch.fleet !== 'neutral') {
            af.fleet = patch.fleet;
            af.label = replaceFleetPrefix(af.label, patch.fleet);
          }
          if (patch.airfieldCapacity !== undefined) {
            af.hangarCapacity = Math.max(6, Math.min(150, Math.round(patch.airfieldCapacity)));
          }
          if (patch.airfieldLoadout !== undefined) {
            const cap = af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY;
            const clamped = clampLoadoutToCapacity(patch.airfieldLoadout, cap);
            af.aircraftLoadout = clamped;
            let fCnt = 0;
            let dCnt = 0;
            let tCnt = 0;
            for (const e of clamped) {
              const role = getAircraftModel(e.modelId).role;
              if (role === 'fighter') fCnt += e.count;
              else if (role === 'dive_bomber') dCnt += e.count;
              else tCnt += e.count;
            }
            af.fighterReserve = fCnt;
            af.aircraftReserve = dCnt;
            af.torpBomberReserve = tCnt;
          }
        }
      }
    }

    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.saveMap();
    this.rebuildSpawnMarkers();
    this.syncSelectionVisuals(false, true);
    return { ok: true, msg: '已更新单位配置' };
  }

  // =========================================================================
  // Archetype-Driven Placement Pipeline (3D Ghost + Drag-to-Face + Line + Naval Formation)
  // =========================================================================

  private buildGhostParamsForBrush(kind: SandboxEntityKind): GhostBuildParams {
    const b = this.brush;
    const fleet: FleetSide | 'neutral' =
      kind === 'capture_point'
        ? b.captureOwner
        : kind === 'spawn_point'
        ? b.tool === 'spawn_red'
          ? 'teamA'
          : 'teamB'
        : b.fleet;
    const isRedSpawn = b.tool === 'spawn_red';
    return {
      kind,
      fleet,
      batteryModelId: b.batteryModelId,
      fortType: b.fortType,
      aaModelId: b.aaModelId,
      groundType: b.groundType,
      tankModelId: b.tankModelId,
      artModelId: b.artModelId,
      infantryWeapon: b.infantryWeapon,
      shipClassId: b.presetShipClassId,
      captureRadius: b.captureRadius,
      spawnWidth: isRedSpawn ? b.spawnDeployWidthA : b.spawnDeployWidthB,
      spawnDepth: isRedSpawn ? b.spawnDeployDepthA : b.spawnDeployDepthB,
    };
  }

  private getBrushCombatRangeAndArc(kind: SandboxEntityKind): { range: number; yawHalfArcDeg: number } | null {
    const desc = getEntityDescriptor(kind);
    if (desc.capabilities.combatVisual === 'NONE') return null;
    const b = this.brush;
    if (kind === 'battery') {
      return getLandUnitRangeAndArc('coastal_battery', { modelId: b.batteryModelId });
    }
    if (kind === 'bunker') {
      return getLandUnitRangeAndArc(b.fortType, { modelId: b.aaModelId });
    }
    if (kind === 'garrison') {
      return getLandUnitRangeAndArc(b.groundType, {
        modelId: b.groundType === 'tank' ? b.tankModelId : b.artModelId,
        weapon: b.infantryWeapon,
      });
    }
    if (kind === 'airfield') {
      return { range: 3600, yawHalfArcDeg: 180 };
    }
    if (kind === 'preset_ship') {
      return { range: getShipDisplayRange(b.presetShipClassId), yawHalfArcDeg: 180 };
    }
    return null;
  }

  private computeHoverSlots(kind: SandboxEntityKind, x: number, z: number, headingRad: number): PlacementSlot[] {
    const desc = getEntityDescriptor(kind);
    const b = this.brush;
    if (desc.capabilities.allowFormationDeploy) {
      return computeNavalFormationSlots(
        x,
        z,
        headingRad,
        b.navalFormation,
        b.presetShipClassId,
        this.terrain,
        this.map
      );
    }
    const isRedSpawn = b.tool === 'spawn_red';
    const check = validateEntityPlacement(kind, x, z, headingRad, this.terrain, this.map, {
      shipClassId: b.presetShipClassId,
      spawnFleet: kind === 'spawn_point' ? (isRedSpawn ? 'teamA' : 'teamB') : undefined,
      spawnWidth: isRedSpawn ? b.spawnDeployWidthA : b.spawnDeployWidthB,
      spawnDepth: isRedSpawn ? b.spawnDeployDepthA : b.spawnDeployDepthB,
    });
    return [{ x: Math.round(x), z: Math.round(z), heading: headingRad, valid: check.valid, reason: check.reason }];
  }

  public updatePlacementPreview(worldPos: THREE.Vector3 | null): { text: string | null; invalid: boolean } {
    const kind = this.getActivePlacementKind();
    if (!this.active || !kind || !worldPos) {
      this.visuals.hideGhost();
      if (this.getEditorMode() !== 'SELECT_EDIT') this.rangeArcOverlay.hide();
      return { text: null, invalid: false };
    }

    const desc = getEntityDescriptor(kind);
    const params = this.buildGhostParamsForBrush(kind);
    const headingRad = THREE.MathUtils.degToRad(this.brush.placementHeadingDeg);
    const slots = this.computeHoverSlots(kind, worldPos.x, worldPos.z, headingRad);

    this.visuals.showGhostSlots(params, slots, {
      showFacingArrow: desc.capabilities.hasFacing,
    });

    const firstInvalid = slots.find((s) => !s.valid);
    const arc = this.getBrushCombatRangeAndArc(kind);
    if (arc && slots.length > 0) {
      const lead = slots[0];
      const y = desc.capabilities.domain === 'WATER' ? 1.0 : Math.max(0.5, this.terrain.getTerrainHeight(lead.x, lead.z));
      this.rangeArcOverlay.show({
        x: lead.x,
        y,
        z: lead.z,
        heading: lead.heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: firstInvalid ? 0xef4444 : arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    } else {
      this.rangeArcOverlay.hide();
    }

    if (firstInvalid) {
      const text =
        slots.length > 1
          ? `编队受阻：${firstInvalid.reason ?? '部分位置不可部署'}`
          : firstInvalid.reason ?? '此处不可部署';
      return { text, invalid: true };
    }
    return { text: null, invalid: false };
  }

  public beginPlacementDrag(worldPos: THREE.Vector3): boolean {
    const kind = this.getActivePlacementKind();
    if (!this.active || !kind) return false;
    const heading = THREE.MathUtils.degToRad(this.brush.placementHeadingDeg);
    const slots = this.computeHoverSlots(kind, worldPos.x, worldPos.z, heading);
    this.placementDrag = {
      kind,
      anchorX: Math.round(worldPos.x),
      anchorZ: Math.round(worldPos.z),
      currentX: Math.round(worldPos.x),
      currentZ: Math.round(worldPos.z),
      heading,
      isLineMode: false,
      flipLineFacing: false,
      dragged: false,
      slots,
    };
    this.renderActivePlacementDrag();
    return true;
  }

  public updatePlacementDrag(worldPos: THREE.Vector3): { text: string | null; invalid: boolean } {
    const drag = this.placementDrag;
    if (!drag) return { text: null, invalid: false };
    drag.currentX = Math.round(worldPos.x);
    drag.currentZ = Math.round(worldPos.z);

    const desc = getEntityDescriptor(drag.kind);
    const dist = Math.hypot(drag.currentX - drag.anchorX, drag.currentZ - drag.anchorZ);

    if (desc.capabilities.allowLineDeploy && dist >= 44) {
      drag.dragged = true;
      drag.isLineMode = true;
      drag.slots = computeLineDeploySlots(
        drag.anchorX,
        drag.anchorZ,
        drag.currentX,
        drag.currentZ,
        this.brush.groundType,
        drag.flipLineFacing,
        this.terrain,
        this.map
      );
      if (drag.slots.length > 0) {
        drag.heading = drag.slots[0].heading;
      }
    } else if (desc.capabilities.hasFacing && dist >= 10) {
      drag.dragged = true;
      drag.isLineMode = false;
      drag.heading = Math.atan2(drag.currentX - drag.anchorX, drag.currentZ - drag.anchorZ);
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(drag.heading) % 360) + 360) % 360);
      drag.slots = this.computeHoverSlots(drag.kind, drag.anchorX, drag.anchorZ, drag.heading);
    } else {
      drag.isLineMode = false;
      drag.slots = this.computeHoverSlots(drag.kind, drag.anchorX, drag.anchorZ, drag.heading);
    }

    return this.renderActivePlacementDrag();
  }

  public flipLineDeployFacing(): { text: string | null; invalid: boolean } | null {
    const drag = this.placementDrag;
    if (!drag || !drag.isLineMode) return null;
    drag.flipLineFacing = !drag.flipLineFacing;
    drag.slots = computeLineDeploySlots(
      drag.anchorX,
      drag.anchorZ,
      drag.currentX,
      drag.currentZ,
      this.brush.groundType,
      drag.flipLineFacing,
      this.terrain,
      this.map
    );
    if (drag.slots.length > 0) drag.heading = drag.slots[0].heading;
    return this.renderActivePlacementDrag();
  }

  public adjustPlacementHeading(deltaDeg: number): void {
    const norm = (((this.brush.placementHeadingDeg + deltaDeg) % 360) + 360) % 360;
    this.brush.placementHeadingDeg = Math.round(norm);
    if (this.placementDrag && !this.placementDrag.isLineMode) {
      this.placementDrag.heading = THREE.MathUtils.degToRad(this.brush.placementHeadingDeg);
      this.placementDrag.slots = this.computeHoverSlots(
        this.placementDrag.kind,
        this.placementDrag.anchorX,
        this.placementDrag.anchorZ,
        this.placementDrag.heading
      );
      this.renderActivePlacementDrag();
    } else if (this.lastCursorWorldPos && this.getEditorMode() === 'PLACE_ENTITY') {
      this.updatePlacementPreview(this.lastCursorWorldPos);
    }
  }

  private renderActivePlacementDrag(): { text: string | null; invalid: boolean } {
    const drag = this.placementDrag;
    if (!drag) return { text: null, invalid: false };
    const desc = getEntityDescriptor(drag.kind);
    const params = this.buildGhostParamsForBrush(drag.kind);

    this.visuals.showGhostSlots(params, drag.slots, {
      showFacingArrow: desc.capabilities.hasFacing,
      lineStart: drag.isLineMode ? { x: drag.anchorX, z: drag.anchorZ } : null,
      lineEnd: drag.isLineMode ? { x: drag.currentX, z: drag.currentZ } : null,
    });

    const validCount = drag.slots.filter((s) => s.valid).length;
    const firstInvalid = drag.slots.find((s) => !s.valid);
    const arc = this.getBrushCombatRangeAndArc(drag.kind);
    if (arc && !drag.isLineMode && drag.slots.length > 0) {
      const lead = drag.slots[0];
      const y = desc.capabilities.domain === 'WATER' ? 1.0 : Math.max(0.5, this.terrain.getTerrainHeight(lead.x, lead.z));
      this.rangeArcOverlay.show({
        x: lead.x,
        y,
        z: lead.z,
        heading: lead.heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: firstInvalid ? 0xef4444 : arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    } else {
      this.rangeArcOverlay.hide();
    }

    if (drag.isLineMode) {
      if (validCount === 0) return { text: '当前线段无有效陆地部署点', invalid: true };
      return { text: `排布 ${validCount} 支陆军 · 按 R 翻转朝向`, invalid: false };
    }
    if (firstInvalid) {
      return {
        text: drag.slots.length > 1 ? `编队受阻：${firstInvalid.reason ?? '海域不安全'}` : firstInvalid.reason ?? '此处不可部署',
        invalid: true,
      };
    }
    if (desc.capabilities.allowFormationDeploy && drag.slots.length > 1) {
      const fSpec = NAVAL_FORMATIONS[this.brush.navalFormation];
      const deg = Math.round(((THREE.MathUtils.radToDeg(drag.heading) % 360) + 360) % 360);
      return { text: `${fSpec.label} (${drag.slots.length} 艘) · 航向 ${deg}°`, invalid: false };
    }
    if (drag.dragged && desc.capabilities.hasFacing) {
      const deg = Math.round(((THREE.MathUtils.radToDeg(drag.heading) % 360) + 360) % 360);
      return { text: `朝向 ${deg}°`, invalid: false };
    }
    return { text: null, invalid: false };
  }

  public cancelPlacementDrag(): void {
    this.placementDrag = null;
    this.visuals.hideGhost();
  }

  public commitPlacementDrag(shiftHeld: boolean): { ok: boolean; mutated: boolean; msg: string } {
    const drag = this.placementDrag;
    this.placementDrag = null;
    if (!drag) return { ok: false, mutated: false, msg: '' };

    const kind = drag.kind;
    const desc = getEntityDescriptor(kind);
    const b = this.brush;

    // Validate according to archetype rules
    let slotsToCommit: PlacementSlot[];
    if (drag.isLineMode) {
      slotsToCommit = drag.slots.filter((s) => s.valid);
      if (slotsToCommit.length === 0) {
        this.visuals.hideGhost();
        return { ok: false, mutated: false, msg: '当前拉线范围内无有效陆地位置' };
      }
    } else {
      const bad = drag.slots.find((s) => !s.valid);
      if (bad) {
        this.visuals.hideGhost();
        return { ok: false, mutated: false, msg: bad.reason ?? '此处不可部署' };
      }
      slotsToCommit = drag.slots;
    }

    const beforeSnap = JSON.stringify(this.map);
    const createdKeys: string[] = [];
    let summaryMsg = '';

    for (const slot of slotsToCommit) {
      const { x, z, heading } = slot;
      if (kind === 'spawn_point') {
        const isRed = b.tool === 'spawn_red';
        const fl: FleetSide = isRed ? 'teamA' : 'teamB';
        const w = Math.max(600, Math.round((isRed ? b.spawnDeployWidthA : b.spawnDeployWidthB) || DEFAULT_DEPLOY_SIZE.width));
        const d = Math.max(600, Math.round((isRed ? b.spawnDeployDepthA : b.spawnDeployDepthB) || DEFAULT_DEPLOY_SIZE.depth));
        if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
        this.map.fleetSpawns[fl] = { x, z, heading: isRed ? 0 : Math.PI, deployWidth: w, deployDepth: d };
        createdKeys.push(`spawn_point:${fl}`);
        summaryMsg = `已设置${isRed ? '红方' : '蓝方'}出生点 (${x}, ${z})`;
        continue;
      }

      if (kind === 'preset_ship') {
        if (!this.map.presetShips) this.map.presetShips = [];
        const idx = this.map.presetShips.length;
        const cvCap = getCarrierHangarCapacity(b.presetShipClassId);
        this.map.presetShips.push({
          id: this.generateUniqueId('ps'),
          fleet: b.fleet,
          classId: b.presetShipClassId,
          x,
          z,
          heading,
          ...(cvCap > 0 ? { aircraftLoadout: getDefaultCarrierLoadout(b.presetShipClassId) } : {}),
        });
        createdKeys.push(`preset_ship:${idx}`);
        continue;
      }

      const isl = this.findNearestHostIsland(x, z);
      if (!isl) continue;
      this.map.isAmphibious = true;

      if (kind === 'battery') {
        const cbSpec = COASTAL_BATTERY_CATALOG[b.batteryModelId] ?? COASTAL_BATTERY_CATALOG.de_m272_150;
        const label = `${b.fleet === 'teamA' ? '红方' : '蓝方'} ${cbSpec.nameCn}`;
        const idx = isl.coastalBatteries.length;
        isl.coastalBatteries.push({
          id: this.generateUniqueId('sb-cb'),
          label,
          modelId: cbSpec.id,
          x,
          z,
          heading,
          caliberMm: cbSpec.caliberMm,
          range: cbSpec.range,
          reloadTime: cbSpec.reloadTime,
          fleet: b.fleet,
        });
        createdKeys.push(`battery:${isl.id}:${idx}`);
        summaryMsg = `已放置 ${label}`;
      } else if (kind === 'airfield') {
        if (!isl.airfields) isl.airfields = [];
        const cap = Math.max(6, Math.min(150, Math.round(b.airfieldCapacity || DEFAULT_AIRFIELD_CAPACITY)));
        const clampedLoadout = clampLoadoutToCapacity(b.airfieldLoadout, cap);
        let fCnt = 0;
        let dCnt = 0;
        let tCnt = 0;
        for (const e of clampedLoadout) {
          const role = getAircraftModel(e.modelId).role;
          if (role === 'fighter') fCnt += e.count;
          else if (role === 'dive_bomber') dCnt += e.count;
          else tCnt += e.count;
        }
        const afIdx = isl.airfields.length;
        const afSpec: AirfieldSpec = {
          id: this.generateUniqueId('sb-af'),
          label: `${b.fleet === 'teamA' ? '红方' : '蓝方'}机场 #${afIdx + (isl.airfield ? 2 : 1)}`,
          x,
          z,
          heading,
          length: 310,
          hangarCapacity: cap,
          aircraftLoadout: clampedLoadout,
          aircraftReserve: dCnt,
          torpBomberReserve: tCnt,
          fighterReserve: fCnt,
          fleet: b.fleet,
        };
        isl.airfields.push(afSpec);
        createdKeys.push(`airfield:${isl.id}:${afIdx}`);
        summaryMsg = `已放置 ${afSpec.label}`;
      } else if (kind === 'capture_point') {
        const totalCPs = this.map.islands.reduce((sum, i) => sum + (i.capturePoints?.length ?? 0), 0);
        const code = String.fromCharCode(65 + (totalCPs % 26));
        const cpIdx = isl.capturePoints.length;
        isl.capturePoints.push({
          id: this.generateUniqueId('sb-cp'),
          code,
          name: `战略据点 ${code}`,
          x,
          z,
          radius: b.captureRadius,
          initialOwner: b.captureOwner,
        });
        createdKeys.push(`capture_point:${isl.id}:${cpIdx}`);
        summaryMsg = `已放置夺旗据点 [${code}]`;
      } else if (kind === 'bunker') {
        if (!isl.fortifications) isl.fortifications = [];
        const typeNames: Record<FortificationType, string> = {
          pillbox: '混凝土机枪碉堡',
          at_bunker: '75mm 反坦克碉堡',
          aa_fort: '防空高炮阵地',
          trench: '野战防御战壕',
        };
        const baseName =
          b.fortType === 'aa_fort'
            ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${AA_GUN_CATALOG[b.aaModelId].nameCn}阵地`
            : `${b.fleet === 'teamA' ? '红方' : '蓝方'}${typeNames[b.fortType]}`;
        const idx = isl.fortifications.length;
        isl.fortifications.push({
          id: this.generateUniqueId('sb-ft'),
          label: baseName,
          type: b.fortType,
          modelId: b.fortType === 'aa_fort' ? b.aaModelId : undefined,
          x,
          z,
          heading,
          length: 72,
          fleet: b.fleet,
        });
        createdKeys.push(`bunker:${isl.id}:${idx}`);
        summaryMsg = `已放置 ${baseName}`;
      } else if (kind === 'garrison') {
        const wMap: Record<InfantryWeaponType, string> = {
          mg: '重机枪班',
          flamethrower: '喷火工兵班',
          mortar: '迫击炮班',
          grenade: '手榴弹突击班',
        };
        const label =
          b.groundType === 'tank'
            ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${TANK_CATALOG[b.tankModelId].nameCn}`
            : b.groundType === 'artillery'
            ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${ARTILLERY_CATALOG[b.artModelId].nameCn}`
            : `${b.fleet === 'teamA' ? '红方' : '蓝方'}${wMap[b.infantryWeapon]}`;
        const idx = isl.initialGarrison.length;
        isl.initialGarrison.push({
          type: b.groundType,
          weapon: b.groundType === 'infantry' ? b.infantryWeapon : undefined,
          modelId:
            b.groundType === 'tank'
              ? b.tankModelId
              : b.groundType === 'artillery'
              ? b.artModelId
              : undefined,
          x,
          z,
          heading,
          label,
          fleet: b.fleet,
        });
        createdKeys.push(`garrison:${isl.id}:${idx}`);
        summaryMsg = `已部署 ${label}`;
      }
    }

    if (createdKeys.length === 0) {
      this.visuals.hideGhost();
      return { ok: false, mutated: false, msg: '未找到合法部署位置' };
    }

    if (kind === 'preset_ship') {
      const meta = SHIP_CATALOG.find((s) => s.classId === b.presetShipClassId);
      const name = meta?.nameCn ?? b.presetShipClassId;
      summaryMsg =
        createdKeys.length > 1
          ? `已部署${NAVAL_FORMATIONS[b.navalFormation].label}：${createdKeys.length} 艘 ${name}`
          : `已部署${b.fleet === 'teamA' ? '红方' : '蓝方'} ${name}`;
    } else if (drag.isLineMode && createdKeys.length > 1) {
      summaryMsg = `已沿战线展开 ${createdKeys.length} 支陆军部队`;
    }

    this.pushUndoSnapshot(beforeSnap);
    this.markEntitiesDirty();
    this.saveMap();
    this.rebuildSpawnMarkers();

    if (!shiftHeld) {
      this.brush.tool = 'select';
      this.visuals.hideGhost();
      this.selectEntitiesByKeys(createdKeys);
    } else {
      // Stay in PLACE_ENTITY for rapid Shift-placement
      this.clearSelectedUnit();
      if (this.lastCursorWorldPos) {
        this.updatePlacementPreview(this.lastCursorWorldPos);
      } else if (desc.capabilities.combatVisual === 'NONE') {
        this.rangeArcOverlay.hide();
      }
    }

    return { ok: true, mutated: true, msg: summaryMsg };
  }

  // =========================================================================
  // Direct On-Map Drag-to-Move & 3D Heading Handle Rotation (in SELECT_EDIT)
  // =========================================================================

  public beginEntityMoveDrag(anchorWorldPos: THREE.Vector3): boolean {
    if (this.getEditorMode() !== 'SELECT_EDIT') return false;
    const selected = this.getSelectedEntities();
    if (selected.length === 0) return false;

    const items: MoveDragSnapshotItem[] = selected.map((ent) => ({
      key: ent.key,
      kind: ent.kind,
      id: ent.id,
      islandId: ent.islandId,
      index: ent.index,
      isLegacyAirfield: ent.isLegacyAirfield,
      spawnFleet: ent.spawnFleet,
      startX: ent.x,
      startZ: ent.z,
      curX: ent.x,
      curZ: ent.z,
      heading: ent.heading,
      shipClassId: ent.kind === 'preset_ship' ? (ent.modelId as ShipClassId) : undefined,
    }));

    this.moveDrag = {
      beforeSnap: JSON.stringify(this.map),
      anchorX: anchorWorldPos.x,
      anchorZ: anchorWorldPos.z,
      items,
      moved: false,
      lastValid: true,
      lastReason: null,
    };
    return true;
  }

  public updateEntityMoveDrag(
    curWorldPos: THREE.Vector3,
    onMoveMesh: (item: MoveDragSnapshotItem, prevX: number, prevZ: number, nextX: number, nextZ: number) => void
  ): { valid: boolean; reason: string | null } {
    const drag = this.moveDrag;
    if (!drag) return { valid: true, reason: null };

    const dx = Math.round(curWorldPos.x - drag.anchorX);
    const dz = Math.round(curWorldPos.z - drag.anchorZ);
    if (!drag.moved && Math.hypot(dx, dz) >= 3) {
      drag.moved = true;
    }
    if (!drag.moved) return { valid: true, reason: null };

    // Validate all dragged items at candidate offset
    let allValid = true;
    let firstReason: string | null = null;
    for (const it of drag.items) {
      const tx = Math.round(it.startX + dx);
      const tz = Math.round(it.startZ + dz);
      const sp = it.spawnFleet ? this.map.fleetSpawns?.[it.spawnFleet] : undefined;
      const check = validateEntityPlacement(it.kind, tx, tz, it.heading, this.terrain, this.map, {
        shipClassId: it.shipClassId,
        spawnFleet: it.spawnFleet,
        spawnWidth: sp?.deployWidth ?? DEFAULT_DEPLOY_SIZE.width,
        spawnDepth: sp?.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth,
        ignoreKeys: this.selectedKeys,
      });
      if (!check.valid) {
        allValid = false;
        firstReason = check.reason ?? '此处不可放置';
        break;
      }
    }

    drag.lastValid = allValid;
    drag.lastReason = firstReason;

    // Move live positions so user gets immediate tactile feedback; show red bracket if invalid
    for (const it of drag.items) {
      const prevX = it.curX;
      const prevZ = it.curZ;
      const nextX = Math.round(it.startX + dx);
      const nextZ = Math.round(it.startZ + dz);
      if (nextX === prevX && nextZ === prevZ) continue;
      it.curX = nextX;
      it.curZ = nextZ;
      this.applyEntityPositionToMapData(it, nextX, nextZ);
      onMoveMesh(it, prevX, prevZ, nextX, nextZ);
    }

    this.markEntitiesDirty();
    this.syncSelectionVisuals(!allValid, true);
    if (drag.items.some((i) => i.kind === 'spawn_point')) {
      this.rebuildSpawnMarkers();
    }
    return { valid: allValid, reason: firstReason };
  }

  private applyEntityPositionToMapData(it: MoveDragSnapshotItem, x: number, z: number): void {
    if (it.kind === 'spawn_point' && it.spawnFleet && this.map.fleetSpawns?.[it.spawnFleet]) {
      this.map.fleetSpawns[it.spawnFleet]!.x = x;
      this.map.fleetSpawns[it.spawnFleet]!.z = z;
      return;
    }
    if (it.kind === 'preset_ship' && this.map.presetShips?.[it.index]) {
      this.map.presetShips[it.index].x = x;
      this.map.presetShips[it.index].z = z;
      const mesh = this.presetShipMeshes[it.index];
      if (mesh) mesh.position.set(x, 0, z);
      return;
    }
    if (!it.islandId) return;
    const isl = this.map.islands.find((i) => i.id === it.islandId);
    if (!isl) return;
    if (it.kind === 'battery' && isl.coastalBatteries[it.index]) {
      isl.coastalBatteries[it.index].x = x;
      isl.coastalBatteries[it.index].z = z;
    } else if (it.kind === 'bunker' && isl.fortifications?.[it.index]) {
      isl.fortifications[it.index].x = x;
      isl.fortifications[it.index].z = z;
    } else if (it.kind === 'garrison' && isl.initialGarrison?.[it.index]) {
      isl.initialGarrison[it.index].x = x;
      isl.initialGarrison[it.index].z = z;
    } else if (it.kind === 'airfield') {
      const af = it.isLegacyAirfield ? isl.airfield : isl.airfields?.[it.index];
      if (af) {
        af.x = x;
        af.z = z;
      }
    } else if (it.kind === 'capture_point' && isl.capturePoints?.[it.index]) {
      isl.capturePoints[it.index].x = x;
      isl.capturePoints[it.index].z = z;
    }
  }

  public finishEntityMoveDrag(): { moved: boolean; reverted: boolean; needsRefresh: boolean; msg: string } {
    const drag = this.moveDrag;
    this.moveDrag = null;
    if (!drag || !drag.moved) {
      return { moved: false, reverted: false, needsRefresh: false, msg: '' };
    }

    if (!drag.lastValid) {
      // Revert to pre-drag state cleanly!
      this.map = JSON.parse(drag.beforeSnap) as MapConfig;
      this.map.id = 'sandbox';
      this.markEntitiesDirty();
      this.rebuildSpawnMarkers();
      this.syncSelectionVisuals(false, true);
      return {
        moved: false,
        reverted: true,
        needsRefresh: true,
        msg: drag.lastReason ? `无法移动：${drag.lastReason}` : '目标位置不合法，已还原',
      };
    }

    this.pushUndoSnapshot(drag.beforeSnap);
    const migrated = this.migrateMovedLandEntitiesToHostIslands(drag.items);
    this.markEntitiesDirty();
    if (migrated.remappedKeys) {
      this.selectEntitiesByKeys(migrated.remappedKeys);
    }
    this.saveMap();
    const needsRefresh = migrated.changed || drag.items.some((i) => i.kind === 'capture_point' || i.kind === 'airfield');
    if (drag.items.some((i) => i.kind === 'spawn_point')) {
      this.rebuildSpawnMarkers();
    }
    this.syncSelectionVisuals(false, true);
    return {
      moved: true,
      reverted: false,
      needsRefresh,
      msg: drag.items.length === 1 ? '已调整单位位置' : `已整体移动 ${drag.items.length} 个单位`,
    };
  }

  private migrateMovedLandEntitiesToHostIslands(items: MoveDragSnapshotItem[]): {
    changed: boolean;
    remappedKeys: string[] | null;
  } {
    let changed = false;
    const remappedKeys: string[] = [];
    // Process descending index so splicing from source island arrays is safe
    const ordered = [...items].sort((a, b) => b.index - a.index);
    for (const it of ordered) {
      if (it.kind === 'preset_ship' || it.kind === 'spawn_point' || !it.islandId) {
        remappedKeys.push(it.key);
        continue;
      }
      const srcIsl = this.map.islands.find((i) => i.id === it.islandId);
      const dstIsl = this.findNearestHostIsland(it.curX, it.curZ);
      if (!srcIsl || !dstIsl || srcIsl.id === dstIsl.id) {
        remappedKeys.push(it.key);
        continue;
      }
      if (it.kind === 'battery' && srcIsl.coastalBatteries[it.index]) {
        const [item] = srcIsl.coastalBatteries.splice(it.index, 1);
        const idx = dstIsl.coastalBatteries.length;
        dstIsl.coastalBatteries.push(item);
        remappedKeys.push(`battery:${dstIsl.id}:${idx}`);
        changed = true;
      } else if (it.kind === 'bunker' && srcIsl.fortifications?.[it.index]) {
        const [item] = srcIsl.fortifications.splice(it.index, 1);
        if (!dstIsl.fortifications) dstIsl.fortifications = [];
        const idx = dstIsl.fortifications.length;
        dstIsl.fortifications.push(item);
        remappedKeys.push(`bunker:${dstIsl.id}:${idx}`);
        changed = true;
      } else if (it.kind === 'garrison' && srcIsl.initialGarrison?.[it.index]) {
        const [item] = srcIsl.initialGarrison.splice(it.index, 1);
        const idx = dstIsl.initialGarrison.length;
        dstIsl.initialGarrison.push(item);
        remappedKeys.push(`garrison:${dstIsl.id}:${idx}`);
        changed = true;
      } else if (it.kind === 'capture_point' && srcIsl.capturePoints?.[it.index]) {
        const [item] = srcIsl.capturePoints.splice(it.index, 1);
        const idx = dstIsl.capturePoints.length;
        dstIsl.capturePoints.push(item);
        remappedKeys.push(`capture_point:${dstIsl.id}:${idx}`);
        changed = true;
      } else if (it.kind === 'airfield') {
        const af = it.isLegacyAirfield ? srcIsl.airfield : srcIsl.airfields?.[it.index];
        if (af) {
          if (it.isLegacyAirfield) srcIsl.airfield = undefined;
          else srcIsl.airfields?.splice(it.index, 1);
          if (!dstIsl.airfields) dstIsl.airfields = [];
          const idx = dstIsl.airfields.length;
          dstIsl.airfields.push(af);
          remappedKeys.push(`airfield:${dstIsl.id}:${idx}`);
          changed = true;
        } else {
          remappedKeys.push(it.key);
        }
      } else {
        remappedKeys.push(it.key);
      }
    }
    return { changed, remappedKeys: changed ? remappedKeys : null };
  }

  public beginHeadingHandleDrag(): boolean {
    if (this.getEditorMode() !== 'SELECT_EDIT') return false;
    const single = this.getSingleSelectedEntity();
    if (!single || !single.capabilities.hasFacing) return false;
    this.rotateDrag = {
      beforeSnap: JSON.stringify(this.map),
      entityKey: single.key,
      moved: false,
    };
    this.visuals.setHeadingHandleState(true, true);
    return true;
  }

  public updateHeadingHandleDrag(
    worldPos: THREE.Vector3,
    snap15Deg: boolean,
    onRotateMesh: (ent: SandboxEntityRef, rad: number) => void
  ): number | null {
    const drag = this.rotateDrag;
    if (!drag) return null;
    const ent = this.getEntityByKey(drag.entityKey);
    if (!ent) return null;

    let deg = ((THREE.MathUtils.radToDeg(Math.atan2(worldPos.x - ent.x, worldPos.z - ent.z)) % 360) + 360) % 360;
    if (snap15Deg) {
      deg = Math.round(deg / 15) * 15;
    }
    const rad = THREE.MathUtils.degToRad(deg);
    this.brush.placementHeadingDeg = Math.round(deg);
    this.applyHeadingToEntityData(ent, rad);
    drag.moved = true;
    this.markEntitiesDirty();
    const updated = this.getEntityByKey(drag.entityKey) ?? ent;
    onRotateMesh(updated, rad);
    this.syncSelectionVisuals(false, true);
    return Math.round(deg);
  }

  public finishHeadingHandleDrag(): boolean {
    const drag = this.rotateDrag;
    this.rotateDrag = null;
    this.visuals.setHeadingHandleState(false, false);
    if (!drag || !drag.moved) return false;
    this.pushUndoSnapshot(drag.beforeSnap);
    this.saveMap();
    return true;
  }

  private applyHeadingToEntityData(ent: SandboxEntityRef, rad: number): void {
    if (ent.kind === 'preset_ship') {
      const ps = (this.map.presetShips ?? [])[ent.index];
      if (ps) ps.heading = rad;
      const mesh = this.presetShipMeshes[ent.index];
      if (mesh) mesh.rotation.y = rad;
    } else if (ent.islandId) {
      const isl = this.map.islands.find((i) => i.id === ent.islandId);
      if (!isl) return;
      if (ent.kind === 'battery' && isl.coastalBatteries[ent.index]) {
        isl.coastalBatteries[ent.index].heading = rad;
      } else if (ent.kind === 'bunker' && isl.fortifications?.[ent.index]) {
        isl.fortifications[ent.index].heading = rad;
      } else if (ent.kind === 'garrison' && isl.initialGarrison?.[ent.index]) {
        isl.initialGarrison[ent.index].heading = rad;
      } else if (ent.kind === 'airfield') {
        if (ent.isLegacyAirfield && isl.airfield) isl.airfield.heading = rad;
        else if (isl.airfields?.[ent.index]) isl.airfields[ent.index].heading = rad;
      }
    }
  }

  // =========================================================================
  // Templates, Map Loading & Active Lifecycle (preserved)
  // =========================================================================

  public loadTemplate(template: 'blank' | 'default' | 'iwo_jima'): void {
    this.pushUndoSnapshot();
    if (template === 'blank') {
      this.map = {
        id: 'sandbox',
        name: '自定义沙盒地图',
        subtitle: '自由构建海陆战场',
        isAmphibious: true,
        amphibiousAttacker: 'teamA',
        fleetSpawns: {
          teamA: { x: -1800, z: 0, heading: 0 },
          teamB: { x: 1800, z: 0, heading: Math.PI },
        },
        islands: [],
      };
    } else if (template === 'iwo_jima') {
      const base = JSON.parse(JSON.stringify(getMapConfig('iwo_jima'))) as MapConfig;
      base.id = 'sandbox';
      base.name = '沙盒改版·硫磺岛';
      base.fleetSpawns = {
        teamA: { x: -1850, z: 0, heading: 0 },
        teamB: { x: 3300, z: 0, heading: Math.PI },
      };
      this.map = base;
    } else {
      this.map = createDefaultSandboxMap();
    }
    this.syncNextItemIdFromMap(true);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    this.saveMap();
    this.rebuildSpawnMarkers();
  }

  public loadBaseMap(mapId: MapConfig['id']): void {
    if (mapId === 'sandbox') {
      this.map = this.loadSavedMap();
    } else {
      const base = JSON.parse(JSON.stringify(getMapConfig(mapId))) as MapConfig;
      base.id = 'sandbox';
      base.name = `沙盒·${base.name}`;
      if (!base.fleetSpawns) {
        base.fleetSpawns = {
          teamA: { x: -1600, z: 0, heading: Math.PI * 0.5 },
          teamB: { x: 1600, z: 0, heading: -Math.PI * 0.5 },
        };
      }
      this.map = base;
    }
    this.syncNextItemIdFromMap(true);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    this.saveMap();
    this.rebuildSpawnMarkers();
  }

  public setMap(customMap: MapConfig, persist = true): void {
    const cloned = JSON.parse(JSON.stringify(customMap)) as MapConfig;
    cloned.id = 'sandbox';
    for (const isl of cloned.islands ?? []) normalizeIslandTerrainGen(isl);
    this.map = cloned;
    this.syncNextItemIdFromMap(true);
    this.markEntitiesDirty();
    this.clearSelectedUnit();
    if (persist) {
      this.saveMap();
    }
    this.rebuildSpawnMarkers();
  }

  public setActive(on: boolean): void {
    this.active = on;
    this.overlayGroup.visible = on;
    this.cursorRing.visible = on && this.shouldShowCursorRing();
    this.contourPreviewGroup.visible = on && this.isContourModeActive();
    this.eraserRingGroup.visible = on && this.isEraserModeActive();
    this.terrain.setCoastlineOverlayVisible(on && this.brush.tool === 'island');
    if (on) {
      this.brush.tool = 'select';
      this.markEntitiesDirty();
      if (!this.selectedIslandId && this.map.islands.length > 0) {
        this.selectIsland(this.map.islands[this.map.islands.length - 1]);
      }
      this.rebuildSpawnMarkers();
      this.syncSelectionVisuals();
    } else {
      this.clearContourPreview();
      this.clearFreehandPreview();
      this.cancelPlacementDrag();
      this.moveDrag = null;
      this.rotateDrag = null;
      this.eraserRingGroup.visible = false;
      this.rangeArcOverlay.hide();
      this.visuals.hideAll();
      this.selectedKeys.clear();
      this.hoveredEntityKey = null;
    }
  }

  private shouldShowCursorRing(): boolean {
    const mode = this.getEditorMode();
    return mode === 'TERRAIN_EDIT' || mode === 'DELETE_BRUSH' || (mode === 'TRENCH_BRUSH' && !this.isTrenchBrushEraserActive());
  }

  public syncCoastlineOverlay(): void {
    this.terrain.setCoastlineOverlayVisible(this.active && this.brush.tool === 'island');
    const mode = this.getEditorMode();
    if (mode !== 'SELECT_EDIT') {
      this.selectedKeys.clear();
      this.hoveredEntityKey = null;
      this.visuals.updateSelectionVisuals([]);
      this.visuals.updateHoverVisual(null, this.selectedKeys);
      this.visuals.hideHeadingHandle();
    }
    if (mode !== 'PLACE_ENTITY') {
      this.cancelPlacementDrag();
      this.visuals.hideGhost();
    }
    if (mode !== 'SELECT_EDIT' && mode !== 'PLACE_ENTITY') {
      this.rangeArcOverlay.hide();
    }
    this.cursorRing.visible = this.active && this.shouldShowCursorRing();
  }

  // =========================================================================
  // Island Sculpting (TERRAIN_EDIT — preserved intact)
  // =========================================================================

  public getSelectedIsland(): IslandSpec | null {
    if (!this.selectedIslandId) return this.map.islands[0] ?? null;
    return this.map.islands.find((i) => i.id === this.selectedIslandId) ?? this.map.islands[0] ?? null;
  }

  public selectIsland(isl: IslandSpec): void {
    this.selectedIslandId = isl.id;
    this.brush.biome = isl.biome;
    const pk0 = isl.peaks[0];
    if (pk0) {
      this.brush.islandRadius = Math.round(Math.max(300, Math.min(1500, pk0.radiusX / 0.85)));
      this.brush.islandHeight = Math.round(Math.max(15, Math.min(260, pk0.height)));
    }
    if (isl.terrainGen) {
      this.brush.islandShape = isl.terrainGen.shape;
      this.brush.islandSeed = isl.terrainGen.seed;
      this.brush.islandBeachHeadingDeg = isl.terrainGen.beachHeadingDeg;
      this.brush.islandBeachCount = isl.terrainGen.beachCount;
      this.brush.islandBeachWidthDeg = isl.terrainGen.beachWidthDeg;
      this.brush.islandCliffRatio = isl.terrainGen.cliffRatio;
      this.brush.islandReefCoverage = isl.terrainGen.reefCoverage;
    }
  }

  public applyBiomeDefaultsToBrush(biome: IslandSpec['biome']): void {
    const def = BIOME_DEFAULT_TERRAIN_GEN[biome];
    this.brush.biome = biome;
    this.brush.islandShape = def.shape;
    this.brush.islandBeachCount = def.beachCount;
    this.brush.islandBeachWidthDeg = def.beachWidthDeg;
    this.brush.islandCliffRatio = def.cliffRatio;
    this.brush.islandReefCoverage = def.reefCoverage;
    this.brush.islandHeight = SHAPE_DEFAULT_HEIGHT[def.shape] ?? 95;
  }

  public applyIslandBrushToSelectedIsland(): IslandSpec | null {
    if (this.brush.tool !== 'island' || this.map.islands.length === 0) return null;
    const target =
      this.map.islands.find((i) => i.id === this.selectedIslandId) ??
      this.map.islands[this.map.islands.length - 1];
    if (!target) return null;
    this.selectedIslandId = target.id;
    const nowMs = performance.now();
    if (nowMs - this.lastIslandBrushUndoMs > 700) {
      this.pushUndoSnapshot();
    }
    this.lastIslandBrushUndoMs = nowMs;
    const b = this.brush;
    target.biome = b.biome;
    target.avoidRadius = Math.round(b.islandRadius * 1.15);
    if (!target.peaks || target.peaks.length === 0) {
      target.peaks = [
        {
          dx: 0,
          dz: 0,
          radiusX: Math.round(b.islandRadius * 0.85),
          radiusZ: Math.round(b.islandRadius * 0.76),
          height: b.islandHeight,
        },
      ];
    } else {
      target.peaks[0].radiusX = Math.round(b.islandRadius * 0.85);
      target.peaks[0].radiusZ = Math.round(b.islandRadius * 0.76);
      target.peaks[0].height = b.islandHeight;
    }
    target.terrainGen = {
      shape: b.islandShape,
      seed: Math.round(b.islandSeed) || 1945,
      beachHeadingDeg: Math.round(b.islandBeachHeadingDeg),
      beachCount: b.islandBeachCount,
      beachWidthDeg: Math.max(15, Math.min(60, Math.round(b.islandBeachWidthDeg))),
      cliffRatio: Math.max(0, Math.min(100, Math.round(b.islandCliffRatio))),
      reefCoverage: Math.max(0, Math.min(100, Math.round(b.islandReefCoverage))),
    };
    this.saveMap();
    return target;
  }

  public applyIslandBrushToSelected(): boolean {
    return this.applyIslandBrushToSelectedIsland() !== null;
  }

  // =========================================================================
  // Continuous Trench & Contour & Eraser Logic (preserved 100% intact)
  // =========================================================================

  public isContourModeActive(): boolean {
    return this.active && this.brush.tool === 'fortification' && this.brush.fortPlaceMode === 'contour';
  }

  public isFreehandTrenchMode(): boolean {
    return (
      this.active &&
      this.brush.tool === 'fortification' &&
      this.brush.fortType === 'trench' &&
      this.brush.fortPlaceMode === 'freehand'
    );
  }

  public isEraserModeActive(): boolean {
    return this.active && this.brush.tool === 'erase';
  }

  public isTrenchBrushEraserActive(): boolean {
    return (
      this.active &&
      this.brush.tool === 'erase' &&
      this.brush.eraseTarget === 'trench' &&
      this.brush.trenchEraseMode === 'brush'
    );
  }

  public isBoxEraseActive(): boolean {
    return this.isEraserModeActive() && !this.isTrenchBrushEraserActive();
  }

  public syncEraseTargetFromPreviousTool(prevTool: SandboxTool): void {
    if (prevTool === 'battery') this.brush.eraseTarget = 'battery';
    else if (prevTool === 'airfield') this.brush.eraseTarget = 'airfield';
    else if (prevTool === 'capture_point') this.brush.eraseTarget = 'capture_point';
    else if (prevTool === 'garrison') this.brush.eraseTarget = 'garrison';
    else if (prevTool === 'preset_ship') this.brush.eraseTarget = 'preset_ship';
    else if (prevTool === 'island') this.brush.eraseTarget = 'island';
    else if (prevTool === 'fortification') {
      this.brush.eraseTarget = this.brush.fortType === 'trench' ? 'trench' : 'bunker';
    } else if (prevTool !== 'erase') {
      this.brush.eraseTarget = 'all_units';
    }
  }

  public hasActiveFreehandDraft(): boolean {
    return this.freehandDraftWaypoints.length > 0;
  }

  public invalidateContourPreview(): void {
    this.lastContourKey = '';
    if (!this.isContourModeActive()) {
      this.clearContourPreview();
    } else if (this.lastContourHit) {
      this.refreshContourPreview(this.lastContourHit.x, this.lastContourHit.z, true);
    }
    if (!this.isFreehandTrenchMode()) {
      this.clearFreehandPreview();
    }
    if (!this.isTrenchBrushEraserActive()) {
      this.eraserRingGroup.visible = false;
    } else if (this.lastCursorWorldPos) {
      this.updateEraserRing(this.lastCursorWorldPos.x, this.lastCursorWorldPos.z);
    }
  }

  public adjustContourArc(deltaDeg: number): number {
    this.brush.contourArcDegrees = Math.max(30, Math.min(360, Math.round(this.brush.contourArcDegrees + deltaDeg)));
    this.invalidateContourPreview();
    return this.brush.contourArcDegrees;
  }

  public adjustContourSpacing(delta: number): number {
    this.brush.contourSpacingScale = Math.max(0.6, Math.min(2.0, Math.round((this.brush.contourSpacingScale + delta) * 20) / 20));
    this.invalidateContourPreview();
    return this.brush.contourSpacingScale;
  }

  public adjustEraserRadius(delta: number): number {
    this.brush.eraserRadius = Math.max(5, Math.min(40, Math.round(this.brush.eraserRadius + delta)));
    if (this.lastCursorWorldPos && this.isTrenchBrushEraserActive()) {
      this.updateEraserRing(this.lastCursorWorldPos.x, this.lastCursorWorldPos.z);
    }
    return this.brush.eraserRadius;
  }

  private clearContourPreview(): void {
    while (this.contourPreviewGroup.children.length > 0) {
      const child = this.contourPreviewGroup.children.pop()!;
      this.contourPreviewGroup.remove(child);
    }
    this.contourPreviewGroup.visible = false;
    this.lastContourResult = null;
    this.lastContourTrenchLines = null;
  }

  public clearFreehandPreview(): void {
    while (this.freehandPreviewGroup.children.length > 0) {
      const child = this.freehandPreviewGroup.children.pop()!;
      this.freehandPreviewGroup.remove(child);
    }
    this.freehandPreviewGroup.visible = false;
    this.freehandRawPoints = [];
    this.freehandDraftWaypoints = [];
    this.isFreehandDragging = false;
  }

  private getAllExistingTrenchLines(): TrenchLineSpec[] {
    return this.map.islands.flatMap((isl) => isl.trenchLines ?? []);
  }

  private renderFreehandPreview(points: TrenchPoint[]): { lengthMeters: number; cost: number } {
    while (this.freehandPreviewGroup.children.length > 0) {
      const child = this.freehandPreviewGroup.children.pop()!;
      this.freehandPreviewGroup.remove(child);
    }
    if (points.length < 2) {
      this.freehandPreviewGroup.visible = false;
      return { lengthMeters: 0, cost: 0 };
    }
    const smoothed = smoothPathChaikin(filterPointsByMinDist(points, 2.5), false, 2);
    const snapped = snapPathEndpointsToExisting(
      smoothed,
      false,
      this.brush.fleet,
      this.getAllExistingTrenchLines(),
      26
    );
    const len = Math.round(computePolylineLength(snapped.points, false));
    if (len < 2) {
      this.freehandPreviewGroup.visible = false;
      return { lengthMeters: 0, cost: 0 };
    }
    const mesh = buildTrenchLinePreviewMesh(snapped.points, false, this.brush.fleet, (x, z) =>
      this.terrain.getTerrainHeight(x, z)
    );
    this.freehandPreviewGroup.add(mesh);
    this.freehandPreviewGroup.visible = true;
    return { lengthMeters: len, cost: getTrenchLineCost(len) };
  }

  public beginFreehandDrag(worldPos: THREE.Vector3): boolean {
    if (!this.isFreehandTrenchMode()) return false;
    if (this.terrain.getTerrainHeight(worldPos.x, worldPos.z) < 0.8) return false;
    this.isFreehandDragging = true;
    this.freehandRawPoints = [{ x: worldPos.x, z: worldPos.z }];
    return true;
  }

  public extendFreehandDrag(worldPos: THREE.Vector3): { updated: boolean; lengthMeters: number; cost: number } {
    if (!this.isFreehandDragging || this.freehandRawPoints.length === 0) {
      return { updated: false, lengthMeters: 0, cost: 0 };
    }
    if (this.terrain.getTerrainHeight(worldPos.x, worldPos.z) < 0.8) {
      return { updated: false, lengthMeters: 0, cost: 0 };
    }
    const last = this.freehandRawPoints[this.freehandRawPoints.length - 1];
    if (Math.hypot(worldPos.x - last.x, worldPos.z - last.z) < 1.5) {
      return { updated: false, lengthMeters: 0, cost: 0 };
    }
    this.freehandRawPoints.push({ x: worldPos.x, z: worldPos.z });
    const stats = this.renderFreehandPreview(this.freehandRawPoints);
    return { updated: true, ...stats };
  }

  public finishFreehandDrag(): { committed: boolean; msg: string } {
    if (!this.isFreehandDragging) return { committed: false, msg: '' };
    this.isFreehandDragging = false;
    const raw = this.freehandRawPoints.slice();
    this.freehandRawPoints = [];
    if (raw.length < 2) {
      return { committed: false, msg: '' };
    }
    const smoothed = smoothPathChaikin(filterPointsByMinDist(raw, 3.0), false, 2);
    const totalLen = Math.round(computePolylineLength(smoothed, false));
    if (totalLen < 4) {
      this.clearFreehandPreview();
      return { committed: false, msg: '' };
    }
    const msg = this.commitTrenchLinePath(smoothed, false);
    this.clearFreehandPreview();
    return { committed: true, msg };
  }

  public addFreehandControlPoint(worldPos: THREE.Vector3): string {
    if (this.terrain.getTerrainHeight(worldPos.x, worldPos.z) < 0.8) {
      return '战壕需绘制在陆地上';
    }
    this.freehandDraftWaypoints.push({ x: worldPos.x, z: worldPos.z });
    const stats = this.renderFreehandPreview(this.freehandDraftWaypoints);
    if (this.freehandDraftWaypoints.length === 1) {
      return '已添加战壕起点，继续点击或右键完成';
    }
    return `战壕绘制中：${stats.lengthMeters}m（右键完成 · Esc 取消）`;
  }

  public finishFreehandDraft(): { committed: boolean; msg: string } {
    if (this.freehandDraftWaypoints.length < 2) {
      this.clearFreehandPreview();
      return { committed: false, msg: '已取消战壕绘制' };
    }
    const smoothed = smoothPathChaikin(filterPointsByMinDist(this.freehandDraftWaypoints, 2.5), false, 2);
    const totalLen = Math.round(computePolylineLength(smoothed, false));
    if (totalLen < 4) {
      this.clearFreehandPreview();
      return { committed: false, msg: '战壕长度不足 4m，已取消' };
    }
    const msg = this.commitTrenchLinePath(smoothed, false);
    this.clearFreehandPreview();
    return { committed: true, msg };
  }

  private commitTrenchLinePath(points: TrenchPoint[], isClosed: boolean): string {
    this.pushUndoSnapshot();
    const mid = points[Math.floor(points.length / 2)];
    const isl = this.findOrCreateHostIsland(mid.x, mid.z);
    if (!isl.trenchLines) isl.trenchLines = [];
    this.map.isAmphibious = true;

    const totalLength = Math.round(computePolylineLength(points, isClosed));
    const label = `${this.brush.fleet === 'teamA' ? '红方' : '蓝方'}野战防御战壕`;
    const cleanPts = filterPointsByMinDist(points, 2.4).map((p) => ({
      x: Math.round(p.x * 10) / 10,
      z: Math.round(p.z * 10) / 10,
    }));

    const spec: TrenchLineSpec = {
      id: this.generateUniqueId('sb-tl'),
      label,
      points: cleanPts,
      totalLength,
      fleet: this.brush.fleet,
      fortificationType: 'trench',
      isClosed,
    };
    const merged = mergeTrenchLineIntoList(isl.trenchLines, spec, 26);
    this.saveMap();
    const cost = getTrenchLineCost(totalLength);
    if (merged.closedLoop) {
      return `已拼接并闭合${label} +${totalLength}m（$${cost}）`;
    }
    return merged.mergedCount > 0
      ? `已拼接${label} +${totalLength}m（$${cost}）`
      : `已修建${label} ${totalLength}m（$${cost}）`;
  }

  private updateEraserRing(wx: number, wz: number): void {
    while (this.eraserRingGroup.children.length > 0) {
      const child = this.eraserRingGroup.children.pop()!;
      this.eraserRingGroup.remove(child);
    }
    const r = this.brush.eraserRadius;
    const segs = 36;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rx = wx + Math.cos(a) * r;
      const rz = wz + Math.sin(a) * r;
      const ry = Math.max(1.0, this.terrain.getTerrainHeight(rx, rz) + 2.0);
      pts.push(new THREE.Vector3(rx, ry, rz));
    }
    const loop = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.95 })
    );
    this.eraserRingGroup.add(loop);

    const discGeo = new THREE.CircleGeometry(r, 28);
    discGeo.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(
      discGeo,
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    disc.position.set(wx, Math.max(1.0, this.terrain.getTerrainHeight(wx, wz) + 1.4), wz);
    this.eraserRingGroup.add(disc);
    this.eraserRingGroup.visible = true;
  }

  public resetEraserThrottle(): void {
    this.lastEraserPos = null;
    this.eraserStrokeCaptured = false;
  }

  public eraseTrenchesAtCircle(
    wx: number,
    wz: number,
    force = false
  ): { changed: boolean; removedMeters: number } {
    if (!force && this.lastEraserPos && Math.hypot(wx - this.lastEraserPos.x, wz - this.lastEraserPos.z) < 1.5) {
      return { changed: false, removedMeters: 0 };
    }
    this.lastEraserPos = { x: wx, z: wz };
    const beforeSnap = !this.eraserStrokeCaptured ? JSON.stringify(this.map) : null;

    const r = this.brush.eraserRadius;
    let anyChanged = false;
    let beforeTotal = 0;
    let afterTotal = 0;

    for (const isl of this.map.islands) {
      if (!isl.trenchLines || isl.trenchLines.length === 0) continue;
      const nextList: TrenchLineSpec[] = [];
      for (const line of isl.trenchLines) {
        beforeTotal += line.totalLength;
        const res = eraseTrenchLineByCircle(line, wx, wz, r, () => this.generateUniqueId('sb-tl'), 4.0);
        if (res.changed) anyChanged = true;
        for (const outLine of res.resultLines) {
          afterTotal += outLine.totalLength;
          nextList.push(outLine);
        }
      }
      isl.trenchLines = nextList;
    }

    if (anyChanged) {
      if (beforeSnap) {
        this.pushUndoSnapshot(beforeSnap);
        this.eraserStrokeCaptured = true;
      }
      this.saveMap();
    }
    return { changed: anyChanged, removedMeters: Math.max(0, Math.round(beforeTotal - afterTotal)) };
  }

  public eraseWholeTrenchLineAt(wx: number, wz: number, maxDist?: number): string | null {
    const threshold = maxDist ?? Math.max(22, this.brush.eraserRadius + 6);
    let bestIsl: IslandSpec | null = null;
    let bestIdx = -1;
    let bestDist = threshold;

    for (const isl of this.map.islands) {
      if (!isl.trenchLines) continue;
      for (let i = 0; i < isl.trenchLines.length; i++) {
        const d = distancePointToTrenchLine(isl.trenchLines[i], wx, wz);
        if (d < bestDist) {
          bestDist = d;
          bestIsl = isl;
          bestIdx = i;
        }
      }
    }

    if (bestIsl && bestIdx >= 0 && bestIsl.trenchLines) {
      this.pushUndoSnapshot();
      const removed = bestIsl.trenchLines.splice(bestIdx, 1)[0];
      this.saveMap();
      return `已整条删除 ${removed.label}（${removed.totalLength}m）`;
    }
    return null;
  }

  public eraseInScreenBox(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    camera: THREE.Camera,
    viewportW: number,
    viewportH: number
  ): { count: number; msg: string } {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const target = this.brush.eraseTarget;
    const proj = new THREE.Vector3();

    const isInside = (wx: number, wz: number, extraY = 3): boolean => {
      const wy = Math.max(0.5, this.terrain.getTerrainHeight(wx, wz)) + extraY;
      proj.set(wx, wy, wz).project(camera);
      if (proj.z < -1 || proj.z > 1) return false;
      const sx = (proj.x * 0.5 + 0.5) * viewportW;
      const sy = (-proj.y * 0.5 + 0.5) * viewportH;
      return sx >= minX && sx <= maxX && sy >= minY && sy <= maxY;
    };

    const match = (kind: SandboxEraseTarget) => target === 'all_units' || target === kind;

    const beforeBoxSnap = JSON.stringify(this.map);
    let removedCount = 0;
    let removedTrenchMeters = 0;

    if (target === 'island') {
      const before = this.map.islands.length;
      this.map.islands = this.map.islands.filter((isl) => !isInside(isl.x, isl.z, 12));
      removedCount = before - this.map.islands.length;
      if (removedCount > 0) {
        this.pushUndoSnapshot(beforeBoxSnap);
        this.markEntitiesDirty();
        this.clearSelectedUnit();
        this.saveMap();
        this.rebuildSpawnMarkers();
        return { count: removedCount, msg: `框选删除了 ${removedCount} 座岛屿` };
      }
      return { count: 0, msg: '框选范围内没有岛屿中心' };
    }

    if (match('preset_ship') && this.map.presetShips) {
      const before = this.map.presetShips.length;
      this.map.presetShips = this.map.presetShips.filter((ps) => !isInside(ps.x, ps.z, 6));
      removedCount += before - this.map.presetShips.length;
    }

    for (const isl of this.map.islands) {
      if (match('battery')) {
        const before = isl.coastalBatteries.length;
        isl.coastalBatteries = isl.coastalBatteries.filter((cb) => !isInside(cb.x, cb.z, 6));
        removedCount += before - isl.coastalBatteries.length;
      }

      if (match('airfield')) {
        if (isl.airfield && isInside(isl.airfield.x, isl.airfield.z, 5)) {
          isl.airfield = undefined;
          removedCount++;
        }
        if (isl.airfields) {
          const before = isl.airfields.length;
          isl.airfields = isl.airfields.filter((af) => !isInside(af.x, af.z, 5));
          removedCount += before - isl.airfields.length;
        }
      }

      if (match('capture_point')) {
        const before = isl.capturePoints.length;
        isl.capturePoints = isl.capturePoints.filter((cp) => !isInside(cp.x, cp.z, 15));
        removedCount += before - isl.capturePoints.length;
      }

      if (match('bunker') && isl.fortifications) {
        const before = isl.fortifications.length;
        isl.fortifications = isl.fortifications.filter((f) => {
          if (f.type === 'trench') return true;
          return !isInside(f.x, f.z, 3);
        });
        removedCount += before - isl.fortifications.length;
      }

      if (match('trench')) {
        if (isl.fortifications) {
          const nextForts = [];
          for (const f of isl.fortifications) {
            if (f.type === 'trench' && isInside(f.x, f.z, 2)) {
              removedCount++;
              removedTrenchMeters += Math.round(f.length ?? 62);
            } else {
              nextForts.push(f);
            }
          }
          isl.fortifications = nextForts;
        }
        if (isl.trenchLines) {
          const nextLines: TrenchLineSpec[] = [];
          for (const tl of isl.trenchLines) {
            const hitLine = tl.points.some((p) => isInside(p.x, p.z, 2));
            if (hitLine) {
              removedCount++;
              removedTrenchMeters += tl.totalLength;
            } else {
              nextLines.push(tl);
            }
          }
          isl.trenchLines = nextLines;
        }
      }

      if (match('garrison')) {
        const before = isl.initialGarrison.length;
        isl.initialGarrison = isl.initialGarrison.filter((g) => !isInside(g.x, g.z, 3));
        removedCount += before - isl.initialGarrison.length;
      }
    }

    if (removedCount > 0) {
      this.pushUndoSnapshot(beforeBoxSnap);
      this.markEntitiesDirty();
      this.clearSelectedUnit();
      this.saveMap();
      this.rebuildSpawnMarkers();
      const targetLabels: Record<SandboxEraseTarget, string> = {
        all_units: '单位',
        trench: '条战壕',
        battery: '座岸防炮',
        airfield: '座机场',
        capture_point: '个据点',
        bunker: '座碉堡/高炮',
        garrison: '支陆军',
        preset_ship: '艘预设舰船',
        island: '座岛屿',
      };
      const extra = removedTrenchMeters > 0 ? `（含战壕 ${removedTrenchMeters}m）` : '';
      return {
        count: removedCount,
        msg: `框选清除了 ${removedCount} ${targetLabels[target]}${extra}`,
      };
    }

    return { count: 0, msg: '框选范围内没有匹配的单位' };
  }

  private getContourBrushSignature(): string {
    const b = this.brush;
    const tlCount = this.map.islands.reduce((s, i) => s + (i.trenchLines?.length ?? 0), 0);
    return [
      b.fortType,
      b.fleet,
      b.contourArcDegrees,
      b.contourSpacingScale.toFixed(2),
      b.contourZigzag ? 1 : 0,
      b.contourMaxSlopeDeg,
      b.contourSeaMargin,
      b.contourTrenchLength,
      this.map.islands.length,
      tlCount,
    ].join('|');
  }

  private refreshContourPreview(wx: number, wz: number, force = false): void {
    if (!this.isContourModeActive()) {
      this.clearContourPreview();
      return;
    }
    const h0 = this.terrain.getTerrainHeight(wx, wz);
    const sig = this.getContourBrushSignature();
    if (
      !force &&
      this.lastContourHit &&
      this.lastContourKey === sig &&
      Math.hypot(wx - this.lastContourHit.x, wz - this.lastContourHit.z) < 10 &&
      Math.abs(h0 - this.lastContourHit.h) < 1.8
    ) {
      return;
    }

    this.lastContourHit = { x: wx, z: wz, h: h0 };
    this.lastContourKey = sig;

    const b = this.brush;
    const isTrench = b.fortType === 'trench';
    const getH = (x: number, z: number) => this.terrain.getTerrainHeight(x, z);

    while (this.contourPreviewGroup.children.length > 0) {
      const child = this.contourPreviewGroup.children.pop()!;
      this.contourPreviewGroup.remove(child);
    }

    if (isTrench) {
      const res = this.contourGen.generateTrenchLines(wx, wz, getH, this.map.islands, {
        trenchLength: b.contourTrenchLength,
        spacingScale: b.contourSpacingScale,
        arcDegrees: b.contourArcDegrees,
        zigzagEnabled: b.contourZigzag,
        zigzagOffset: 1.5,
        maxSlopeDeg: b.contourMaxSlopeDeg,
        seaLevelMargin: b.contourSeaMargin,
        isTrench: true,
      });
      this.lastContourTrenchLines = res;
      this.lastContourResult = null;

      if (res.contourLine.length < 2) {
        this.contourPreviewGroup.visible = false;
        return;
      }

      const linePts: THREE.Vector3[] = res.contourLine.map((p) => {
        const y = Math.max(1.2, getH(p.x, p.z) + 2.4);
        return new THREE.Vector3(p.x, y, p.z);
      });
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      const lineMat = new THREE.LineDashedMaterial({
        color: b.fleet === 'teamA' ? 0xff8a70 : 0x38bdf8,
        dashSize: 16,
        gapSize: 10,
        transparent: true,
        opacity: 0.6,
      });
      const line = res.isClosed ? new THREE.LineLoop(lineGeo, lineMat) : new THREE.Line(lineGeo, lineMat);
      line.computeLineDistances();
      this.contourPreviewGroup.add(line);

      const existingAll = this.getAllExistingTrenchLines();
      for (const path of res.lines) {
        const snapped = snapPathEndpointsToExisting(path.points, path.isClosed, b.fleet, existingAll, 26);
        const previewMesh = buildTrenchLinePreviewMesh(snapped.points, snapped.isClosed, b.fleet, getH);
        this.contourPreviewGroup.add(previewMesh);
      }

      this.contourPreviewGroup.visible = true;
      return;
    }

    const res = this.contourGen.generate(wx, wz, getH, this.map.islands, {
      trenchLength: b.contourTrenchLength,
      spacingScale: b.contourSpacingScale,
      arcDegrees: b.contourArcDegrees,
      zigzagEnabled: b.contourZigzag,
      zigzagOffset: 1.2,
      maxSlopeDeg: b.contourMaxSlopeDeg,
      seaLevelMargin: b.contourSeaMargin,
      isTrench: false,
    });

    this.lastContourResult = res;
    this.lastContourTrenchLines = null;

    if (res.contourLine.length < 2) {
      this.contourPreviewGroup.visible = false;
      return;
    }

    const linePts: THREE.Vector3[] = res.contourLine.map((p) => {
      const y = Math.max(1.2, getH(p.x, p.z) + 2.6);
      return new THREE.Vector3(p.x, y, p.z);
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
    const lineMat = new THREE.LineDashedMaterial({
      color: b.fleet === 'teamA' ? 0xff8a70 : 0x38bdf8,
      dashSize: 18,
      gapSize: 10,
      transparent: true,
      opacity: 0.9,
    });
    const line = res.isClosed ? new THREE.LineLoop(lineGeo, lineMat) : new THREE.Line(lineGeo, lineMat);
    line.computeLineDistances();
    this.contourPreviewGroup.add(line);

    const previewColor = b.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;
    const mat = new THREE.MeshBasicMaterial({
      color: previewColor,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });

    const bunkerGeo = new THREE.CylinderGeometry(8.5, 9.5, 5.0, 8);
    const arrowGeo = new THREE.ConeGeometry(2.6, 8.0, 5);
    arrowGeo.rotateX(Math.PI / 2);

    for (const pt of res.points) {
      const g = new THREE.Group();
      g.position.set(pt.x, Math.max(1.2, pt.y + 1.8), pt.z);
      g.quaternion.copy(pt.quaternion);

      g.add(new THREE.Mesh(bunkerGeo, mat));
      g.add(new THREE.Mesh(bunkerGeo, wireMat));

      const dirArrow = new THREE.Mesh(arrowGeo, wireMat);
      dirArrow.position.set(0, 1.2, 11.5);
      g.add(dirArrow);

      this.contourPreviewGroup.add(g);
    }

    this.contourPreviewGroup.visible = true;
  }

  // =========================================================================
  // Read-only Range Arc & Heading Setter
  // =========================================================================

  public showSelectedRangeArc(): void {
    const u = this.getSingleSelectedEntity();
    if (!u || !this.active || u.capabilities.combatVisual === 'NONE' || u.range <= 0) {
      this.rangeArcOverlay.hide();
      return;
    }
    const y = u.capabilities.domain === 'WATER' ? 1.2 : Math.max(0.5, this.terrain.getTerrainHeight(u.x, u.z));
    this.rangeArcOverlay.show({
      x: u.x,
      y,
      z: u.z,
      heading: u.heading,
      range: u.range,
      yawHalfArcDeg: u.yawHalfArcDeg,
      colorHex: u.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
    });
  }

  public setSelectedUnitHeadingDeg(deg: number, persistNow = true): boolean {
    const normDeg = ((deg % 360) + 360) % 360;
    this.brush.placementHeadingDeg = normDeg;
    const rad = THREE.MathUtils.degToRad(normDeg);
    const u = this.getSingleSelectedEntity();
    if (!u || !u.capabilities.hasFacing) {
      if (this.lastCursorWorldPos && this.getEditorMode() === 'PLACE_ENTITY') {
        this.updatePlacementPreview(this.lastCursorWorldPos);
      }
      return false;
    }
    const nowMs = performance.now();
    if (nowMs - this.lastRotateUndoMs > 600) {
      this.pushUndoSnapshot();
    }
    this.lastRotateUndoMs = nowMs;
    this.applyHeadingToEntityData(u, rad);
    this.markEntitiesDirty();
    if (persistNow) {
      if (this.saveDebounceTimer !== null) {
        window.clearTimeout(this.saveDebounceTimer);
        this.saveDebounceTimer = null;
      }
      this.saveMap();
    } else if (this.saveDebounceTimer === null) {
      this.saveDebounceTimer = window.setTimeout(() => {
        this.saveDebounceTimer = null;
        this.saveMap();
      }, 350);
    }
    this.syncSelectionVisuals(false, true);
    return true;
  }

  // =========================================================================
  // Cursor Hover Update (Mode-Isolated!)
  // =========================================================================

  public updateCursor(worldPos: THREE.Vector3 | null): { text: string | null; invalid: boolean } {
    this.lastCursorWorldPos = worldPos ? worldPos.clone() : null;
    if (!this.active || !worldPos) {
      this.cursorRing.visible = false;
      this.eraserRingGroup.visible = false;
      this.visuals.hideGhost();
      this.visuals.updateHoverVisual(null, this.selectedKeys);
      this.hoveredEntityKey = null;
      if (this.selectedKeys.size !== 1) this.rangeArcOverlay.hide();
      this.clearContourPreview();
      return { text: null, invalid: false };
    }

    const mode = this.getEditorMode();

    // 1. SELECT_EDIT: restrained hover bracket, no placement ring or ghost!
    if (mode === 'SELECT_EDIT') {
      this.cursorRing.visible = false;
      this.eraserRingGroup.visible = false;
      this.visuals.hideGhost();
      this.clearContourPreview();
      if (!this.moveDrag && !this.rotateDrag) {
        const hit = this.findEntityAtWorld(worldPos.x, worldPos.z);
        this.hoveredEntityKey = hit?.key ?? null;
        this.visuals.updateHoverVisual(hit, this.selectedKeys);
      }
      if (this.selectedKeys.size === 1) {
        this.showSelectedRangeArc();
      } else {
        this.rangeArcOverlay.hide();
      }
      return { text: null, invalid: false };
    }

    // 2. PLACE_ENTITY: 3D translucent ghost preview + validation!
    if (mode === 'PLACE_ENTITY') {
      this.cursorRing.visible = false;
      this.eraserRingGroup.visible = false;
      this.visuals.updateHoverVisual(null, this.selectedKeys);
      this.hoveredEntityKey = null;
      this.clearContourPreview();
      if (this.placementDrag) {
        return this.renderActivePlacementDrag();
      }
      return this.updatePlacementPreview(worldPos);
    }

    // 3. TRENCH_BRUSH (freehand trench, contour trench/bunker, or circular trench eraser)
    this.visuals.hideGhost();
    this.visuals.updateHoverVisual(null, this.selectedKeys);
    this.hoveredEntityKey = null;
    this.rangeArcOverlay.hide();

    if (this.isTrenchBrushEraserActive()) {
      this.cursorRing.visible = false;
      this.clearContourPreview();
      this.updateEraserRing(worldPos.x, worldPos.z);
      return { text: null, invalid: false };
    }

    this.eraserRingGroup.visible = false;
    const y = Math.max(1.2, this.terrain.getTerrainHeight(worldPos.x, worldPos.z) + 2.5);
    this.cursorRing.visible = true;
    this.cursorRing.position.set(worldPos.x, y, worldPos.z);

    let scale = 1.2;
    let color = 0x38bdf8;
    if (mode === 'TERRAIN_EDIT') {
      scale = this.brush.islandRadius / 30;
      color = 0x4ade80;
    } else if (mode === 'DELETE_BRUSH') {
      scale = 1.15;
      color = 0xef4444;
    } else {
      scale = 0.85;
      color = this.brush.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;
    }

    this.cursorRing.scale.setScalar(scale);
    (this.cursorRing.material as THREE.MeshBasicMaterial).color.setHex(color);

    if (this.isContourModeActive()) {
      this.refreshContourPreview(worldPos.x, worldPos.z);
    } else if (this.contourPreviewGroup.visible) {
      this.clearContourPreview();
    }

    if (this.isFreehandTrenchMode() && !this.isFreehandDragging && this.freehandDraftWaypoints.length > 0) {
      if (this.terrain.getTerrainHeight(worldPos.x, worldPos.z) >= 0.8) {
        this.renderFreehandPreview([...this.freehandDraftWaypoints, { x: worldPos.x, z: worldPos.z }]);
      }
    }

    return { text: null, invalid: false };
  }

  // =========================================================================
  // Spawn Markers & Realistic 3D Preset Ship Meshes
  // =========================================================================

  public rebuildSpawnMarkers(): void {
    // Keep cursorRing at index 0, cleanly dispose and rebuild spawn beacons, deploy boxes, & preset ships
    while (this.overlayGroup.children.length > 1) {
      const ch = this.overlayGroup.children.pop()!;
      this.overlayGroup.remove(ch);
      disposeObjectTree(ch);
    }

    const addSpawnBeacon = (x: number, z: number, colorHex: number) => {
      const g = new THREE.Group();
      g.position.set(x, 2, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(85, 110, 32),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      ring.rotation.x = -Math.PI / 2;
      g.add(ring);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(8, 12, 130, 8),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.62 })
      );
      pillar.position.y = 65;
      g.add(pillar);
      this.overlayGroup.add(g);
    };

    if (this.map.fleetSpawns?.teamA) {
      addSpawnBeacon(this.map.fleetSpawns.teamA.x, this.map.fleetSpawns.teamA.z, 0xff5a3d);
    }
    if (this.map.fleetSpawns?.teamB) {
      addSpawnBeacon(this.map.fleetSpawns.teamB.x, this.map.fleetSpawns.teamB.z, 0x38bdf8);
    }

    const zones = this.getDeployZones();
    const addDeployZonePreview = (box: DeployZoneBox, colorHex: number) => {
      const w = box.maxX - box.minX;
      const d = box.maxZ - box.minZ;
      const cx = (box.minX + box.maxX) * 0.5;
      const cz = (box.minZ + box.maxZ) * 0.5;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(cx, 1.3, cz);
      this.overlayGroup.add(plane);

      const pts = [
        new THREE.Vector3(box.minX, 2.6, box.minZ),
        new THREE.Vector3(box.maxX, 2.6, box.minZ),
        new THREE.Vector3(box.maxX, 2.6, box.maxZ),
        new THREE.Vector3(box.minX, 2.6, box.maxZ),
      ];
      const border = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
      );
      this.overlayGroup.add(border);
    };
    addDeployZonePreview(zones.teamA, 0xff5a3d);
    addDeployZonePreview(zones.teamB, 0x38bdf8);

    // Render authentic 3D warship models for persistent preset ships
    this.presetShipMeshes = [];
    if (this.map.presetShips && this.map.presetShips.length > 0) {
      for (const ps of this.map.presetShips) {
        const g = buildSandboxPresetShipModel(ps.classId, ps.fleet);
        g.position.set(ps.x, 0, ps.z);
        g.rotation.y = ps.heading;
        this.presetShipMeshes.push(g);
        this.overlayGroup.add(g);
      }
    }
    this.markEntitiesDirty();
  }

  private findNearestHostIsland(x: number, z: number): IslandSpec | null {
    let best: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.map.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < bestD) {
        bestD = d;
        best = isl;
      }
    }
    return best;
  }

  private findOrCreateHostIsland(x: number, z: number): IslandSpec {
    const best = this.findNearestHostIsland(x, z);
    if (best && Math.hypot(x - best.x, z - best.z) < best.avoidRadius * 1.35) {
      return best;
    }

    const created: IslandSpec = {
      id: this.generateUniqueId('sb-isl'),
      name: `自定义岛屿 #${this.map.islands.length + 1}`,
      x: Math.round(x),
      z: Math.round(z),
      avoidRadius: Math.max(520, this.brush.islandRadius * 1.15),
      biome: this.brush.biome,
      owner: this.brush.fleet,
      peaks: [
        {
          dx: 0,
          dz: 0,
          radiusX: Math.max(400, this.brush.islandRadius * 0.8),
          radiusZ: Math.max(360, this.brush.islandRadius * 0.72),
          height: Math.max(55, this.brush.islandHeight * 0.65),
        },
      ],
      beaches: [],
      coastalBatteries: [],
      airfields: [],
      fortifications: [],
      capturePoints: [],
      initialGarrison: [],
    };
    this.map.islands.push(created);
    return created;
  }

  // =========================================================================
  // Click Dispatch for Non-Entity Modes (TERRAIN_EDIT / TRENCH_BRUSH / DELETE_BRUSH)
  // =========================================================================

  public applyClick(worldPos: THREE.Vector3, shiftKey = false): string {
    this.lastClickMutated = true;
    const x = Math.round(worldPos.x);
    const z = Math.round(worldPos.z);
    const b = this.brush;

    if (b.tool === 'island') {
      const nearby = this.map.islands.find(
        (isl) => Math.hypot(x - isl.x, z - isl.z) < Math.max(850, isl.avoidRadius * 1.0)
      );
      if (nearby) {
        const dx = x - nearby.x;
        const dz = z - nearby.z;
        if (Math.hypot(dx, dz) < 160) {
          this.lastClickMutated = false;
          this.selectIsland(nearby);
          return `已选中 ${nearby.name}`;
        }
        this.pushUndoSnapshot();
        nearby.peaks.push({
          dx,
          dz,
          radiusX: b.islandRadius * 0.65,
          radiusZ: b.islandRadius * 0.6,
          height: b.islandHeight,
        });
        const newExtent = Math.hypot(dx, dz) + b.islandRadius * 0.85;
        nearby.avoidRadius = Math.max(nearby.avoidRadius, Math.round(newExtent));
        this.selectedIslandId = nearby.id;
        this.saveMap();
        return `已向 ${nearby.name} 扩展山峰 (高度 ${b.islandHeight}m)`;
      } else {
        const newIsl: IslandSpec = {
          id: this.generateUniqueId('sb-isl'),
          name: `自定义岛屿 #${this.map.islands.length + 1}`,
          x,
          z,
          avoidRadius: Math.round(b.islandRadius * 1.15),
          biome: b.biome,
          terrainGen: {
            shape: b.islandShape,
            seed: Math.round(b.islandSeed) || 1945,
            beachHeadingDeg: Math.round(b.islandBeachHeadingDeg),
            beachCount: b.islandBeachCount,
            beachWidthDeg: Math.max(15, Math.min(60, Math.round(b.islandBeachWidthDeg))),
            cliffRatio: Math.max(0, Math.min(100, Math.round(b.islandCliffRatio))),
            reefCoverage: Math.max(0, Math.min(100, Math.round(b.islandReefCoverage))),
          },
          owner: b.fleet,
          peaks: [
            {
              dx: 0,
              dz: 0,
              radiusX: Math.round(b.islandRadius * 0.85),
              radiusZ: Math.round(b.islandRadius * 0.76),
              height: b.islandHeight,
            },
          ],
          beaches: [],
          coastalBatteries: [],
          airfields: [],
          fortifications: [],
          trenchLines: [],
          capturePoints: [],
          initialGarrison: [],
        };
        this.pushUndoSnapshot();
        this.map.islands.push(newIsl);
        this.selectedIslandId = newIsl.id;
        this.map.isAmphibious = true;
        this.saveMap();
        this.rebuildSpawnMarkers();
        return `已创建 ${newIsl.name} (${x}, ${z})`;
      }
    }

    if (b.tool === 'erase') {
      if (this.isTrenchBrushEraserActive()) {
        if (shiftKey) {
          const wholeMsg = this.eraseWholeTrenchLineAt(x, z, Math.max(20, b.eraserRadius + 6));
          if (wholeMsg) {
            this.rebuildSpawnMarkers();
            return wholeMsg;
          }
          return '红圈范围内没有战壕';
        }
        const trenchErase = this.eraseTrenchesAtCircle(x, z, true);
        if (trenchErase.changed) {
          this.rebuildSpawnMarkers();
          return trenchErase.removedMeters > 0
            ? `已擦除战壕 ${trenchErase.removedMeters}m`
            : '已擦除战壕片段';
        }
        return '红圈范围内没有战壕';
      }

      const beforeEraseSnap = JSON.stringify(this.map);
      const removed = this.eraseNearestMatchingAt(x, z, b.eraseTarget);
      if (removed) {
        this.pushUndoSnapshot(beforeEraseSnap);
        this.markEntitiesDirty();
        this.clearSelectedUnit();
        this.saveMap();
        this.rebuildSpawnMarkers();
        return `已删除 ${removed}`;
      }
      this.lastClickMutated = false;
      return '点击位置没有匹配的单位';
    }

    // Freehand / contour trench tools (preserved 100% intact)
    if (b.tool === 'fortification' && (b.fortType === 'trench' || b.fortPlaceMode === 'contour')) {
      if (this.terrain.getTerrainHeight(x, z) < 0.8) {
        this.lastClickMutated = false;
        return b.fortPlaceMode === 'contour' ? '请在岛屿山坡上点击生成等高线工事' : '战壕需绘制在陆地上';
      }
      if (b.fortType === 'trench' && b.fortPlaceMode === 'freehand') {
        this.lastClickMutated = false;
        return this.addFreehandControlPoint(worldPos);
      }

      const beforePlaceSnap = JSON.stringify(this.map);
      const isl = this.findOrCreateHostIsland(x, z);
      this.map.isAmphibious = true;
      if (!isl.fortifications) isl.fortifications = [];
      if (!isl.trenchLines) isl.trenchLines = [];
      const typeNames: Record<FortificationType, string> = {
        pillbox: '混凝土机枪碉堡',
        at_bunker: '75mm 反坦克碉堡',
        aa_fort: '88mm 防空高炮阵地',
        trench: '野战防御战壕',
      };
      const baseName =
        b.fortType === 'aa_fort'
          ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${AA_GUN_CATALOG[b.aaModelId].nameCn}阵地`
          : `${b.fleet === 'teamA' ? '红方' : '蓝方'}${typeNames[b.fortType]}`;

      const isTrench = b.fortType === 'trench';
      const getH = (px: number, pz: number) => this.terrain.getTerrainHeight(px, pz);

      if (isTrench) {
        const res =
          this.lastContourTrenchLines &&
          this.lastContourHit &&
          Math.hypot(x - this.lastContourHit.x, z - this.lastContourHit.z) < 20 &&
          this.lastContourKey === this.getContourBrushSignature()
            ? this.lastContourTrenchLines
            : this.contourGen.generateTrenchLines(x, z, getH, this.map.islands, {
                trenchLength: b.contourTrenchLength,
                spacingScale: b.contourSpacingScale,
                arcDegrees: b.contourArcDegrees,
                zigzagEnabled: b.contourZigzag,
                zigzagOffset: 1.5,
                maxSlopeDeg: b.contourMaxSlopeDeg,
                seaLevelMargin: b.contourSeaMargin,
                isTrench: true,
              });

        if (res.lines.length === 0) {
          this.lastClickMutated = false;
          return '当前位置未提取到有效等高线战壕';
        }
        this.pushUndoSnapshot(beforePlaceSnap);

        let totalMeters = 0;
        let totalMerged = 0;
        let closedAny = false;
        for (const path of res.lines) {
          const snapped = snapPathEndpointsToExisting(
            path.points,
            path.isClosed,
            b.fleet,
            isl.trenchLines,
            26
          );
          const addedLen = Math.round(computePolylineLength(snapped.points, snapped.isClosed));
          const spec: TrenchLineSpec = {
            id: this.generateUniqueId('sb-tl'),
            label: baseName,
            points: snapped.points,
            totalLength: addedLen,
            fleet: b.fleet,
            fortificationType: 'trench',
            isClosed: snapped.isClosed,
          };
          const m = mergeTrenchLineIntoList(isl.trenchLines, spec, 26);
          totalMeters += addedLen;
          totalMerged += m.mergedCount;
          if (m.closedLoop) closedAny = true;
        }

        this.saveMap();
        this.lastContourTrenchLines = null;
        this.lastContourKey = '';
        this.refreshContourPreview(x, z, true);
        const cost = getTrenchLineCost(totalMeters);
        if (closedAny) {
          return `已拼接并闭合${baseName} +${totalMeters}m（$${cost}）`;
        }
        return totalMerged > 0
          ? `已沿等高线拼接${baseName} +${totalMeters}m（$${cost}）`
          : `已沿等高线修建${baseName} ${totalMeters}m（${res.lines.length} 段 · $${cost}）`;
      }

      const res =
        this.lastContourResult &&
        this.lastContourHit &&
        Math.hypot(x - this.lastContourHit.x, z - this.lastContourHit.z) < 20 &&
        this.lastContourKey === this.getContourBrushSignature()
          ? this.lastContourResult
          : this.contourGen.generate(x, z, getH, this.map.islands, {
              trenchLength: b.contourTrenchLength,
              spacingScale: b.contourSpacingScale,
              arcDegrees: b.contourArcDegrees,
              zigzagEnabled: b.contourZigzag,
              zigzagOffset: 1.2,
              maxSlopeDeg: b.contourMaxSlopeDeg,
              seaLevelMargin: b.contourSeaMargin,
              isTrench: false,
            });

      if (res.points.length === 0) {
        this.lastClickMutated = false;
        return '当前位置未提取到有效等高线点位';
      }
      this.pushUndoSnapshot(beforePlaceSnap);

      for (const pt of res.points) {
        isl.fortifications.push({
          id: this.generateUniqueId('sb-ft'),
          label: baseName,
          type: b.fortType,
          modelId: b.fortType === 'aa_fort' ? b.aaModelId : undefined,
          x: Math.round(pt.x),
          z: Math.round(pt.z),
          heading: pt.heading,
          length: b.contourTrenchLength,
          fleet: b.fleet,
        });
      }
      this.markEntitiesDirty();
      this.saveMap();
      this.lastContourResult = null;
      this.lastContourKey = '';
      this.refreshContourPreview(x, z, true);
      return `已沿等高线布设 ${res.points.length} 处${baseName}`;
    }

    this.lastClickMutated = false;
    return '';
  }

  private eraseNearestMatchingAt(x: number, z: number, target: SandboxEraseTarget): string | null {
    const match = (kind: SandboxEraseTarget) => target === 'all_units' || target === kind;
    let bestDist = Infinity;
    let bestRemove: (() => string) | null = null;

    const consider = (dist: number, maxR: number, removeFn: () => string) => {
      if (dist <= maxR && dist < bestDist) {
        bestDist = dist;
        bestRemove = removeFn;
      }
    };

    if (target === 'island') {
      for (let i = 0; i < this.map.islands.length; i++) {
        const isl = this.map.islands[i];
        const d = Math.hypot(isl.x - x, isl.z - z);
        consider(d, isl.avoidRadius * 0.72, () => this.map.islands.splice(i, 1)[0].name);
      }
      return bestRemove ? (bestRemove as () => string)() : null;
    }

    if (match('preset_ship') && this.map.presetShips) {
      for (let i = 0; i < this.map.presetShips.length; i++) {
        const p = this.map.presetShips[i];
        consider(Math.hypot(p.x - x, p.z - z), 95, () => {
          const removed = this.map.presetShips!.splice(i, 1)[0];
          const meta = SHIP_CATALOG.find((s) => s.classId === removed.classId);
          return `预设舰船 ${meta?.nameCn ?? removed.classId}`;
        });
      }
    }

    for (const isl of this.map.islands) {
      if (match('battery')) {
        for (let i = 0; i < isl.coastalBatteries.length; i++) {
          const c = isl.coastalBatteries[i];
          consider(Math.hypot(c.x - x, c.z - z), 55, () => isl.coastalBatteries.splice(i, 1)[0].label);
        }
      }

      if (match('airfield')) {
        if (isl.airfield) {
          const af = isl.airfield;
          consider(Math.hypot(af.x - x, af.z - z), 115, () => {
            const name = af.label;
            isl.airfield = undefined;
            return name;
          });
        }
        if (isl.airfields) {
          for (let i = 0; i < isl.airfields.length; i++) {
            const a = isl.airfields[i];
            consider(Math.hypot(a.x - x, a.z - z), 115, () => isl.airfields!.splice(i, 1)[0].label);
          }
        }
      }

      if (match('capture_point')) {
        for (let i = 0; i < isl.capturePoints.length; i++) {
          const c = isl.capturePoints[i];
          consider(Math.hypot(c.x - x, c.z - z), 75, () => `据点 [${isl.capturePoints.splice(i, 1)[0].code}]`);
        }
      }

      if (match('bunker') && isl.fortifications) {
        for (let i = 0; i < isl.fortifications.length; i++) {
          const f = isl.fortifications[i];
          if (f.type === 'trench') continue;
          consider(Math.hypot(f.x - x, f.z - z), 48, () => isl.fortifications!.splice(i, 1)[0].label);
        }
      }

      if (match('trench')) {
        if (isl.trenchLines) {
          for (let i = 0; i < isl.trenchLines.length; i++) {
            const tl = isl.trenchLines[i];
            const d = distancePointToTrenchLine(tl, x, z);
            consider(d, 30, () => {
              const removed = isl.trenchLines!.splice(i, 1)[0];
              return `${removed.label}（${removed.totalLength}m）`;
            });
          }
        }
        if (isl.fortifications) {
          for (let i = 0; i < isl.fortifications.length; i++) {
            const f = isl.fortifications[i];
            if (f.type !== 'trench') continue;
            consider(Math.hypot(f.x - x, f.z - z), 46, () => isl.fortifications!.splice(i, 1)[0].label);
          }
        }
      }

      if (match('garrison')) {
        for (let i = 0; i < isl.initialGarrison.length; i++) {
          const g = isl.initialGarrison[i];
          consider(Math.hypot(g.x - x, g.z - z), 46, () => isl.initialGarrison.splice(i, 1)[0].label);
        }
      }
    }

    return bestRemove ? (bestRemove as () => string)() : null;
  }

  public getTotalTrenchMeters(): number {
    let meters = 0;
    for (const isl of this.map.islands) {
      for (const tl of isl.trenchLines ?? []) {
        meters += Math.round(tl.totalLength || computePolylineLength(tl.points, tl.isClosed));
      }
      for (const f of isl.fortifications ?? []) {
        if (f.type === 'trench') meters += Math.round(f.length ?? 62);
      }
    }
    return meters;
  }

  public getStatsSummary(): string {
    const islCnt = this.map.islands.length;
    const cbCnt = this.map.islands.reduce((s, i) => s + i.coastalBatteries.length, 0);
    const afCnt = this.map.islands.reduce((s, i) => s + (i.airfield ? 1 : 0) + (i.airfields?.length ?? 0), 0);
    const cpCnt = this.map.islands.reduce((s, i) => s + i.capturePoints.length, 0);
    const bunkerCnt = this.map.islands.reduce(
      (s, i) => s + (i.fortifications?.filter((f) => f.type !== 'trench').length ?? 0),
      0
    );
    const trenchMeters = this.getTotalTrenchMeters();
    const guCnt = this.map.islands.reduce((s, i) => s + i.initialGarrison.length, 0);
    const shipCnt = this.map.presetShips?.length ?? 0;
    return `岛屿 ${islCnt} · 岸炮 ${cbCnt} · 机场 ${afCnt} · 据点 ${cpCnt} · 碉堡 ${bunkerCnt} · 战壕 ${trenchMeters}m · 陆军 ${guCnt} · 舰船 ${shipCnt}`;
  }
}
