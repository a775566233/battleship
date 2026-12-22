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

export type SandboxTool =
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

export interface SandboxEditState {
  canUndo: boolean;
  canRedo: boolean;
  canCopy: boolean;
  canPaste: boolean;
  hasSelection: boolean;
  clipboardLabel: string | null;
  selectedLabel: string | null;
  selectedDetail: string | null;
  selectedCanRotate: boolean;
}

type SandboxClipboardItem =
  | { kind: 'battery'; label: string; data: IslandSpec['coastalBatteries'][number] }
  | { kind: 'fort'; label: string; data: NonNullable<IslandSpec['fortifications']>[number] }
  | { kind: 'garrison'; label: string; data: IslandSpec['initialGarrison'][number] }
  | { kind: 'preset_ship'; label: string; data: NonNullable<MapConfig['presetShips']>[number] }
  | { kind: 'airfield'; label: string; data: AirfieldSpec }
  | { kind: 'capture_point'; label: string; data: IslandSpec['capturePoints'][number] };

const STORAGE_KEY = 'battleship_sandbox_map_v1';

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
  private hoverHighlightGroup = new THREE.Group();
  private hoverOuterRing: THREE.Mesh;
  private hoverInnerDisc: THREE.Mesh;
  private rangeArcOverlay: RangeArcOverlay;
  private presetShipMeshes: THREE.Group[] = [];
  private saveDebounceTimer: number | null = null;
  public selectedUnit: SelectedSandboxUnit | null = null;
  public lastClickMutated = false;
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private clipboard: SandboxClipboardItem | null = null;
  private lastRotateUndoMs = 0;
  private lastIslandBrushUndoMs = 0;
  private eraserStrokeCaptured = false;
  private readonly maxUndoSteps = 50;

  public active = false;
  public map: MapConfig;
  public brush: SandboxBrushOptions = {
    tool: 'island',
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
    spawnDeployWidthA: DEFAULT_DEPLOY_SIZE.width,
    spawnDeployDepthA: DEFAULT_DEPLOY_SIZE.depth,
    spawnDeployWidthB: DEFAULT_DEPLOY_SIZE.width,
    spawnDeployDepthB: DEFAULT_DEPLOY_SIZE.depth,
    placementHeadingDeg: 0,
  };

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
    this.syncSpawnSizesFromMap();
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

    const hRingGeo = new THREE.RingGeometry(0.84, 1.0, 36);
    hRingGeo.rotateX(-Math.PI / 2);
    this.hoverOuterRing = new THREE.Mesh(
      hRingGeo,
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const hDiscGeo = new THREE.CircleGeometry(0.84, 36);
    hDiscGeo.rotateX(-Math.PI / 2);
    this.hoverInnerDisc = new THREE.Mesh(
      hDiscGeo,
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.hoverHighlightGroup.add(this.hoverOuterRing, this.hoverInnerDisc);
    this.hoverHighlightGroup.visible = false;
    this.scene.add(this.hoverHighlightGroup);
    this.rangeArcOverlay = new RangeArcOverlay(this.scene);
  }

  public loadSavedMap(): MapConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MapConfig;
        if (parsed && Array.isArray(parsed.islands)) {
          parsed.id = 'sandbox';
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
    const u = this.selectedUnit;
    let selectedDetail: string | null = null;
    if (u) {
      if (u.detailText) {
        selectedDetail = u.detailText;
      } else if (u.kind === 'capture_point') {
        selectedDetail = `占领半径 ${u.range}m`;
      } else if (u.kind === 'airfield') {
        selectedDetail = `作战半径 ${u.range}m`;
      } else {
        selectedDetail =
          u.yawHalfArcDeg < 180 ? `射程 ${u.range}m · 射界 ±${u.yawHalfArcDeg}°` : `射程 ${u.range}m · 360°`;
      }
    }
    return {
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      canCopy: u !== null,
      canPaste: this.clipboard !== null,
      hasSelection: u !== null,
      clipboardLabel: this.clipboard?.label ?? null,
      selectedLabel: u?.label ?? null,
      selectedDetail,
      selectedCanRotate: u !== null && u.kind !== 'capture_point',
    };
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
    this.selectedUnit = null;
    this.rangeArcOverlay.hide();
    this.clearFreehandPreview();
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
    this.selectedUnit = null;
    this.rangeArcOverlay.hide();
    this.clearFreehandPreview();
    this.syncEconomyFromMap();
    this.syncSpawnSizesFromMap();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: '已重做' };
  }

  public clearSelectedUnit(): void {
    this.selectedUnit = null;
    this.rangeArcOverlay.hide();
  }

  private extractUnitForClipboard(u: SelectedSandboxUnit): SandboxClipboardItem | null {
    if (u.kind === 'preset_ship') {
      const ps = (this.map.presetShips ?? [])[u.index];
      if (!ps) return null;
      return { kind: 'preset_ship', label: u.label, data: JSON.parse(JSON.stringify(ps)) };
    }
    if (!u.islandId) return null;
    const isl = this.map.islands.find((i) => i.id === u.islandId);
    if (!isl) return null;
    if (u.kind === 'battery') {
      const cb = isl.coastalBatteries[u.index];
      if (!cb) return null;
      return { kind: 'battery', label: cb.label, data: JSON.parse(JSON.stringify(cb)) };
    }
    if (u.kind === 'fort') {
      const f = isl.fortifications?.[u.index];
      if (!f) return null;
      return { kind: 'fort', label: f.label, data: JSON.parse(JSON.stringify(f)) };
    }
    if (u.kind === 'garrison') {
      const g = isl.initialGarrison?.[u.index];
      if (!g) return null;
      return { kind: 'garrison', label: g.label, data: JSON.parse(JSON.stringify(g)) };
    }
    if (u.kind === 'airfield') {
      const af = u.isLegacyAirfield ? isl.airfield : isl.airfields?.[u.index];
      if (!af) return null;
      return { kind: 'airfield', label: af.label, data: JSON.parse(JSON.stringify(af)) };
    }
    if (u.kind === 'capture_point') {
      const cp = isl.capturePoints?.[u.index];
      if (!cp) return null;
      return { kind: 'capture_point', label: `据点 [${cp.code}]`, data: JSON.parse(JSON.stringify(cp)) };
    }
    return null;
  }

  public copySelectedUnit(): { ok: boolean; msg: string } {
    let target = this.selectedUnit;
    if (!target && this.lastCursorWorldPos) {
      const hovered = this.findHoverableUnitAt(this.lastCursorWorldPos.x, this.lastCursorWorldPos.z);
      if (hovered?.selectable) {
        target = hovered.selectable;
        this.selectedUnit = target;
        this.showSelectedRangeArc();
      }
    }
    if (!target) {
      return { ok: false, msg: '请先选中单位' };
    }
    const item = this.extractUnitForClipboard(target);
    if (!item) {
      return { ok: false, msg: '未找到可复制的单位' };
    }
    this.clipboard = item;
    return { ok: true, msg: `已复制 ${item.label}` };
  }

  public pasteClipboard(atWorldPos?: THREE.Vector3 | null, offsetMode = false): { ok: boolean; msg: string } {
    if (!this.clipboard) {
      return { ok: false, msg: '剪贴板为空' };
    }
    const item = this.clipboard;
    const rawPos = !offsetMode ? atWorldPos ?? this.lastCursorWorldPos : null;
    const x = Math.round(rawPos ? rawPos.x : item.data.x + 75);
    const z = Math.round(rawPos ? rawPos.z : item.data.z + 75);
    const h = this.terrain.getTerrainHeight(x, z);

    if (item.kind === 'preset_ship') {
      if (h >= 0.5) return { ok: false, msg: '舰船需粘贴在海域' };
      this.pushUndoSnapshot();
      if (!this.map.presetShips) this.map.presetShips = [];
      const cloned = JSON.parse(JSON.stringify(item.data)) as NonNullable<MapConfig['presetShips']>[number];
      cloned.id = `ps-${this.nextItemId++}`;
      cloned.x = x;
      cloned.z = z;
      const idx = this.map.presetShips.length;
      this.map.presetShips.push(cloned);
      const meta = SHIP_CATALOG.find((s) => s.classId === cloned.classId);
      this.selectedUnit = {
        kind: 'preset_ship',
        index: idx,
        label: meta?.nameCn ?? cloned.classId,
        x,
        z,
        heading: cloned.heading,
        range: getShipDisplayRange(cloned.classId),
        yawHalfArcDeg: 180,
      };
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(cloned.heading) % 360) + 360) % 360);
      this.showSelectedRangeArc();
      this.saveMap();
      this.rebuildSpawnMarkers();
      return { ok: true, msg: `已粘贴 ${item.label}` };
    }

    if (h < 0.5) {
      return { ok: false, msg: '陆地单位需粘贴在岛屿上' };
    }
    const isl = this.findOrCreateHostIsland(x, z);
    this.pushUndoSnapshot();
    this.map.isAmphibious = true;

    if (item.kind === 'battery') {
      const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['coastalBatteries'][number];
      cloned.id = `sb-cb-${this.nextItemId++}`;
      cloned.x = x;
      cloned.z = z;
      const idx = isl.coastalBatteries.length;
      isl.coastalBatteries.push(cloned);
      const arc = getLandUnitRangeAndArc('coastal_battery', { modelId: cloned.modelId, caliberMm: cloned.caliberMm });
      const heading = cloned.heading ?? 0;
      this.selectedUnit = {
        kind: 'battery',
        islandId: isl.id,
        index: idx,
        label: cloned.label,
        x,
        z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
      };
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(heading) % 360) + 360) % 360);
    } else if (item.kind === 'fort') {
      if (!isl.fortifications) isl.fortifications = [];
      const cloned = JSON.parse(JSON.stringify(item.data)) as NonNullable<IslandSpec['fortifications']>[number];
      cloned.id = `sb-ft-${this.nextItemId++}`;
      cloned.x = x;
      cloned.z = z;
      const idx = isl.fortifications.length;
      isl.fortifications.push(cloned);
      const arc = getLandUnitRangeAndArc(cloned.type, { modelId: cloned.modelId });
      const heading = cloned.heading ?? 0;
      this.selectedUnit = {
        kind: 'fort',
        islandId: isl.id,
        index: idx,
        label: cloned.label,
        x,
        z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
      };
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(heading) % 360) + 360) % 360);
    } else if (item.kind === 'garrison') {
      const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['initialGarrison'][number];
      cloned.x = x;
      cloned.z = z;
      const idx = isl.initialGarrison.length;
      isl.initialGarrison.push(cloned);
      const arc = getLandUnitRangeAndArc(cloned.type, { modelId: cloned.modelId, weapon: cloned.weapon });
      const heading = (cloned as any).heading ?? 0;
      this.selectedUnit = {
        kind: 'garrison',
        islandId: isl.id,
        index: idx,
        label: cloned.label,
        x,
        z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
      };
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(heading) % 360) + 360) % 360);
    } else if (item.kind === 'airfield') {
      if (!isl.airfields) isl.airfields = [];
      const cloned = JSON.parse(JSON.stringify(item.data)) as AirfieldSpec;
      cloned.id = `sb-af-${this.nextItemId++}`;
      cloned.x = x;
      cloned.z = z;
      const idx = isl.airfields.length;
      isl.airfields.push(cloned);
      this.selectedUnit = {
        kind: 'airfield',
        islandId: isl.id,
        index: idx,
        label: cloned.label,
        x,
        z,
        heading: cloned.heading ?? 0,
        range: 3600,
        yawHalfArcDeg: 180,
      };
      this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(cloned.heading ?? 0) % 360) + 360) % 360);
    } else if (item.kind === 'capture_point') {
      const totalCPs = this.map.islands.reduce((sum, i) => sum + (i.capturePoints?.length ?? 0), 0);
      const code = String.fromCharCode(65 + (totalCPs % 26));
      const cloned = JSON.parse(JSON.stringify(item.data)) as IslandSpec['capturePoints'][number];
      cloned.id = `sb-cp-${this.nextItemId++}`;
      cloned.code = code;
      cloned.name = `战略据点 ${code}`;
      cloned.x = x;
      cloned.z = z;
      const idx = isl.capturePoints.length;
      isl.capturePoints.push(cloned);
      this.selectedUnit = {
        kind: 'capture_point',
        islandId: isl.id,
        index: idx,
        label: `据点 [${code}]`,
        x,
        z,
        heading: 0,
        range: cloned.radius,
        yawHalfArcDeg: 180,
      };
    }

    this.showSelectedRangeArc();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: `已粘贴 ${item.label}` };
  }

  public duplicateSelectedUnit(): { ok: boolean; msg: string } {
    const cp = this.copySelectedUnit();
    if (!cp.ok) return cp;
    return this.pasteClipboard(null, true);
  }

  public deleteSelectedUnit(): { ok: boolean; msg: string } {
    const u = this.selectedUnit;
    if (!u) return { ok: false, msg: '未选中单位' };
    this.pushUndoSnapshot();
    let removed = false;
    if (u.kind === 'preset_ship' && this.map.presetShips && this.map.presetShips[u.index]) {
      this.map.presetShips.splice(u.index, 1);
      removed = true;
    } else if (u.islandId) {
      const isl = this.map.islands.find((i) => i.id === u.islandId);
      if (isl) {
        if (u.kind === 'battery' && isl.coastalBatteries[u.index]) {
          isl.coastalBatteries.splice(u.index, 1);
          removed = true;
        } else if (u.kind === 'fort' && isl.fortifications?.[u.index]) {
          isl.fortifications.splice(u.index, 1);
          removed = true;
        } else if (u.kind === 'garrison' && isl.initialGarrison?.[u.index]) {
          isl.initialGarrison.splice(u.index, 1);
          removed = true;
        } else if (u.kind === 'airfield') {
          if (u.isLegacyAirfield && isl.airfield) {
            isl.airfield = undefined;
            removed = true;
          } else if (isl.airfields?.[u.index]) {
            isl.airfields.splice(u.index, 1);
            removed = true;
          }
        } else if (u.kind === 'capture_point' && isl.capturePoints[u.index]) {
          isl.capturePoints.splice(u.index, 1);
          removed = true;
        }
      }
    }
    if (!removed) {
      this.undoStack.pop();
      return { ok: false, msg: '单位已不存在' };
    }
    this.selectedUnit = null;
    this.rangeArcOverlay.hide();
    this.saveMap();
    this.rebuildSpawnMarkers();
    return { ok: true, msg: `已删除 ${u.label}` };
  }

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
    this.saveMap();
    this.rebuildSpawnMarkers();
  }

  public setMap(customMap: MapConfig, persist = true): void {
    const cloned = JSON.parse(JSON.stringify(customMap)) as MapConfig;
    cloned.id = 'sandbox';
    this.map = cloned;
    if (persist) {
      this.saveMap();
    }
    this.rebuildSpawnMarkers();
  }

  public setActive(on: boolean): void {
    this.active = on;
    this.overlayGroup.visible = on;
    this.cursorRing.visible = on;
    this.contourPreviewGroup.visible = on && this.isContourModeActive();
    this.eraserRingGroup.visible = on && this.isEraserModeActive();
    this.terrain.setCoastlineOverlayVisible(on && this.brush.tool === 'island');
    if (on) {
      if (!this.selectedIslandId && this.map.islands.length > 0) {
        this.selectIsland(this.map.islands[this.map.islands.length - 1]);
      }
      this.rebuildSpawnMarkers();
    } else {
      this.clearContourPreview();
      this.clearFreehandPreview();
      this.eraserRingGroup.visible = false;
      this.hoverHighlightGroup.visible = false;
      this.rangeArcOverlay.hide();
      this.selectedUnit = null;
    }
  }

  private doesSelectedMatchCurrentTool(): boolean {
    if (!this.selectedUnit) return false;
    const t = this.brush.tool;
    const k = this.selectedUnit.kind;
    if (t === 'battery') return k === 'battery';
    if (t === 'airfield') return k === 'airfield';
    if (t === 'capture_point') return k === 'capture_point';
    if (t === 'fortification') return this.brush.fortType !== 'trench' && k === 'fort';
    if (t === 'garrison') return k === 'garrison';
    if (t === 'preset_ship') return k === 'preset_ship';
    return false;
  }

  public syncCoastlineOverlay(): void {
    this.terrain.setCoastlineOverlayVisible(this.active && this.brush.tool === 'island');
    if (this.selectedUnit && !this.doesSelectedMatchCurrentTool()) {
      this.selectedUnit = null;
      this.rangeArcOverlay.hide();
    }
    this.hoverHighlightGroup.visible = false;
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

  /**
   * Immediately applies current island generator brush parameters to the currently selected island.
   * Returns true if an island was modified (caller should refresh terrain, coastline overlay, trenches & units).
   */
  public applyIslandBrushToSelected(): boolean {
    if (this.brush.tool !== 'island' || this.map.islands.length === 0) return false;
    const target =
      this.map.islands.find((i) => i.id === this.selectedIslandId) ??
      this.map.islands[this.map.islands.length - 1];
    if (!target) return false;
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
    return true;
  }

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

  /** True ONLY when erasing trenches with the circular brush eraser */
  public isTrenchBrushEraserActive(): boolean {
    return (
      this.active &&
      this.brush.tool === 'erase' &&
      this.brush.eraseTarget === 'trench' &&
      this.brush.trenchEraseMode === 'brush'
    );
  }

  /** True when in delete mode using click / drag-box selection */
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

  /**
   * Appends drag point (throttled at >= 1.5m movement) and updates live procedural spline preview.
   */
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
      id: `sb-tl-${this.nextItemId++}`,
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

    // Subtle translucent red disc fill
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

  /**
   * Drag circular eraser over TrenchLines (throttled at >= 1.5m movement).
   * Splits cut lines into independent TrenchLineSpecs and removes stubs < 4m.
   */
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
        const res = eraseTrenchLineByCircle(line, wx, wz, r, () => `sb-tl-${this.nextItemId++}`, 4.0);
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

  /**
   * Removes the entire connected TrenchLine closest to (wx, wz) within a strict radius.
   */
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

  /**
   * Screen-space marquee box deletion filtered strictly by `brush.eraseTarget`.
   * Only entities matching `eraseTarget` whose projected positions fall inside the box are removed.
   * `all_units` removes all units inside the box while preserving islands!
   */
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
      this.selectedUnit = null;
      this.rangeArcOverlay.hide();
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

      // Dashed full contour reference curve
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

      // Render each valid continuous spline trench segment using the EXACT same TrenchMeshBuilder,
      // snapping open ends directly onto adjacent existing same-faction trenches so there is no gap!
      const existingAll = this.getAllExistingTrenchLines();
      for (const path of res.lines) {
        const snapped = snapPathEndpointsToExisting(path.points, path.isClosed, b.fleet, existingAll, 26);
        const previewMesh = buildTrenchLinePreviewMesh(snapped.points, snapped.isClosed, b.fleet, getH);
        this.contourPreviewGroup.add(previewMesh);
      }

      this.contourPreviewGroup.visible = true;
      return;
    }

    // Discrete contour mode for point bunkers (pillbox / at_bunker / aa_fort)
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

  public showSelectedRangeArc(): void {
    const u = this.selectedUnit;
    if (!u || !this.active) {
      this.rangeArcOverlay.hide();
      return;
    }
    const y = Math.max(0.5, this.terrain.getTerrainHeight(u.x, u.z));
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
    const u = this.selectedUnit;
    if (!u || u.kind === 'capture_point') {
      if (this.lastCursorWorldPos) this.updateCursor(this.lastCursorWorldPos);
      return false;
    }
    const nowMs = performance.now();
    if (nowMs - this.lastRotateUndoMs > 600) {
      this.pushUndoSnapshot();
    }
    this.lastRotateUndoMs = nowMs;
    u.heading = rad;
    if (u.kind === 'preset_ship') {
      const ps = (this.map.presetShips ?? [])[u.index];
      if (ps) ps.heading = rad;
      const mesh = this.presetShipMeshes[u.index];
      if (mesh) mesh.rotation.y = rad;
    } else if (u.islandId) {
      const isl = this.map.islands.find((i) => i.id === u.islandId);
      if (isl) {
        if (u.kind === 'battery' && isl.coastalBatteries[u.index]) {
          isl.coastalBatteries[u.index].heading = rad;
        } else if (u.kind === 'fort' && isl.fortifications?.[u.index]) {
          isl.fortifications[u.index].heading = rad;
        } else if (u.kind === 'garrison' && isl.initialGarrison?.[u.index]) {
          // Garrison heading stored via optional field if present
          (isl.initialGarrison[u.index] as any).heading = rad;
        } else if (u.kind === 'airfield') {
          if (u.isLegacyAirfield && isl.airfield) isl.airfield.heading = rad;
          else if (isl.airfields?.[u.index]) isl.airfields[u.index].heading = rad;
        }
      }
    }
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
    this.showSelectedRangeArc();
    return true;
  }

  public rotateSelectedUnit(deltaDeg: number): boolean {
    const base = this.selectedUnit
      ? THREE.MathUtils.radToDeg(this.selectedUnit.heading)
      : this.brush.placementHeadingDeg;
    return this.setSelectedUnitHeadingDeg(base + deltaDeg);
  }

  private findHoverableUnitAt(
    x: number,
    z: number
  ): {
    x: number;
    z: number;
    radius: number;
    color: number;
    selectable?: SelectedSandboxUnit;
  } | null {
    const tool = this.brush.tool;
    const eraseTgt = this.brush.eraseTarget;
    const filter = (kind: 'battery' | 'airfield' | 'capture_point' | 'bunker' | 'garrison' | 'preset_ship' | 'island') => {
      if (tool === 'erase') {
        if (eraseTgt === 'all_units') return kind !== 'island';
        return eraseTgt === kind;
      }
      if (tool === 'island') return kind === 'island';
      if (tool === 'battery') return kind === 'battery';
      if (tool === 'airfield') return kind === 'airfield';
      if (tool === 'capture_point') return kind === 'capture_point';
      if (tool === 'fortification') return this.brush.fortType !== 'trench' && kind === 'bunker';
      if (tool === 'garrison') return kind === 'garrison';
      if (tool === 'preset_ship') return kind === 'preset_ship';
      return false;
    };

    let best: {
      x: number;
      z: number;
      radius: number;
      color: number;
      dist: number;
      selectable?: SelectedSandboxUnit;
    } | null = null;
    const check = (
      ux: number,
      uz: number,
      pickR: number,
      ringR: number,
      color: number,
      selectable?: SelectedSandboxUnit
    ) => {
      const d = Math.hypot(x - ux, z - uz);
      if (d <= pickR && (!best || d < best.dist)) {
        best = { x: ux, z: uz, radius: ringR, color, dist: d, selectable };
      }
    };

    for (const isl of this.map.islands) {
      if (filter('battery')) {
        isl.coastalBatteries.forEach((b, idx) => {
          const arc = getLandUnitRangeAndArc('coastal_battery', { modelId: b.modelId, caliberMm: b.caliberMm });
          const heading = b.heading ?? Math.atan2(b.x - isl.x, b.z - isl.z);
          check(b.x, b.z, 54, 42, 0xfef08a, {
            kind: 'battery',
            id: b.id,
            islandId: isl.id,
            index: idx,
            label: b.label,
            detailText: `${b.caliberMm}mm · 射程 ${arc.range}m · ${arc.yawHalfArcDeg < 180 ? `射界 ±${arc.yawHalfArcDeg}°` : '360°'}`,
            x: b.x,
            z: b.z,
            heading,
            range: arc.range,
            yawHalfArcDeg: arc.yawHalfArcDeg,
          });
        });
      }
      if (filter('airfield')) {
        if (isl.airfield) {
          const afPlanes = getLoadoutTotalCount(isl.airfield.aircraftLoadout) || (isl.airfield.fighterReserve + isl.airfield.aircraftReserve + (isl.airfield.torpBomberReserve ?? 0));
          check(isl.airfield.x, isl.airfield.z, 118, 108, 0x38bdf8, {
            kind: 'airfield',
            id: isl.airfield.id,
            islandId: isl.id,
            index: 0,
            isLegacyAirfield: true,
            label: isl.airfield.label,
            detailText: `机库 ${afPlanes}/${isl.airfield.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY} 架`,
            x: isl.airfield.x,
            z: isl.airfield.z,
            heading: isl.airfield.heading ?? 0,
            range: 3600,
            yawHalfArcDeg: 180,
          });
        }
        (isl.airfields ?? []).forEach((af, idx) => {
          const afPlanes = getLoadoutTotalCount(af.aircraftLoadout) || (af.fighterReserve + af.aircraftReserve + (af.torpBomberReserve ?? 0));
          check(af.x, af.z, 118, 108, 0x38bdf8, {
            kind: 'airfield',
            id: af.id,
            islandId: isl.id,
            index: idx,
            label: af.label,
            detailText: `机库 ${afPlanes}/${af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY} 架`,
            x: af.x,
            z: af.z,
            heading: af.heading ?? 0,
            range: 3600,
            yawHalfArcDeg: 180,
          });
        });
      }
      if (filter('capture_point')) {
        (isl.capturePoints ?? []).forEach((cp, idx) => {
          const ownLbl = cp.initialOwner === 'teamA' ? '红方' : cp.initialOwner === 'teamB' ? '蓝方' : '中立';
          check(cp.x, cp.z, Math.max(70, cp.radius * 0.48), Math.max(56, cp.radius * 0.42), 0xfacc15, {
            kind: 'capture_point',
            id: cp.id,
            islandId: isl.id,
            index: idx,
            label: `据点 [${cp.code}]`,
            detailText: `${ownLbl} · 占领半径 ${cp.radius}m`,
            x: cp.x,
            z: cp.z,
            heading: 0,
            range: cp.radius,
            yawHalfArcDeg: 180,
          });
        });
      }
      if (filter('bunker')) {
        (isl.fortifications ?? []).forEach((f, idx) => {
          if (f.type === 'trench') return;
          const arc = getLandUnitRangeAndArc(f.type, { modelId: f.modelId });
          check(f.x, f.z, 46, 32, 0xfde68a, {
            kind: 'fort',
            id: f.id,
            islandId: isl.id,
            index: idx,
            label: f.label,
            detailText: `射程 ${arc.range}m · ${arc.yawHalfArcDeg < 180 ? `射界 ±${arc.yawHalfArcDeg}°` : '360°'}`,
            x: f.x,
            z: f.z,
            heading: f.heading ?? 0,
            range: arc.range,
            yawHalfArcDeg: arc.yawHalfArcDeg,
          });
        });
      }
      if (filter('garrison')) {
        (isl.initialGarrison ?? []).forEach((g, idx) => {
          const arc = getLandUnitRangeAndArc(g.type, {
            modelId: g.modelId,
            weapon: g.weapon,
          });
          check(g.x, g.z, 44, 30, 0x86efac, {
            kind: 'garrison',
            islandId: isl.id,
            index: idx,
            label: g.label,
            detailText: `射程 ${arc.range}m`,
            x: g.x,
            z: g.z,
            heading: (g as any).heading ?? 0,
            range: arc.range,
            yawHalfArcDeg: arc.yawHalfArcDeg,
          });
        });
      }
      if (filter('island')) {
        const d = Math.hypot(x - isl.x, z - isl.z);
        const onThisIsland = this.terrain.getTerrainHeight(x, z) >= 0.5 && d <= isl.avoidRadius * 1.15;
        const pickR = onThisIsland ? isl.avoidRadius * 1.15 : Math.max(160, isl.avoidRadius * 0.65);
        check(isl.x, isl.z, pickR, Math.max(180, isl.avoidRadius * 0.78), tool === 'erase' ? 0xf87171 : 0x4ade80);
      }
    }
    if (filter('preset_ship')) {
      (this.map.presetShips ?? []).forEach((ps, idx) => {
        const meta = SHIP_CATALOG.find((s) => s.classId === ps.classId);
        check(ps.x, ps.z, 115, 86, 0x67e8f9, {
          kind: 'preset_ship',
          index: idx,
          label: meta?.nameCn ?? ps.classId,
          x: ps.x,
          z: ps.z,
          heading: ps.heading,
          range: getShipDisplayRange(ps.classId),
          yawHalfArcDeg: 180,
        });
      });
    }
    return best;
  }

  public updateCursor(worldPos: THREE.Vector3 | null): void {
    this.lastCursorWorldPos = worldPos ? worldPos.clone() : null;
    if (!this.active || !worldPos) {
      this.cursorRing.visible = false;
      this.eraserRingGroup.visible = false;
      this.hoverHighlightGroup.visible = false;
      if (!this.selectedUnit) this.rangeArcOverlay.hide();
      this.clearContourPreview();
      return;
    }

    if (this.isTrenchBrushEraserActive()) {
      this.cursorRing.visible = false;
      this.hoverHighlightGroup.visible = false;
      this.rangeArcOverlay.hide();
      this.clearContourPreview();
      this.updateEraserRing(worldPos.x, worldPos.z);
      return;
    }

    this.eraserRingGroup.visible = false;
    const y = Math.max(1.2, this.terrain.getTerrainHeight(worldPos.x, worldPos.z) + 2.5);
    this.cursorRing.visible = true;
    this.cursorRing.position.set(worldPos.x, y, worldPos.z);

    let scale = 1.6;
    let color = 0x38bdf8;
    if (this.brush.tool === 'island') {
      scale = this.brush.islandRadius / 30;
      color = 0x4ade80;
    } else if (this.brush.tool === 'capture_point') {
      scale = this.brush.captureRadius / 30;
      color = 0xfacc15;
    } else if (this.brush.tool === 'spawn_red') {
      scale = 3.2;
      color = 0xff6b4a;
    } else if (this.brush.tool === 'spawn_blue') {
      scale = 3.2;
      color = 0x38bdf8;
    } else if (this.isBoxEraseActive()) {
      scale = 1.15;
      color = 0xef4444;
    } else if (this.isContourModeActive() || this.isFreehandTrenchMode()) {
      scale = 0.85;
      color = this.brush.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;
    }

    const hovered = this.findHoverableUnitAt(worldPos.x, worldPos.z);
    if (hovered) {
      const hy = Math.max(1.5, this.terrain.getTerrainHeight(hovered.x, hovered.z) + 2.8);
      this.hoverHighlightGroup.visible = true;
      this.hoverHighlightGroup.position.set(hovered.x, hy, hovered.z);
      const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.06;
      this.hoverHighlightGroup.scale.setScalar(hovered.radius * pulse);
      const hlColor = this.brush.tool === 'erase' ? 0xf87171 : hovered.color;
      (this.hoverOuterRing.material as THREE.MeshBasicMaterial).color.setHex(hlColor);
      (this.hoverInnerDisc.material as THREE.MeshBasicMaterial).color.setHex(hlColor);
      color = hlColor;
      scale *= 1.08;
      (this.cursorRing.material as THREE.MeshBasicMaterial).opacity = 0.96;
    } else {
      this.hoverHighlightGroup.visible = false;
      (this.cursorRing.material as THREE.MeshBasicMaterial).opacity = 0.78;
    }

    // Live firing-arc / range visualizer: selected unit > hovered unit > placement brush preview
    if (this.selectedUnit) {
      this.showSelectedRangeArc();
    } else if (hovered?.selectable && this.brush.tool !== 'erase') {
      const u = hovered.selectable;
      this.rangeArcOverlay.show({
        x: u.x,
        y: Math.max(0.5, this.terrain.getTerrainHeight(u.x, u.z)),
        z: u.z,
        heading: u.heading,
        range: u.range,
        yawHalfArcDeg: u.yawHalfArcDeg,
        colorHex: u.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    } else if (this.brush.tool === 'battery') {
      const arc = getLandUnitRangeAndArc('coastal_battery', { modelId: this.brush.batteryModelId });
      this.rangeArcOverlay.show({
        x: worldPos.x,
        y: Math.max(0.5, y - 2.5),
        z: worldPos.z,
        heading: THREE.MathUtils.degToRad(this.brush.placementHeadingDeg),
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    } else if (this.brush.tool === 'fortification' && this.brush.fortType !== 'trench' && this.brush.fortPlaceMode !== 'contour') {
      const arc = getLandUnitRangeAndArc(this.brush.fortType, { modelId: this.brush.aaModelId });
      this.rangeArcOverlay.show({
        x: worldPos.x,
        y: Math.max(0.5, y - 2.5),
        z: worldPos.z,
        heading: THREE.MathUtils.degToRad(this.brush.placementHeadingDeg),
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    } else if (this.brush.tool === 'garrison') {
      const arc = getLandUnitRangeAndArc(this.brush.groundType, {
        modelId: this.brush.groundType === 'tank' ? this.brush.tankModelId : this.brush.artModelId,
        weapon: this.brush.infantryWeapon,
      });
      this.rangeArcOverlay.show({
        x: worldPos.x,
        y: Math.max(0.5, y - 2.5),
        z: worldPos.z,
        heading: THREE.MathUtils.degToRad(this.brush.placementHeadingDeg),
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: 0x38bdf8,
      });
    } else if (this.brush.tool === 'preset_ship') {
      this.rangeArcOverlay.show({
        x: worldPos.x,
        y: 1.0,
        z: worldPos.z,
        heading: THREE.MathUtils.degToRad(this.brush.placementHeadingDeg),
        range: getShipDisplayRange(this.brush.presetShipClassId),
        yawHalfArcDeg: 180,
        colorHex: 0x38bdf8,
      });
    } else {
      this.rangeArcOverlay.hide();
    }

    this.cursorRing.scale.setScalar(scale);
    (this.cursorRing.material as THREE.MeshBasicMaterial).color.setHex(color);

    if (this.isContourModeActive()) {
      this.refreshContourPreview(worldPos.x, worldPos.z);
    } else if (this.contourPreviewGroup.visible) {
      this.clearContourPreview();
    }

    // Live rubber-band preview when user is placing multi-click control points for a freehand trench
    if (this.isFreehandTrenchMode() && !this.isFreehandDragging && this.freehandDraftWaypoints.length > 0) {
      if (this.terrain.getTerrainHeight(worldPos.x, worldPos.z) >= 0.8) {
        this.renderFreehandPreview([...this.freehandDraftWaypoints, { x: worldPos.x, z: worldPos.z }]);
      }
    }
  }

  public rebuildSpawnMarkers(): void {
    // Keep cursorRing at index 0, rebuild all other spawn/beach preview markers
    while (this.overlayGroup.children.length > 1) {
      this.overlayGroup.remove(this.overlayGroup.children.pop()!);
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

    // Always render both faction deployment zone boxes centered on spawn points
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
          opacity: 0.11,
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

    // Render persistent preset ships placed on the map
    this.presetShipMeshes = [];
    if (this.map.presetShips && this.map.presetShips.length > 0) {
      for (const ps of this.map.presetShips) {
        const col = ps.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;
        const meta = SHIP_CATALOG.find((m) => m.classId === ps.classId);
        const len = meta?.category === 'BB' || meta?.category === 'CV' ? 210 : meta?.category === 'CA' || meta?.category === 'CL' ? 165 : 115;
        const beam = len * 0.16;
        const g = new THREE.Group();
        g.position.set(ps.x, 4, ps.z);
        g.rotation.y = ps.heading;
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(beam, 12, len),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
        );
        hull.position.y = 6;
        g.add(hull);
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(beam * 0.9, 44, 6),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        arrow.rotation.x = Math.PI / 2;
        arrow.position.set(0, 8, len * 0.5 + 24);
        g.add(arrow);
        this.presetShipMeshes.push(g);
        this.overlayGroup.add(g);
      }
    }
  }

  private findOrCreateHostIsland(x: number, z: number): IslandSpec {
    let best: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.map.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < bestD) {
        bestD = d;
        best = isl;
      }
    }
    if (best && bestD < best.avoidRadius * 1.35) {
      return best;
    }

    // Create a fresh island automatically beneath placed land structure!
    const created: IslandSpec = {
      id: `sb-isl-${this.nextItemId++}`,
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

  /**
   * Executes a left-click placement or deletion at world (x, z). Returns a status message for toast/log.
   */
  public applyClick(worldPos: THREE.Vector3, shiftKey = false): string {
    this.lastClickMutated = true;
    const x = Math.round(worldPos.x);
    const z = Math.round(worldPos.z);
    const b = this.brush;

    // Clicking on ANY hover-highlighted existing unit selects it immediately (exact same radius as hover highlight -> never overlaps!)
    if (
      b.tool !== 'erase' &&
      b.tool !== 'island' &&
      b.tool !== 'spawn_red' &&
      b.tool !== 'spawn_blue' &&
      !this.isFreehandTrenchMode() &&
      !this.isContourModeActive()
    ) {
      const hitUnit = this.findHoverableUnitAt(x, z);
      if (hitUnit?.selectable) {
        this.lastClickMutated = false;
        this.selectedUnit = hitUnit.selectable;
        this.brush.placementHeadingDeg = Math.round(((THREE.MathUtils.radToDeg(hitUnit.selectable.heading) % 360) + 360) % 360);
        this.showSelectedRangeArc();
        const detail =
          hitUnit.selectable.detailText ??
          (hitUnit.selectable.yawHalfArcDeg < 180
            ? `射程 ${hitUnit.selectable.range}m · 射界 ±${hitUnit.selectable.yawHalfArcDeg}°`
            : `射程 ${hitUnit.selectable.range}m`);
        return `${hitUnit.selectable.label} · ${detail}`;
      }
    }

    if (b.tool === 'spawn_red') {
      const w = Math.max(600, Math.round(b.spawnDeployWidthA || DEFAULT_DEPLOY_SIZE.width));
      const d = Math.max(600, Math.round(b.spawnDeployDepthA || DEFAULT_DEPLOY_SIZE.depth));
      const cand = makeDeployZoneFromCenter(x, z, w, d);
      const other = this.getDeployZones().teamB;
      if (doDeployZonesOverlap(cand, other)) {
        return '部署区域不可重叠';
      }
      if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
      this.pushUndoSnapshot();
      this.map.fleetSpawns.teamA = { x, z, heading: 0, deployWidth: w, deployDepth: d };
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `已设置红方出生点 (${x}, ${z})`;
    }

    if (b.tool === 'spawn_blue') {
      const w = Math.max(600, Math.round(b.spawnDeployWidthB || DEFAULT_DEPLOY_SIZE.width));
      const d = Math.max(600, Math.round(b.spawnDeployDepthB || DEFAULT_DEPLOY_SIZE.depth));
      const cand = makeDeployZoneFromCenter(x, z, w, d);
      const other = this.getDeployZones().teamA;
      if (doDeployZonesOverlap(cand, other)) {
        return '部署区域不可重叠';
      }
      if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
      this.pushUndoSnapshot();
      this.map.fleetSpawns.teamB = { x, z, heading: Math.PI, deployWidth: w, deployDepth: d };
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `已设置蓝方出生点 (${x}, ${z})`;
    }

    if (b.tool === 'preset_ship') {
      if (this.terrain.getTerrainHeight(x, z) >= 0.5) {
        return '预设舰船需放置在海域';
      }
      if (!this.map.presetShips) this.map.presetShips = [];
      this.pushUndoSnapshot();
      const meta = SHIP_CATALOG.find((s) => s.classId === b.presetShipClassId);
      const heading = THREE.MathUtils.degToRad(b.placementHeadingDeg);
      const idx = this.map.presetShips.length;
      this.map.presetShips.push({
        id: `ps-${this.nextItemId++}`,
        fleet: b.fleet,
        classId: b.presetShipClassId,
        x,
        z,
        heading,
      });
      this.selectedUnit = {
        kind: 'preset_ship',
        index: idx,
        label: meta?.nameCn ?? b.presetShipClassId,
        x,
        z,
        heading,
        range: getShipDisplayRange(b.presetShipClassId),
        yawHalfArcDeg: 180,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `已放置${b.fleet === 'teamA' ? '红方' : '蓝方'}预设舰船：${meta?.nameCn ?? b.presetShipClassId}`;
    }

    if (b.tool === 'island') {
      // Check if clicking near an existing island to select it & sculpt an additional peak onto it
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
          id: `sb-isl-${this.nextItemId++}`,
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
      // 1. Dedicated Trench Circular Brush mode: strictly erases trenches inside circle (never nearby other units!)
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

      // 2. Filtered Click Erase (strictly matches `b.eraseTarget` and picks the closest item within tight radius)
      const beforeEraseSnap = JSON.stringify(this.map);
      const removed = this.eraseNearestMatchingAt(x, z, b.eraseTarget);
      if (removed) {
        this.pushUndoSnapshot(beforeEraseSnap);
        this.selectedUnit = null;
        this.rangeArcOverlay.hide();
        this.saveMap();
        this.rebuildSpawnMarkers();
        return `已删除 ${removed}`;
      }
      return '点击位置没有匹配的单位';
    }

    // Freehand / contour trench tools require existing land terrain (do not auto-spawn islands on water)
    if (b.tool === 'fortification' && (b.fortType === 'trench' || b.fortPlaceMode === 'contour')) {
      if (this.terrain.getTerrainHeight(x, z) < 0.8) {
        return b.fortPlaceMode === 'contour' ? '请在岛屿山坡上点击生成等高线工事' : '战壕需绘制在陆地上';
      }
      if (b.fortType === 'trench' && b.fortPlaceMode === 'freehand') {
        return this.addFreehandControlPoint(worldPos);
      }
    }

    // All remaining tools live on an island (auto-creates a host island if clicked on open water!)
    const beforePlaceSnap = JSON.stringify(this.map);
    const isl = this.findOrCreateHostIsland(x, z);
    this.map.isAmphibious = true;

    if (b.tool === 'battery') {
      this.pushUndoSnapshot(beforePlaceSnap);
      const cbSpec = COASTAL_BATTERY_CATALOG[b.batteryModelId] ?? COASTAL_BATTERY_CATALOG.de_m272_150;
      const label = `${b.fleet === 'teamA' ? '红方' : '蓝方'} ${cbSpec.nameCn}`;
      const heading = THREE.MathUtils.degToRad(b.placementHeadingDeg);
      const idx = isl.coastalBatteries.length;
      const newId = `sb-cb-${this.nextItemId++}`;
      isl.coastalBatteries.push({
        id: newId,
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
      this.selectedUnit = {
        kind: 'battery',
        id: newId,
        islandId: isl.id,
        index: idx,
        label,
        detailText: `${cbSpec.caliberMm}mm · 射程 ${cbSpec.range}m · ${cbSpec.yawHalfArcDeg < 180 ? `射界 ±${cbSpec.yawHalfArcDeg}°` : '360°'}`,
        x,
        z,
        heading,
        range: cbSpec.range,
        yawHalfArcDeg: cbSpec.yawHalfArcDeg,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      return `已放置 ${label}（射程 ${cbSpec.range}m · $${cbSpec.cost}）`;
    }

    if (b.tool === 'airfield') {
      this.pushUndoSnapshot(beforePlaceSnap);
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
      const totalPlanes = getLoadoutTotalCount(clampedLoadout);
      const afSpec: AirfieldSpec = {
        id: `sb-af-${this.nextItemId++}`,
        label: `${b.fleet === 'teamA' ? '红方' : '蓝方'}机场 #${isl.airfields.length + (isl.airfield ? 2 : 1)}`,
        x,
        z,
        heading: 0.25,
        length: 310,
        hangarCapacity: cap,
        aircraftLoadout: clampedLoadout,
        aircraftReserve: dCnt,
        torpBomberReserve: tCnt,
        fighterReserve: fCnt,
        fleet: b.fleet,
      };
      const afIdx = isl.airfields.length;
      isl.airfields.push(afSpec);
      this.selectedUnit = {
        kind: 'airfield',
        id: afSpec.id,
        islandId: isl.id,
        index: afIdx,
        label: afSpec.label,
        detailText: `机库 ${totalPlanes}/${cap} 架`,
        x,
        z,
        heading: afSpec.heading,
        range: 3600,
        yawHalfArcDeg: 180,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      return `已放置 ${afSpec.label}（机库 ${totalPlanes}/${cap} 架）`;
    }

    if (b.tool === 'capture_point') {
      this.pushUndoSnapshot(beforePlaceSnap);
      const totalCPs = this.map.islands.reduce((sum, i) => sum + (i.capturePoints?.length ?? 0), 0);
      const code = String.fromCharCode(65 + (totalCPs % 26));
      const cpIdx = isl.capturePoints.length;
      const newCpId = `sb-cp-${this.nextItemId++}`;
      isl.capturePoints.push({
        id: newCpId,
        code,
        name: `战略据点 ${code}`,
        x,
        z,
        radius: b.captureRadius,
        initialOwner: b.captureOwner,
      });
      const ownLbl = b.captureOwner === 'teamA' ? '红方' : b.captureOwner === 'teamB' ? '蓝方' : '中立';
      this.selectedUnit = {
        kind: 'capture_point',
        id: newCpId,
        islandId: isl.id,
        index: cpIdx,
        label: `据点 [${code}]`,
        detailText: `${ownLbl} · 占领半径 ${b.captureRadius}m`,
        x,
        z,
        heading: 0,
        range: b.captureRadius,
        yawHalfArcDeg: 180,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      return `🚩 已放置夺旗据点 [${code}]（半径 ${b.captureRadius}m）`;
    }

    if (b.tool === 'fortification') {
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

      if (b.fortPlaceMode === 'contour') {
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
              id: `sb-tl-${this.nextItemId++}`,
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
          return '当前位置未提取到有效等高线点位';
        }
        this.pushUndoSnapshot(beforePlaceSnap);

        for (const pt of res.points) {
          isl.fortifications.push({
            id: `sb-ft-${this.nextItemId++}`,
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
        this.saveMap();
        this.lastContourResult = null;
        this.lastContourKey = '';
        this.refreshContourPreview(x, z, true);
        return `已沿等高线布设 ${res.points.length} 处${baseName}`;
      }

      if (b.fortType === 'trench') {
        return this.addFreehandControlPoint(worldPos);
      }

      this.pushUndoSnapshot(beforePlaceSnap);
      const heading = THREE.MathUtils.degToRad(b.placementHeadingDeg);
      const idx = isl.fortifications.length;
      const newFtId = `sb-ft-${this.nextItemId++}`;
      isl.fortifications.push({
        id: newFtId,
        label: baseName,
        type: b.fortType,
        modelId: b.fortType === 'aa_fort' ? b.aaModelId : undefined,
        x,
        z,
        heading,
        length: 72,
        fleet: b.fleet,
      });
      const arc = getLandUnitRangeAndArc(b.fortType, { modelId: b.aaModelId });
      this.selectedUnit = {
        kind: 'fort',
        id: newFtId,
        islandId: isl.id,
        index: idx,
        label: baseName,
        detailText: `射程 ${arc.range}m · ${arc.yawHalfArcDeg < 180 ? `射界 ±${arc.yawHalfArcDeg}°` : '360°'}`,
        x,
        z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      return `已放置 ${baseName}`;
    }

    if (b.tool === 'garrison') {
      this.pushUndoSnapshot(beforePlaceSnap);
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
      const heading = THREE.MathUtils.degToRad(b.placementHeadingDeg);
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
        label,
        fleet: b.fleet,
      });
      const arc = getLandUnitRangeAndArc(b.groundType, {
        modelId: b.groundType === 'tank' ? b.tankModelId : b.artModelId,
        weapon: b.infantryWeapon,
      });
      this.selectedUnit = {
        kind: 'garrison',
        islandId: isl.id,
        index: idx,
        label,
        x,
        z,
        heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
      };
      this.showSelectedRangeArc();
      this.saveMap();
      return `已部署 ${label}`;
    }

    return '';
  }

  /**
   * Strictly deletes ONLY the single closest item matching `target` within a tight click radius.
   * Never accidentally deletes islands unless `target === 'island'`, and never grabs distant unrelated units.
   */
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
    return `岛屿 ${islCnt} · 岸炮 ${cbCnt} · 机场 ${afCnt} · 据点 ${cpCnt} · 碉堡 ${bunkerCnt} · 战壕 ${trenchMeters}m · 陆军 ${guCnt}`;
  }
}
