import * as THREE from 'three';
import {
  FleetSide,
  GroundUnitType,
  InfantryWeaponType,
  ShipClassId,
} from '../types';
import { SHIP_CATALOG, createShipConfig } from '../config/ships';
import { AMPHIBIOUS_SHIP_CATALOG, AmphibiousShipClassId } from '../config/amphibiousUnits';
import {
  DeployableLandKind,
  SideDeploymentPlan,
  getSidePlanCost,
} from '../config/economy';
import {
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
  buildInfantrySquadModel,
  buildPillboxModel,
  buildTankModel,
  buildTrenchModel,
} from '../models/LandUnitModelBuilder';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import { RangeArcOverlay, getLandUnitRangeAndArc, getShipDisplayRange } from '../scene/RangeArcOverlay';
import { DeployZoneBox, isInsideDeploymentZone } from '../services/StorageManager';
import { NAVAL_FORMATIONS, NavalFormationId } from '../sandbox/SandboxEntityRegistry';
import { buildSandboxPresetShipModel } from '../sandbox/SandboxVisuals';

export type EcoPendingBuySpec =
  | { kind: 'ship'; classId: ShipClassId; label: string; cost: number }
  | { kind: 'amphib_ship'; classId: AmphibiousShipClassId; label: string; cost: number }
  | {
      kind: 'land';
      landKind: DeployableLandKind;
      modelId?: string;
      weapon?: InfantryWeaponType;
      caliberMm?: number;
      label: string;
      cost: number;
    };

export interface DeployPlacementSlot {
  x: number;
  y: number;
  z: number;
  heading: number;
  valid: boolean;
  reason?: string;
}

export interface DeploymentCommitResult {
  committed: boolean;
  slots: DeployPlacementSlot[];
  reason?: string;
}

export interface DeploymentMoveResult {
  moved: boolean;
  reverted: boolean;
  reason?: string;
}

interface DeployedUnitSummary {
  id: string;
  kind: 'ship' | 'amphib_ship' | 'land';
  label: string;
  iconSvg: string;
  x: number;
  y: number;
  z: number;
  heading: number;
  cost: number;
  isPreset?: boolean;
  footprintRadius: number;
  iconHeight: number;
  infoRows: Array<{ label: string; value: string }>;
}

const ICONS = {
  ship: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 16l3-6h12l3 6-2 3H5l-2-3z"/><path d="M9 10V6h6v4"/></svg>`,
  amphib: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 16l2.5-6h15L22 16l-2 3H4l-2-3z"/><path d="M7 10V7h10v3"/><path d="M5 16h14"/></svg>`,
  tank: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="12" width="16" height="6" rx="2"/><path d="M8 12V8h7v4"/><path d="M15 9.5h6"/></svg>`,
  gun: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="14" r="5"/><path d="M14 11l6-5"/><path d="M5 19h14"/></svg>`,
  infantry: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="7" r="3"/><path d="M6 20v-4a6 6 0 0 1 12 0v4"/></svg>`,
  airfield: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M4 11l8-3 8 3M8 19l4-2 4 2"/></svg>`,
  fort: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 18V9l4-3h8l4 3v9H4z"/><path d="M9 13h6"/></svg>`,
};

function disposeTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

function tintAsGhost(root: THREE.Object3D, valid: boolean): void {
  const hex = valid ? 0x34d399 : 0xef4444;
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: valid ? 0.56 : 0.62,
      depthWrite: false,
    });
  });
}

function buildAirfieldMiniModel(): THREE.Group {
  const g = new THREE.Group();
  const rw = new THREE.Mesh(
    new THREE.BoxGeometry(34, 1.4, 260),
    new THREE.MeshStandardMaterial({ color: 0x3f4348, roughness: 0.9 })
  );
  g.add(rw);
  for (const hz of [-42, 34]) {
    const hg = new THREE.Mesh(
      new THREE.BoxGeometry(22, 9, 30),
      new THREE.MeshStandardMaterial({ color: 0x5c6358, roughness: 0.8 })
    );
    hg.position.set(32, 4.5, hz);
    g.add(hg);
  }
  const tw = new THREE.Mesh(
    new THREE.BoxGeometry(8, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x646b60, roughness: 0.8 })
  );
  tw.position.set(30, 8, -4);
  g.add(tw);
  return g;
}

/**
 * Pre-Battle Deployment Visual & Interaction Controller:
 * Brings Sandbox Map Editor's direct 3D manipulation UX into pre-battle deployment:
 * - Translucent 3D ghost preview + read-only weapon range/arc preview
 * - Left-press-drag to set initial heading, naval formation deploy & mobile land line-deploy
 * - Strict deploy-zone, budget, terrain/depth/reef & overlap validation
 * - 2D tactical icons, 4-corner selection brackets, 3D interactive heading handle,
 *   drag-to-relocate, and compact floating action bar (Info drawer + Full Refund).
 */
export class DeploymentController {
  private scene: THREE.Scene;
  private terrain: IslandTerrainManager;
  private rangeArc: RangeArcOverlay;

  private root = new THREE.Group();
  private modelsGroup = new THREE.Group();
  private ghostGroup = new THREE.Group();
  private bracketGroup = new THREE.Group();
  private handleGroup = new THREE.Group();
  private handleShaftMat!: THREE.MeshBasicMaterial;
  private handleKnobMat!: THREE.MeshBasicMaterial;
  private handleTipWorld = new THREE.Vector3();
  private handleActive = false;

  // DOM overlay layers (z-index 4..8, strictly below #hud-root z-index: 10)
  private iconsLayer: HTMLDivElement;
  private floatingBar: HTMLDivElement;
  private detailDrawer: HTMLDivElement;
  private hintPill: HTMLDivElement;
  private iconElements = new Map<string, HTMLButtonElement>();
  private detailOpenForId: string | null = null;

  // Interactive state
  public active = false;
  public formationId: NavalFormationId = 'single';
  public defaultHeading = Math.PI * 0.5;
  private ghostCacheKey = '';
  private ghostCacheValid = true;
  private ghostModels: THREE.Group[] = [];

  // Placement drag state
  public placementDragging = false;
  private placementAnchor = new THREE.Vector3();
  private placementCurrent = new THREE.Vector3();
  private placementSlots: DeployPlacementSlot[] = [];

  // Existing unit move/rotate drag state
  public entityMovingId: string | null = null;
  private entityMoveOrig: { x: number; z: number } | null = null;
  private entityMoveValid = true;
  private entityMoveReason = '';
  public handleDraggingId: string | null = null;

  // Callbacks wired by main.ts
  private onSelectUnit: (id: string) => void;
  private onRefundUnit: (id: string) => void;

  constructor(
    scene: THREE.Scene,
    terrain: IslandTerrainManager,
    rangeArc: RangeArcOverlay,
    callbacks: {
      onSelectUnit: (id: string) => void;
      onRefundUnit: (id: string) => void;
    }
  ) {
    this.scene = scene;
    this.terrain = terrain;
    this.rangeArc = rangeArc;
    this.onSelectUnit = callbacks.onSelectUnit;
    this.onRefundUnit = callbacks.onRefundUnit;

    this.root.add(this.modelsGroup, this.ghostGroup, this.bracketGroup, this.handleGroup);
    this.root.visible = false;
    this.scene.add(this.root);
    this.buildHeadingHandle();

    // Create lightweight overlay DOM nodes
    this.iconsLayer = document.createElement('div');
    this.iconsLayer.id = 'dep-tactical-icons-layer';
    this.iconsLayer.className = 'dep-icons-layer';
    document.body.appendChild(this.iconsLayer);

    this.floatingBar = document.createElement('div');
    this.floatingBar.id = 'dep-floating-bar';
    this.floatingBar.className = 'dep-floating-bar';
    this.floatingBar.style.display = 'none';
    document.body.appendChild(this.floatingBar);

    this.detailDrawer = document.createElement('div');
    this.detailDrawer.id = 'dep-detail-drawer';
    this.detailDrawer.className = 'dep-detail-drawer';
    this.detailDrawer.style.display = 'none';
    document.body.appendChild(this.detailDrawer);

    this.hintPill = document.createElement('div');
    this.hintPill.id = 'dep-hint-pill';
    this.hintPill.className = 'dep-hint-pill';
    this.hintPill.style.display = 'none';
    document.body.appendChild(this.hintPill);
  }

  private buildHeadingHandle(): void {
    this.handleShaftMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
    });
    this.handleKnobMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.96,
      depthTest: false,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1, 8), this.handleShaftMat);
    shaft.name = 'shaft';
    shaft.rotation.x = Math.PI / 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(8.5, 22, 10), this.handleShaftMat);
    cone.name = 'cone';
    cone.rotation.x = Math.PI / 2;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(9.5, 12, 10), this.handleKnobMat);
    knob.name = 'knob';
    this.handleGroup.add(shaft, cone, knob);
    this.handleGroup.renderOrder = 25;
    this.handleGroup.visible = false;
  }

  public setActive(active: boolean, fleet: FleetSide = 'teamA'): void {
    this.active = active;
    this.root.visible = active;
    this.defaultHeading = fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5;
    if (!active) {
      this.clearGhost();
      this.clearDeployedModels();
      this.bracketGroup.visible = false;
      this.handleGroup.visible = false;
      this.handleActive = false;
      this.placementDragging = false;
      this.entityMovingId = null;
      this.handleDraggingId = null;
      this.detailOpenForId = null;
      this.iconsLayer.innerHTML = '';
      this.iconElements.clear();
      this.floatingBar.style.display = 'none';
      this.detailDrawer.style.display = 'none';
      this.hintPill.style.display = 'none';
      this.rangeArc.hide();
    }
  }

  public clearGhost(): void {
    while (this.ghostGroup.children.length > 0) {
      const c = this.ghostGroup.children.pop()!;
      this.ghostGroup.remove(c);
      disposeTree(c);
    }
    this.ghostModels = [];
    this.ghostCacheKey = '';
    this.placementSlots = [];
    this.hintPill.style.display = 'none';
  }

  private clearDeployedModels(): void {
    while (this.modelsGroup.children.length > 0) {
      const c = this.modelsGroup.children.pop()!;
      this.modelsGroup.remove(c);
      disposeTree(c);
    }
  }

  public showCursorHint(clientX: number, clientY: number, text: string | null, invalid = false): void {
    if (!text || !this.active) {
      this.hintPill.style.display = 'none';
      return;
    }
    this.hintPill.textContent = text;
    this.hintPill.classList.toggle('invalid', invalid);
    this.hintPill.style.display = 'block';
    this.hintPill.style.left = `${Math.min(window.innerWidth - 220, clientX + 16)}px`;
    this.hintPill.style.top = `${Math.max(16, clientY - 34)}px`;
  }

  private buildUnitModel(pending: EcoPendingBuySpec, fleet: FleetSide): THREE.Group {
    if (pending.kind === 'ship') {
      return buildSandboxPresetShipModel(pending.classId, fleet);
    }
    if (pending.kind === 'amphib_ship') {
      const spec = AMPHIBIOUS_SHIP_CATALOG[pending.classId];
      return buildAmphibiousShipModel(spec, fleet).group;
    }
    const lk = pending.landKind;
    if (lk === 'tank') {
      return buildTankModel(resolveTankModel(pending.modelId, fleet), fleet).group;
    }
    if (lk === 'artillery') {
      return buildArtilleryModel(resolveArtilleryModel(pending.modelId, fleet), fleet).group;
    }
    if (lk === 'infantry') {
      return buildInfantrySquadModel(fleet, pending.weapon ?? 'mg');
    }
    if (lk === 'coastal_battery') {
      return buildHistoricalCoastalBatteryModel(
        resolveCoastalBatteryModel(pending.modelId, pending.caliberMm, fleet),
        fleet
      ).group;
    }
    if (lk === 'aa_fort') {
      return buildAAGunFortModel(resolveAAGunModel(pending.modelId, fleet), fleet).group;
    }
    if (lk === 'pillbox') return buildPillboxModel(fleet).group;
    if (lk === 'at_bunker') return buildATBunkerModel(fleet).group;
    if (lk === 'airfield') return buildAirfieldMiniModel();
    return buildTrenchModel(64, fleet).group;
  }

  /**
   * Rebuilds real 3D models for all units in `plan` + selection bracket + 3D heading handle + read-only range arc.
   */
  public syncDeployedVisuals(
    plan: SideDeploymentPlan,
    fleet: FleetSide,
    selectedId: string | null
  ): void {
    this.clearDeployedModels();
    if (!this.active) return;

    // 1. Warships
    for (const s of plan.ships) {
      const m = buildSandboxPresetShipModel(s.classId, fleet);
      m.position.set(s.x, 0.4, s.z);
      m.rotation.y = s.heading;
      this.modelsGroup.add(m);
    }
    // 2. Amphibious Carriers
    for (const a of plan.amphibShips ?? []) {
      const spec = AMPHIBIOUS_SHIP_CATALOG[a.classId];
      const m = buildAmphibiousShipModel(spec, fleet).group;
      m.position.set(a.x, 0.5, a.z);
      m.rotation.y = a.heading;
      this.modelsGroup.add(m);
    }
    // 3. Land units / batteries / forts / airfields
    for (const l of plan.landUnits) {
      const y = Math.max(0.5, this.terrain.getTerrainHeight(l.x, l.z));
      const m = this.buildUnitModel(
        {
          kind: 'land',
          landKind: l.kind,
          modelId: l.modelId,
          weapon: l.weapon,
          caliberMm: l.caliberMm,
          label: l.label,
          cost: l.cost,
        },
        fleet
      );
      m.position.set(l.x, y, l.z);
      m.rotation.y = l.heading;
      this.modelsGroup.add(m);
    }

    // 4. Selection bracket + 3D heading handle + read-only range arc
    const selSummary = selectedId ? this.collectUnitSummaries(plan, fleet).find((u) => u.id === selectedId) : null;
    if (selSummary) {
      this.updateSelectionBracket(selSummary.x, selSummary.z, selSummary.footprintRadius);
      this.updateHeadingHandle(selSummary.x, selSummary.y, selSummary.z, selSummary.heading, selSummary.footprintRadius);
      this.showSelectedRangeArc(plan, selectedId!);
    } else {
      this.bracketGroup.visible = false;
      this.handleGroup.visible = false;
      this.handleActive = false;
      this.detailOpenForId = null;
      this.detailDrawer.style.display = 'none';
      this.floatingBar.style.display = 'none';
      if (!this.placementDragging && this.ghostModels.length === 0) {
        this.rangeArc.hide();
      }
    }
  }

  private showSelectedRangeArc(plan: SideDeploymentPlan, selectedId: string): void {
    const sh = plan.ships.find((s) => s.id === selectedId);
    if (sh) {
      this.rangeArc.show({
        x: sh.x,
        y: 1.0,
        z: sh.z,
        heading: sh.heading,
        range: getShipDisplayRange(sh.classId),
        yawHalfArcDeg: 180,
        colorHex: 0x38bdf8,
      });
      return;
    }
    const ash = (plan.amphibShips ?? []).find((a) => a.id === selectedId);
    if (ash) {
      this.rangeArc.show({
        x: ash.x,
        y: 1.0,
        z: ash.z,
        heading: ash.heading,
        range: 600,
        yawHalfArcDeg: 180,
        colorHex: 0x22d3ee,
      });
      return;
    }
    const lu = plan.landUnits.find((l) => l.id === selectedId);
    if (lu) {
      const arc = getLandUnitRangeAndArc(lu.kind, {
        modelId: lu.modelId,
        weapon: lu.weapon,
        caliberMm: lu.caliberMm,
      });
      this.rangeArc.show({
        x: lu.x,
        y: Math.max(0.5, this.terrain.getTerrainHeight(lu.x, lu.z)),
        z: lu.z,
        heading: lu.heading,
        range: arc.range,
        yawHalfArcDeg: arc.yawHalfArcDeg,
        colorHex: arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x38bdf8,
      });
    }
  }

  private updateSelectionBracket(x: number, z: number, radius: number): void {
    while (this.bracketGroup.children.length > 0) {
      const c = this.bracketGroup.children.pop()!;
      this.bracketGroup.remove(c);
      disposeTree(c);
    }
    const r = Math.max(24, radius * 1.15);
    const arm = Math.max(12, r * 0.36);
    const sampleY = (px: number, pz: number) => Math.max(0.4, this.terrain.getTerrainHeight(px, pz)) + 1.4;
    const mat = new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
    const corners: Array<[number, number]> = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sz] of corners) {
      const cx = x + sx * r;
      const cz = z + sz * r;
      const pts = [
        new THREE.Vector3(cx - sx * arm, sampleY(cx - sx * arm, cz), cz),
        new THREE.Vector3(cx, sampleY(cx, cz), cz),
        new THREE.Vector3(cx, sampleY(cx, cz - sz * arm), cz - sz * arm),
      ];
      this.bracketGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    }
    this.bracketGroup.visible = true;
  }

  private updateHeadingHandle(x: number, y: number, z: number, heading: number, footprintRadius: number): void {
    const shaftLen = Math.max(55, footprintRadius * 1.35);
    const baseY = Math.max(4, y + 6);
    this.handleGroup.position.set(x, baseY, z);
    this.handleGroup.rotation.y = heading;
    const shaft = this.handleGroup.getObjectByName('shaft') as THREE.Mesh | undefined;
    const cone = this.handleGroup.getObjectByName('cone') as THREE.Mesh | undefined;
    const knob = this.handleGroup.getObjectByName('knob') as THREE.Mesh | undefined;
    if (shaft) {
      shaft.scale.set(1, shaftLen, 1);
      shaft.position.set(0, 0, shaftLen * 0.5);
    }
    if (cone) cone.position.set(0, 0, shaftLen + 10);
    if (knob) knob.position.set(0, 0, shaftLen + 22);
    this.handleTipWorld.set(
      x + Math.sin(heading) * (shaftLen + 22),
      baseY,
      z + Math.cos(heading) * (shaftLen + 22)
    );
    this.handleGroup.visible = true;
    this.handleActive = true;
  }

  public isPointOverHeadingHandle(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    vw: number,
    vh: number
  ): boolean {
    if (!this.active || !this.handleActive || !this.handleGroup.visible) return false;
    const p = this.handleTipWorld.clone().project(camera);
    if (p.z < -1 || p.z > 1) return false;
    const sx = (p.x * 0.5 + 0.5) * vw;
    const sy = (-p.y * 0.5 + 0.5) * vh;
    return Math.hypot(sx - clientX, sy - clientY) <= 24;
  }

  public setHeadingHandleHover(hovered: boolean, dragging: boolean): void {
    if (!this.handleActive) return;
    this.handleShaftMat.color.setHex(dragging ? 0x38bdf8 : hovered ? 0xffffff : 0xfacc15);
    this.handleKnobMat.color.setHex(dragging ? 0x38bdf8 : hovered ? 0xffffff : 0xfef08a);
  }

  // =========================================================================
  // VALIDATION (Zone + Terrain/Water/Reef/Slope + Overlap + Budget)
  // =========================================================================
  public validateSpot(
    pendingKind: 'ship' | 'amphib_ship' | 'land',
    landKind: DeployableLandKind | undefined,
    x: number,
    z: number,
    fleet: FleetSide,
    zones: Record<FleetSide, DeployZoneBox>,
    plan: SideDeploymentPlan,
    ignoreId?: string,
    extraPlaced: Array<{ x: number; z: number; r: number }> = []
  ): { valid: boolean; reason?: string; y: number } {
    const h = this.terrain.getTerrainHeight(x, z);
    const y = pendingKind === 'land' ? Math.max(0.5, h) : 0.4;

    if (!isInsideDeploymentZone(fleet, x, z, zones)) {
      return { valid: false, reason: '超出己方部署区域', y };
    }

    if (pendingKind === 'ship' || pendingKind === 'amphib_ship') {
      if (h >= -0.8) {
        return { valid: false, reason: '舰船需部署在深水海域', y };
      }
      const zone = this.terrain.getCoastalZone(x, z);
      if (zone.kind === 'reef') {
        return { valid: false, reason: '暗礁浅滩不可部署舰船', y };
      }
      if (zone.kind !== 'open_water') {
        return { valid: false, reason: '距离海岸过近', y };
      }
    } else {
      if (h < 0.5) {
        return { valid: false, reason: '陆地单位不可部署在海面', y };
      }
      const slope = this.terrain.getTerrainSlopeDeg(x, z, 8);
      const maxSlope = landKind === 'airfield' ? 22 : landKind === 'infantry' ? 46 : 36;
      if (slope > maxSlope) {
        return { valid: false, reason: '地形坡度过陡', y };
      }
    }

    const myRad =
      pendingKind === 'ship'
        ? 62
        : pendingKind === 'amphib_ship'
        ? 48
        : landKind === 'airfield'
        ? 95
        : landKind === 'coastal_battery'
        ? 30
        : 22;

    for (const s of plan.ships) {
      if (s.id === ignoreId) continue;
      if (Math.hypot(s.x - x, s.z - z) < myRad + 60) {
        return { valid: false, reason: '与已部署舰船位置重叠', y };
      }
    }
    for (const a of plan.amphibShips ?? []) {
      if (a.id === ignoreId) continue;
      if (Math.hypot(a.x - x, a.z - z) < myRad + 48) {
        return { valid: false, reason: '与已部署两栖舰重叠', y };
      }
    }
    for (const l of plan.landUnits) {
      if (l.id === ignoreId) continue;
      const lr = l.kind === 'airfield' ? 95 : l.kind === 'coastal_battery' ? 30 : 22;
      if (Math.hypot(l.x - x, l.z - z) < myRad + lr) {
        return { valid: false, reason: '与已部署单位重叠', y };
      }
    }
    for (const ex of extraPlaced) {
      if (Math.hypot(ex.x - x, ex.z - z) < myRad + ex.r) {
        return { valid: false, reason: '编队槽位重叠', y };
      }
    }

    return { valid: true, y };
  }

  private computeSlotsForPending(
    pending: EcoPendingBuySpec,
    anchor: THREE.Vector3,
    dragPt: THREE.Vector3,
    isDragging: boolean,
    fleet: FleetSide,
    zones: Record<FleetSide, DeployZoneBox>,
    plan: SideDeploymentPlan,
    budget: number
  ): { slots: DeployPlacementSlot[]; hintText: string; allValid: boolean } {
    const remaining = budget - getSidePlanCost(plan);
    const dx = dragPt.x - anchor.x;
    const dz = dragPt.z - anchor.z;
    const dragDist = Math.hypot(dx, dz);

    const isNaval = pending.kind === 'ship' || pending.kind === 'amphib_ship';
    const isMobileLand =
      pending.kind === 'land' &&
      (pending.landKind === 'tank' || pending.landKind === 'artillery' || pending.landKind === 'infantry');

    const heading = isDragging && dragDist > 18 ? Math.atan2(dx, dz) : this.defaultHeading;
    const slots: DeployPlacementSlot[] = [];

    if (isNaval) {
      const form = NAVAL_FORMATIONS[this.formationId] ?? NAVAL_FORMATIONS.single;
      const spacing = pending.kind === 'ship' ? 235 : 175;
      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const rightX = Math.cos(heading);
      const rightZ = -Math.sin(heading);
      const placed: Array<{ x: number; z: number; r: number }> = [];

      for (const rel of form.slots) {
        const sx = anchor.x + rightX * rel.right * spacing + fwdX * rel.forward * spacing;
        const sz = anchor.z + rightZ * rel.right * spacing + fwdZ * rel.forward * spacing;
        const v = this.validateSpot(pending.kind, undefined, sx, sz, fleet, zones, plan, undefined, placed);
        placed.push({ x: sx, z: sz, r: pending.kind === 'ship' ? 62 : 48 });
        slots.push({
          x: Math.round(sx),
          y: v.y,
          z: Math.round(sz),
          heading,
          valid: v.valid,
          reason: v.reason,
        });
      }
    } else if (isMobileLand && isDragging && dragDist > 42) {
      // Mobile land line-deploy: spread units evenly along terrain facing perpendicular to the drag line!
      const spacing = 54;
      const maxByBudget = Math.max(1, Math.floor(remaining / Math.max(1, pending.cost)));
      const count = Math.min(8, maxByBudget, Math.max(2, Math.floor(dragDist / spacing) + 1));
      const lineYaw = Math.atan2(dx, dz);
      // Face perpendicular toward enemy side (or left normal of drag vector)
      const faceHeading = lineYaw + (fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5);
      const placed: Array<{ x: number; z: number; r: number }> = [];
      for (let i = 0; i < count; i++) {
        const t = count <= 1 ? 0 : i / (count - 1);
        const sx = anchor.x + dx * t;
        const sz = anchor.z + dz * t;
        const v = this.validateSpot('land', pending.landKind, sx, sz, fleet, zones, plan, undefined, placed);
        placed.push({ x: sx, z: sz, r: 22 });
        slots.push({
          x: Math.round(sx),
          y: v.y,
          z: Math.round(sz),
          heading: faceHeading,
          valid: v.valid,
          reason: v.reason,
        });
      }
    } else {
      const v = this.validateSpot(
        pending.kind,
        pending.kind === 'land' ? pending.landKind : undefined,
        anchor.x,
        anchor.z,
        fleet,
        zones,
        plan
      );
      slots.push({
        x: Math.round(anchor.x),
        y: v.y,
        z: Math.round(anchor.z),
        heading,
        valid: v.valid,
        reason: v.reason,
      });
    }

    const totalCost = pending.cost * slots.length;
    const budgetOk = totalCost <= remaining;
    if (!budgetOk) {
      for (const s of slots) {
        s.valid = false;
        s.reason = `经费不足（需 $${totalCost} / 余 $${remaining}）`;
      }
    }

    const firstBad = slots.find((s) => !s.valid);
    const allValid = !firstBad && budgetOk;
    const deg = Math.round(((THREE.MathUtils.radToDeg(slots[0]?.heading ?? heading) % 360) + 360) % 360);
    let hintText = '';
    if (!allValid) {
      hintText = firstBad?.reason ?? '此处不可部署';
    } else if (slots.length > 1) {
      hintText = `${pending.label} ×${slots.length} · 朝向 ${deg}° · $${totalCost}`;
    } else if (isDragging && dragDist > 18) {
      hintText = `${pending.label} · 朝向 ${deg}° · $${totalCost}`;
    } else {
      hintText = `部署 ${pending.label} ($${totalCost}) · 拖拽定朝向 · 右键取消`;
    }
    return { slots, hintText, allValid };
  }

  private renderGhostSlots(
    pending: EcoPendingBuySpec,
    slots: DeployPlacementSlot[],
    fleet: FleetSide,
    allValid: boolean
  ): void {
    const key = `${pending.kind}:${pending.kind === 'land' ? `${pending.landKind}:${pending.modelId ?? ''}:${pending.weapon ?? ''}` : pending.classId}:${slots.length}`;
    if (this.ghostCacheKey !== key || this.ghostCacheValid !== allValid) {
      while (this.ghostGroup.children.length > 0) {
        const c = this.ghostGroup.children.pop()!;
        this.ghostGroup.remove(c);
        disposeTree(c);
      }
      this.ghostModels = [];
      for (let i = 0; i < slots.length; i++) {
        const m = this.buildUnitModel(pending, fleet);
        tintAsGhost(m, slots[i].valid && allValid);
        this.ghostGroup.add(m);
        this.ghostModels.push(m);
      }
      this.ghostCacheKey = key;
      this.ghostCacheValid = allValid;
    }

    for (let i = 0; i < slots.length; i++) {
      const m = this.ghostModels[i];
      if (!m) continue;
      m.position.set(slots[i].x, slots[i].y, slots[i].z);
      m.rotation.y = slots[i].heading;
    }

    // Show read-only range/arc for primary ghost slot!
    const primary = slots[0];
    if (primary) {
      if (pending.kind === 'ship') {
        this.rangeArc.show({
          x: primary.x,
          y: 1.0,
          z: primary.z,
          heading: primary.heading,
          range: getShipDisplayRange(pending.classId),
          yawHalfArcDeg: 180,
          colorHex: allValid ? 0x34d399 : 0xef4444,
        });
      } else if (pending.kind === 'amphib_ship') {
        this.rangeArc.show({
          x: primary.x,
          y: 1.0,
          z: primary.z,
          heading: primary.heading,
          range: 600,
          yawHalfArcDeg: 180,
          colorHex: allValid ? 0x22d3ee : 0xef4444,
        });
      } else {
        const arc = getLandUnitRangeAndArc(pending.landKind, {
          modelId: pending.modelId,
          weapon: pending.weapon,
          caliberMm: pending.caliberMm,
        });
        this.rangeArc.show({
          x: primary.x,
          y: primary.y,
          z: primary.z,
          heading: primary.heading,
          range: arc.range,
          yawHalfArcDeg: arc.yawHalfArcDeg,
          colorHex: allValid ? (arc.yawHalfArcDeg < 180 ? 0xfbbf24 : 0x34d399) : 0xef4444,
        });
      }
    }
  }

  public updateHoverPreview(
    hit: THREE.Vector3 | null,
    pending: EcoPendingBuySpec | null,
    fleet: FleetSide,
    zones: Record<FleetSide, DeployZoneBox>,
    plan: SideDeploymentPlan,
    budget: number,
    clientX: number,
    clientY: number
  ): void {
    if (!this.active || !pending || !hit) {
      if (!this.placementDragging) {
        this.clearGhost();
      }
      return;
    }
    const anchor = this.placementDragging ? this.placementAnchor : hit;
    const dragPt = hit;
    const res = this.computeSlotsForPending(
      pending,
      anchor,
      dragPt,
      this.placementDragging,
      fleet,
      zones,
      plan,
      budget
    );
    this.placementSlots = res.slots;
    this.renderGhostSlots(pending, res.slots, fleet, res.allValid);
    this.showCursorHint(clientX, clientY, res.hintText, !res.allValid);
  }

  public beginPlacementDrag(
    hit: THREE.Vector3,
    pending: EcoPendingBuySpec,
    fleet: FleetSide,
    zones: Record<FleetSide, DeployZoneBox>,
    plan: SideDeploymentPlan,
    budget: number
  ): void {
    this.placementDragging = true;
    this.placementAnchor.copy(hit);
    this.placementCurrent.copy(hit);
    const res = this.computeSlotsForPending(pending, hit, hit, true, fleet, zones, plan, budget);
    this.placementSlots = res.slots;
    this.renderGhostSlots(pending, res.slots, fleet, res.allValid);
  }

  public commitPlacementDrag(): DeploymentCommitResult {
    this.placementDragging = false;
    const slots = this.placementSlots.slice();
    const firstBad = slots.find((s) => !s.valid);
    this.clearGhost();
    if (slots.length === 0 || firstBad) {
      return { committed: false, slots: [], reason: firstBad?.reason ?? '此处不可部署' };
    }
    return { committed: true, slots };
  }

  public rotateDefaultHeading(deltaRad: number): void {
    this.defaultHeading += deltaRad;
  }

  // =========================================================================
  // EXISTING DEPLOYED UNIT DRAG-MOVE & HEADING HANDLE DRAG
  // =========================================================================
  public beginMoveUnit(id: string, plan: SideDeploymentPlan): boolean {
    const sh = plan.ships.find((s) => s.id === id);
    if (sh) {
      this.entityMovingId = id;
      this.entityMoveOrig = { x: sh.x, z: sh.z };
      this.entityMoveValid = true;
      return true;
    }
    const ash = (plan.amphibShips ?? []).find((a) => a.id === id);
    if (ash) {
      this.entityMovingId = id;
      this.entityMoveOrig = { x: ash.x, z: ash.z };
      this.entityMoveValid = true;
      return true;
    }
    const lu = plan.landUnits.find((l) => l.id === id);
    if (lu) {
      this.entityMovingId = id;
      this.entityMoveOrig = { x: lu.x, z: lu.z };
      this.entityMoveValid = true;
      return true;
    }
    return false;
  }

  public updateMoveUnit(
    hit: THREE.Vector3,
    plan: SideDeploymentPlan,
    fleet: FleetSide,
    zones: Record<FleetSide, DeployZoneBox>,
    clientX: number,
    clientY: number
  ): void {
    if (!this.entityMovingId) return;
    const sh = plan.ships.find((s) => s.id === this.entityMovingId);
    const ash = !sh ? (plan.amphibShips ?? []).find((a) => a.id === this.entityMovingId) : undefined;
    const lu = !sh && !ash ? plan.landUnits.find((l) => l.id === this.entityMovingId) : undefined;
    const pKind = sh ? 'ship' : ash ? 'amphib_ship' : 'land';
    const v = this.validateSpot(pKind, lu?.kind, hit.x, hit.z, fleet, zones, plan, this.entityMovingId);
    this.entityMoveValid = v.valid;
    this.entityMoveReason = v.reason ?? '';
    if (v.valid) {
      if (sh) {
        sh.x = Math.round(hit.x);
        sh.z = Math.round(hit.z);
      } else if (ash) {
        ash.x = Math.round(hit.x);
        ash.z = Math.round(hit.z);
      } else if (lu) {
        lu.x = Math.round(hit.x);
        lu.z = Math.round(hit.z);
      }
      this.syncDeployedVisuals(plan, fleet, this.entityMovingId);
      this.showCursorHint(clientX, clientY, null);
    } else {
      this.showCursorHint(clientX, clientY, v.reason ?? '非法位置', true);
    }
  }

  public finishMoveUnit(plan: SideDeploymentPlan, fleet: FleetSide): DeploymentMoveResult {
    const id = this.entityMovingId;
    const orig = this.entityMoveOrig;
    const valid = this.entityMoveValid;
    const reason = this.entityMoveReason;
    this.entityMovingId = null;
    this.entityMoveOrig = null;
    this.showCursorHint(0, 0, null);
    if (!id || !orig) return { moved: false, reverted: false };
    if (!valid) {
      const sh = plan.ships.find((s) => s.id === id);
      if (sh) {
        sh.x = orig.x;
        sh.z = orig.z;
      }
      const ash = (plan.amphibShips ?? []).find((a) => a.id === id);
      if (ash) {
        ash.x = orig.x;
        ash.z = orig.z;
      }
      const lu = plan.landUnits.find((l) => l.id === id);
      if (lu) {
        lu.x = orig.x;
        lu.z = orig.z;
      }
      this.syncDeployedVisuals(plan, fleet, id);
      return { moved: false, reverted: true, reason };
    }
    const cur =
      plan.ships.find((s) => s.id === id) ??
      (plan.amphibShips ?? []).find((a) => a.id === id) ??
      plan.landUnits.find((l) => l.id === id);
    const moved = cur ? Math.hypot(cur.x - orig.x, cur.z - orig.z) > 2 : false;
    return { moved, reverted: false };
  }

  // =========================================================================
  // 2D TACTICAL ICONS + FLOATING BAR + READ-ONLY INFO DRAWER
  // =========================================================================
  private collectUnitSummaries(plan: SideDeploymentPlan, fleet: FleetSide): DeployedUnitSummary[] {
    const list: DeployedUnitSummary[] = [];

    for (const s of plan.ships) {
      const meta = SHIP_CATALOG.find((m) => m.classId === s.classId);
      const cfg = createShipConfig(s.classId, fleet, 0);
      const maxRange = getShipDisplayRange(s.classId);
      list.push({
        id: s.id,
        kind: 'ship',
        label: meta?.nameCn ?? s.classId,
        iconSvg: ICONS.ship,
        x: s.x,
        y: 0.4,
        z: s.z,
        heading: s.heading,
        cost: s.cost,
        isPreset: s.isPreset,
        footprintRadius: Math.max(46, cfg.length * 0.45),
        iconHeight: 24,
        infoRows: [
          { label: '舰种', value: meta?.category ?? cfg.category },
          { label: '满载排水量', value: `${cfg.displacementTons.toLocaleString()} t` },
          { label: '最大航速', value: `${cfg.maxSpeedKnots} kt` },
          { label: '最大射程（只读）', value: `${Math.round(maxRange)} m` },
          { label: '经费', value: s.isPreset ? '地图预设' : `$${s.cost}` },
        ],
      });
    }

    for (const a of plan.amphibShips ?? []) {
      const spec = AMPHIBIOUS_SHIP_CATALOG[a.classId];
      list.push({
        id: a.id,
        kind: 'amphib_ship',
        label: spec.nameCn,
        iconSvg: ICONS.amphib,
        x: a.x,
        y: 0.5,
        z: a.z,
        heading: a.heading,
        cost: a.cost,
        footprintRadius: Math.max(38, spec.length * 0.45),
        iconHeight: 22,
        infoRows: [
          { label: '类型', value: `${spec.shortTag} 两栖登陆舰` },
          { label: '船体耐久', value: `${spec.maxHp}` },
          { label: '登陆艇载量', value: `${a.craftList.length} / ${spec.maxCraftSlots}` },
          { label: '初始状态', value: '锚泊待命（开战后指定登陆岛）' },
          { label: '经费', value: `$${a.cost}` },
        ],
      });
    }

    for (const l of plan.landUnits) {
      const y = Math.max(0.5, this.terrain.getTerrainHeight(l.x, l.z));
      const arc = getLandUnitRangeAndArc(l.kind, {
        modelId: l.modelId,
        weapon: l.weapon,
        caliberMm: l.caliberMm,
      });
      const iconSvg =
        l.kind === 'tank'
          ? ICONS.tank
          : l.kind === 'infantry'
          ? ICONS.infantry
          : l.kind === 'airfield'
          ? ICONS.airfield
          : l.kind === 'coastal_battery' || l.kind === 'artillery'
          ? ICONS.gun
          : ICONS.fort;
      const rows: Array<{ label: string; value: string }> = [
        { label: '单位名称', value: l.label },
        { label: '射程（只读）', value: arc.range > 0 ? `${Math.round(arc.range)} m` : '—' },
        {
          label: '射界（只读）',
          value: arc.range > 0 ? (arc.yawHalfArcDeg >= 180 ? '360° 全向' : `±${Math.round(arc.yawHalfArcDeg)}°`) : '—',
        },
        { label: '经费', value: `$${l.cost}` },
      ];
      list.push({
        id: l.id,
        kind: 'land',
        label: l.label,
        iconSvg,
        x: l.x,
        y,
        z: l.z,
        heading: l.heading,
        cost: l.cost,
        footprintRadius: l.kind === 'airfield' ? 95 : l.kind === 'coastal_battery' ? 34 : 22,
        iconHeight: l.kind === 'airfield' ? 28 : 16,
        infoRows: rows,
      });
    }
    return list;
  }

  public syncOverlays(
    camera: THREE.Camera,
    plan: SideDeploymentPlan,
    fleet: FleetSide,
    selectedId: string | null,
    vw: number,
    vh: number
  ): void {
    if (!this.active) return;
    const units = this.collectUnitSummaries(plan, fleet);
    const activeIds = new Set<string>();
    const proj = new THREE.Vector3();
    let selectedScreen: { sx: number; sy: number; unit: DeployedUnitSummary } | null = null;

    for (const u of units) {
      activeIds.add(u.id);
      proj.set(u.x, u.y + u.iconHeight, u.z).project(camera);
      const visible = proj.z >= -1 && proj.z <= 1;
      const sx = (proj.x * 0.5 + 0.5) * vw;
      const sy = (-proj.y * 0.5 + 0.5) * vh;

      let btn = this.iconElements.get(u.id);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `dep-tactical-icon ${fleet === 'teamA' ? 'fleet-red' : 'fleet-blue'}`;
        btn.title = u.label;
        btn.innerHTML = u.iconSvg;
        const unitId = u.id;
        btn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.onSelectUnit(unitId);
        });
        this.iconsLayer.appendChild(btn);
        this.iconElements.set(u.id, btn);
      }

      if (!visible || sx < -30 || sx > vw + 30 || sy < -30 || sy > vh + 30) {
        btn.style.display = 'none';
      } else {
        btn.style.display = 'flex';
        btn.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
        btn.classList.toggle('selected', u.id === selectedId);
      }

      if (u.id === selectedId && visible) {
        selectedScreen = { sx, sy, unit: u };
      }
    }

    for (const [id, el] of this.iconElements.entries()) {
      if (!activeIds.has(id)) {
        el.remove();
        this.iconElements.delete(id);
      }
    }

    // Update Floating Action Bar above selected deployed unit
    if (selectedScreen && !this.placementDragging && !this.entityMovingId) {
      const { sx, sy, unit } = selectedScreen;
      const barKey = `${unit.id}:${unit.cost}:${unit.isPreset ? 1 : 0}`;
      if (this.floatingBar.dataset.key !== barKey) {
        this.floatingBar.dataset.key = barKey;
        const refundBtn = unit.isPreset
          ? `<span class="dep-fb-tag">地图预设</span>`
          : `<button type="button" class="dep-fb-btn danger" data-act="refund">撤回退款 ($${unit.cost})</button>`;
        this.floatingBar.innerHTML = `
          <span class="dep-fb-title">${unit.label}</span>
          <button type="button" class="dep-fb-btn" data-act="info">信息</button>
          ${refundBtn}
        `;
        this.floatingBar.onpointerdown = (ev) => ev.stopPropagation();
        this.floatingBar.onclick = (ev) => {
          ev.stopPropagation();
          const b = (ev.target as HTMLElement).closest('button');
          if (!b) return;
          if (b.dataset.act === 'info') {
            this.detailOpenForId = this.detailOpenForId === unit.id ? null : unit.id;
            this.renderDetailDrawer(this.detailOpenForId ? unit : null);
          } else if (b.dataset.act === 'refund') {
            this.detailOpenForId = null;
            this.detailDrawer.style.display = 'none';
            this.onRefundUnit(unit.id);
          }
        };
      }
      this.floatingBar.style.display = 'flex';
      const bx = THREE.MathUtils.clamp(sx, 365, vw - 140);
      const by = THREE.MathUtils.clamp(sy - 46, 56, vh - 80);
      this.floatingBar.style.left = `${Math.round(bx)}px`;
      this.floatingBar.style.top = `${Math.round(by)}px`;
    } else {
      this.floatingBar.style.display = 'none';
    }

    if (this.detailOpenForId && this.detailOpenForId !== selectedId) {
      this.detailOpenForId = null;
      this.detailDrawer.style.display = 'none';
    }
  }

  private renderDetailDrawer(unit: DeployedUnitSummary | null): void {
    if (!unit) {
      this.detailDrawer.style.display = 'none';
      return;
    }
    const rowsHtml = unit.infoRows
      .map(
        (r) => `<div class="dep-dd-row"><span>${r.label}</span><strong>${r.value}</strong></div>`
      )
      .join('');
    this.detailDrawer.innerHTML = `
      <div class="dep-dd-header">
        <strong>${unit.label}</strong>
        <button type="button" class="dep-dd-close">✕</button>
      </div>
      <div class="dep-dd-body">${rowsHtml}</div>
    `;
    this.detailDrawer.onpointerdown = (ev) => ev.stopPropagation();
    const closeBtn = this.detailDrawer.querySelector('.dep-dd-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.detailOpenForId = null;
        this.detailDrawer.style.display = 'none';
      });
    }
    this.detailDrawer.style.display = 'block';
  }
}
