import * as THREE from 'three';
import {
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  MapConfig,
  ShipClassId,
} from '../types';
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
import { createShipConfig } from '../config/ships';
import { buildHistoricalCoastalBatteryModel } from '../models/CoastalBatteryModelBuilder';
import {
  buildAAGunFortModel,
  buildATBunkerModel,
  buildArtilleryModel,
  buildInfantrySquadModel,
  buildPillboxModel,
  buildTankModel,
} from '../models/LandUnitModelBuilder';
import { buildHistoricalShipModel } from '../models/ShipModelBuilder';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import {
  PlacementSlot,
  SandboxEntityKind,
  SandboxEntityRef,
  collectMapEntities,
} from './SandboxEntityRegistry';

export interface GhostBuildParams {
  kind: SandboxEntityKind;
  fleet: FleetSide | 'neutral';
  batteryModelId?: CoastalBatteryModelId;
  fortType?: FortificationType;
  aaModelId?: AAGunModelId;
  groundType?: GroundUnitType;
  tankModelId?: TankModelId;
  artModelId?: ArtilleryModelId;
  infantryWeapon?: InfantryWeaponType;
  shipClassId?: ShipClassId;
  captureRadius?: number;
  spawnWidth?: number;
  spawnDepth?: number;
}

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

function buildAirfieldGeometryGroup(length = 310): THREE.Group {
  const g = new THREE.Group();
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(36, 1.2, length),
    new THREE.MeshStandardMaterial({ color: 0x3f4348, roughness: 0.9 })
  );
  g.add(runway);
  for (const hz of [-45, 35]) {
    const hangar = new THREE.Mesh(
      new THREE.BoxGeometry(24, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0x5c6358, roughness: 0.8 })
    );
    hangar.position.set(34, 5, hz);
    g.add(hangar);
  }
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(9, 18, 9),
    new THREE.MeshStandardMaterial({ color: 0x5c6358, roughness: 0.8 })
  );
  tower.position.set(32, 9, -5);
  g.add(tower);
  return g;
}

function buildCapturePointGeometryGroup(fleet: FleetSide | 'neutral'): THREE.Group {
  const g = new THREE.Group();
  const col = fleet === 'teamA' ? 0xff5a3d : fleet === 'teamB' ? 0x38bdf8 : 0xe2e8f0;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(10, 13, 4.5, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c5346 })
  );
  base.position.y = 2.0;
  g.add(base);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.95, 62, 8),
    new THREE.MeshStandardMaterial({ color: 0xdbe4ee })
  );
  pole.position.y = 31;
  g.add(pole);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 17),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
  );
  flag.position.set(15.5, 52, 0);
  g.add(flag);
  return g;
}

function buildSpawnBeaconGroup(fleet: FleetSide): THREE.Group {
  const g = new THREE.Group();
  const col = fleet === 'teamA' ? 0xff5a3d : 0x38bdf8;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(85, 110, 32),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  g.add(ring);
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(8, 12, 120, 8),
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65 })
  );
  pillar.position.y = 60;
  g.add(pillar);
  return g;
}

/**
 * Builds a clean, detailed 3D preset warship model for the Sandbox Map Editor,
 * stripping runtime range rings and X-ray internals so it stays crisp and fast.
 */
export function buildSandboxPresetShipModel(classId: ShipClassId, fleet: FleetSide): THREE.Group {
  const cfg = createShipConfig(classId, fleet, 0);
  const built = buildHistoricalShipModel(cfg);
  built.rangeRingsGroup.visible = false;
  built.xrayGroup.visible = false;
  built.root.remove(built.rangeRingsGroup);
  built.root.remove(built.xrayGroup);
  disposeObjectTree(built.rangeRingsGroup);
  disposeObjectTree(built.xrayGroup);

  const root = built.root;
  // Add a subtle faction-colored bow chevron so allegiance is unmistakable at high altitude
  const col = fleet === 'teamA' ? 0xff5a3d : 0x38bdf8;
  const chevLen = Math.max(22, cfg.length * 0.14);
  const chevW = Math.max(12, cfg.beam * 0.6);
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(chevW * 0.55, chevLen, 4),
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88 })
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 6.5, cfg.length * 0.52 + chevLen * 0.65);
  root.add(arrow);

  return root;
}

/**
 * Manages all 3D editor visual overlays for SandboxEditor:
 * - Translucent 3D Ghost Previews (single, line-deploy, naval formations)
 * - Terrain-conforming 4-corner selection & hover brackets
 * - Interactive 3D heading rotation handle
 * - Global Alt-hold firepower web overlay
 */
export class SandboxVisuals {
  private scene: THREE.Scene;
  private terrain: IslandTerrainManager;

  // 1. Ghost preview
  private ghostRoot = new THREE.Group();
  private ghostLineGroup = new THREE.Group();
  private ghostTemplateCache = new Map<string, THREE.Group>();
  private ghostValidMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x16a34a,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.56,
    roughness: 0.55,
    metalness: 0.1,
    depthWrite: false,
  });
  private ghostInvalidMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.58,
    transparent: true,
    opacity: 0.62,
    roughness: 0.5,
    metalness: 0.1,
    depthWrite: false,
  });

  // 2. Selection & hover 4-corner brackets
  private selectionRoot = new THREE.Group();
  private hoverRoot = new THREE.Group();
  private lastSelectionSig = '';
  private lastHoverSig = '';

  // 3. 3D Heading Handle
  private handleRoot = new THREE.Group();
  private handleShaft: THREE.Mesh;
  private handleHead: THREE.Mesh;
  private handleOrb: THREE.Mesh;
  private handleOrbMat: THREE.MeshBasicMaterial;
  private handleShaftMat: THREE.MeshBasicMaterial;
  private handleTipWorld = new THREE.Vector3();
  private handleVisible = false;
  private handleHovered = false;
  private handleActive = false;

  // 4. Global Alt-hold firepower web
  private firepowerWebRoot = new THREE.Group();
  private firepowerWebVisible = false;

  constructor(scene: THREE.Scene, terrain: IslandTerrainManager) {
    this.scene = scene;
    this.terrain = terrain;

    this.ghostRoot.visible = false;
    this.ghostRoot.renderOrder = 18;
    this.scene.add(this.ghostRoot);

    this.ghostLineGroup.visible = false;
    this.ghostLineGroup.renderOrder = 17;
    this.scene.add(this.ghostLineGroup);

    this.selectionRoot.visible = false;
    this.selectionRoot.renderOrder = 19;
    this.scene.add(this.selectionRoot);

    this.hoverRoot.visible = false;
    this.hoverRoot.renderOrder = 18;
    this.scene.add(this.hoverRoot);

    this.firepowerWebRoot.visible = false;
    this.firepowerWebRoot.renderOrder = 14;
    this.scene.add(this.firepowerWebRoot);

    // Build 3D Heading Handle (points along +Z in local space)
    this.handleShaftMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
    });
    this.handleOrbMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.96,
      depthTest: false,
    });

    const shaftGeo = new THREE.CylinderGeometry(1.1, 1.1, 1.0, 10);
    shaftGeo.rotateX(Math.PI / 2);
    this.handleShaft = new THREE.Mesh(shaftGeo, this.handleShaftMat);
    this.handleShaft.renderOrder = 25;

    const headGeo = new THREE.ConeGeometry(4.2, 11.5, 12);
    headGeo.rotateX(Math.PI / 2);
    this.handleHead = new THREE.Mesh(headGeo, this.handleShaftMat);
    this.handleHead.renderOrder = 26;

    const orbGeo = new THREE.SphereGeometry(4.8, 16, 12);
    this.handleOrb = new THREE.Mesh(orbGeo, this.handleOrbMat);
    this.handleOrb.renderOrder = 27;

    this.handleRoot.add(this.handleShaft, this.handleHead, this.handleOrb);
    this.handleRoot.visible = false;
    this.scene.add(this.handleRoot);
  }

  public hideAll(): void {
    this.hideGhost();
    this.clearGroup(this.selectionRoot);
    this.selectionRoot.visible = false;
    this.lastSelectionSig = '';
    this.clearGroup(this.hoverRoot);
    this.hoverRoot.visible = false;
    this.lastHoverSig = '';
    this.hideHeadingHandle();
    this.setFirepowerWebVisible(false, null);
  }

  public hideGhost(): void {
    this.clearGhostInstances();
    this.ghostRoot.visible = false;
    this.clearGroup(this.ghostLineGroup);
    this.ghostLineGroup.visible = false;
  }

  private clearGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const ch = group.children.pop()!;
      group.remove(ch);
      disposeObjectTree(ch);
    }
  }

  private clearGhostInstances(): void {
    while (this.ghostRoot.children.length > 0) {
      const ch = this.ghostRoot.children.pop()!;
      this.ghostRoot.remove(ch);
      // Do NOT dispose geometries owned by cached templates! Only dispose non-cached helper lines/rings
      if (ch.userData.ownDispose) {
        disposeObjectTree(ch);
      }
    }
  }

  private getGhostTemplateKey(params: GhostBuildParams): string {
    return [
      params.kind,
      params.fleet,
      params.batteryModelId ?? '',
      params.fortType ?? '',
      params.aaModelId ?? '',
      params.groundType ?? '',
      params.tankModelId ?? '',
      params.artModelId ?? '',
      params.infantryWeapon ?? '',
      params.shipClassId ?? '',
    ].join('|');
  }

  private getOrCreateGhostTemplate(params: GhostBuildParams): THREE.Group {
    const key = this.getGhostTemplateKey(params);
    const cached = this.ghostTemplateCache.get(key);
    if (cached) return cached;

    const fl: FleetSide = params.fleet === 'teamA' ? 'teamA' : 'teamB';
    let group: THREE.Group;

    if (params.kind === 'battery') {
      const spec = resolveCoastalBatteryModel(
        params.batteryModelId ?? 'de_m272_150',
        COASTAL_BATTERY_CATALOG[params.batteryModelId ?? 'de_m272_150']?.caliberMm ?? 150,
        fl
      );
      group = buildHistoricalCoastalBatteryModel(spec, fl).group;
    } else if (params.kind === 'bunker') {
      const ft = params.fortType ?? 'pillbox';
      if (ft === 'at_bunker') {
        group = buildATBunkerModel(fl).group;
      } else if (ft === 'aa_fort') {
        const spec = resolveAAGunModel(params.aaModelId ?? 'flak36_88', fl);
        group = buildAAGunFortModel(spec, fl).group;
      } else {
        group = buildPillboxModel(fl).group;
      }
    } else if (params.kind === 'garrison') {
      const gt = params.groundType ?? 'tank';
      if (gt === 'tank') {
        const spec = resolveTankModel(params.tankModelId ?? 'tiger_i', fl);
        group = buildTankModel(spec, fl).group;
      } else if (gt === 'artillery') {
        const spec = resolveArtilleryModel(params.artModelId ?? 'm1_155_long_tom', fl);
        group = buildArtilleryModel(spec, fl).group;
      } else {
        group = buildInfantrySquadModel(fl, params.infantryWeapon ?? 'mg');
      }
    } else if (params.kind === 'airfield') {
      group = buildAirfieldGeometryGroup(310);
    } else if (params.kind === 'capture_point') {
      group = buildCapturePointGeometryGroup(params.fleet);
    } else if (params.kind === 'spawn_point') {
      group = buildSpawnBeaconGroup(fl);
    } else {
      group = buildSandboxPresetShipModel(params.shipClassId ?? 'enterprise', fl);
    }

    // Keep cache bounded
    if (this.ghostTemplateCache.size > 36) {
      const oldestKey = this.ghostTemplateCache.keys().next().value;
      if (oldestKey) {
        const old = this.ghostTemplateCache.get(oldestKey);
        if (old) disposeObjectTree(old);
        this.ghostTemplateCache.delete(oldestKey);
      }
    }

    this.ghostTemplateCache.set(key, group);
    return group;
  }

  private applyGhostMaterial(root: THREE.Object3D, valid: boolean): void {
    const mat = valid ? this.ghostValidMat : this.ghostInvalidMat;
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.material = mat;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
  }

  /**
   * Renders one or more translucent 3D ghost models for placement preview.
   */
  public showGhostSlots(
    params: GhostBuildParams,
    slots: PlacementSlot[],
    opts?: {
      showFacingArrow?: boolean;
      lineStart?: { x: number; z: number } | null;
      lineEnd?: { x: number; z: number } | null;
    }
  ): void {
    this.clearGhostInstances();
    this.clearGroup(this.ghostLineGroup);

    if (slots.length === 0) {
      this.ghostRoot.visible = false;
      this.ghostLineGroup.visible = false;
      return;
    }

    const template = this.getOrCreateGhostTemplate(params);
    const isNaval = params.kind === 'preset_ship';
    const isSpawn = params.kind === 'spawn_point';

    for (const slot of slots) {
      const clone = template.clone(true);
      this.applyGhostMaterial(clone, slot.valid);
      const y = isNaval || isSpawn ? 1.2 : Math.max(0.8, this.terrain.getTerrainHeight(slot.x, slot.z) + 0.35);
      clone.position.set(slot.x, y, slot.z);
      clone.rotation.y = slot.heading;
      this.ghostRoot.add(clone);

      // Add concise facing arrow for facing-capable previews
      if (opts?.showFacingArrow) {
        const arrowGroup = new THREE.Group();
        arrowGroup.userData.ownDispose = true;
        const arrowLen = isNaval ? 135 : params.kind === 'airfield' ? 195 : 46;
        const col = slot.valid ? 0x86efac : 0xf87171;
        const pts = [
          new THREE.Vector3(0, 3.2, 0),
          new THREE.Vector3(0, 3.2, arrowLen),
          new THREE.Vector3(-arrowLen * 0.14, 3.2, arrowLen * 0.78),
          new THREE.Vector3(0, 3.2, arrowLen),
          new THREE.Vector3(arrowLen * 0.14, 3.2, arrowLen * 0.78),
        ];
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.92, depthTest: false })
        );
        arrowGroup.add(line);
        arrowGroup.position.set(slot.x, y, slot.z);
        arrowGroup.rotation.y = slot.heading;
        this.ghostRoot.add(arrowGroup);
      }

      // Capture point zone ring preview
      if (params.kind === 'capture_point' && params.captureRadius) {
        const ring = this.buildTerrainCircle(slot.x, slot.z, params.captureRadius, slot.valid ? 0xfacc15 : 0xef4444, 0.88);
        ring.userData.ownDispose = true;
        this.ghostRoot.add(ring);
      }

      // Spawn deploy box preview
      if (params.kind === 'spawn_point' && params.spawnWidth && params.spawnDepth) {
        const hw = params.spawnWidth * 0.5;
        const hd = params.spawnDepth * 0.5;
        const boxPts = [
          new THREE.Vector3(slot.x - hw, 3.0, slot.z - hd),
          new THREE.Vector3(slot.x + hw, 3.0, slot.z - hd),
          new THREE.Vector3(slot.x + hw, 3.0, slot.z + hd),
          new THREE.Vector3(slot.x - hw, 3.0, slot.z + hd),
        ];
        const loop = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(boxPts),
          new THREE.LineBasicMaterial({
            color: slot.valid ? (params.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8) : 0xef4444,
            transparent: true,
            opacity: 0.9,
          })
        );
        loop.userData.ownDispose = true;
        this.ghostRoot.add(loop);
      }
    }

    this.ghostRoot.visible = true;

    // Line-deploy tactical front line ribbon
    if (opts?.lineStart && opts?.lineEnd && slots.length >= 2) {
      const steps = 28;
      const linePts: THREE.Vector3[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lx = opts.lineStart.x + (opts.lineEnd.x - opts.lineStart.x) * t;
        const lz = opts.lineStart.z + (opts.lineEnd.z - opts.lineStart.z) * t;
        const ly = Math.max(1.4, this.terrain.getTerrainHeight(lx, lz) + 2.4);
        linePts.push(new THREE.Vector3(lx, ly, lz));
      }
      const frontLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(linePts),
        new THREE.LineBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.95 })
      );
      this.ghostLineGroup.add(frontLine);
      this.ghostLineGroup.visible = true;
    } else {
      this.ghostLineGroup.visible = false;
    }
  }

  private buildTerrainCircle(cx: number, cz: number, radius: number, colorHex: number, opacity: number): THREE.LineLoop {
    const segs = 56;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rx = cx + Math.cos(a) * radius;
      const rz = cz + Math.sin(a) * radius;
      const ry = Math.max(1.4, this.terrain.getTerrainHeight(rx, rz) + 2.2);
      pts.push(new THREE.Vector3(rx, ry, rz));
    }
    return new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
    );
  }

  /**
   * Builds a terrain-hugging 4-corner tactical bracket around (cx, cz) so hillsides never clip!
   */
  private buildCornerBrackets(
    cx: number,
    cz: number,
    radius: number,
    heading: number,
    isNaval: boolean,
    colorHex: number,
    opacity: number
  ): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      depthTest: false,
    });

    const half = Math.max(16, radius);
    const arm = half * 0.42;
    const cosH = Math.cos(heading);
    const sinH = Math.sin(heading);

    const toWorld = (lx: number, lz: number): THREE.Vector3 => {
      const wx = cx + lx * cosH + lz * sinH;
      const wz = cz - lx * sinH + lz * cosH;
      const wy = isNaval ? 2.6 : Math.max(1.5, this.terrain.getTerrainHeight(wx, wz) + 2.2);
      return new THREE.Vector3(wx, wy, wz);
    };

    const corners: Array<[number, number]> = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];

    for (const [sx, sz] of corners) {
      const p1 = toWorld(sx * (half - arm), sz * half);
      const p2 = toWorld(sx * half, sz * half);
      const p3 = toWorld(sx * half, sz * (half - arm));
      const geo = new THREE.BufferGeometry().setFromPoints([p1, p2, p3]);
      g.add(new THREE.Line(geo, mat));
    }

    return g;
  }

  public updateSelectionVisuals(
    selected: SandboxEntityRef[],
    invalidDrag = false,
    forceRebuild = false
  ): void {
    const sig =
      (invalidDrag ? 'BAD|' : 'OK|') +
      selected.map((e) => `${e.key}@${Math.round(e.x)},${Math.round(e.z)},${Math.round(e.heading * 100)}`).join(';');
    if (!forceRebuild && sig === this.lastSelectionSig) return;
    this.lastSelectionSig = sig;

    this.clearGroup(this.selectionRoot);
    if (selected.length === 0) {
      this.selectionRoot.visible = false;
      return;
    }

    for (const e of selected) {
      const color = invalidDrag ? 0xef4444 : 0xfef08a;
      const isNaval = e.capabilities.domain === 'WATER' || e.kind === 'spawn_point';
      const bracket = this.buildCornerBrackets(
        e.x,
        e.z,
        e.footprintRadius,
        e.capabilities.hasFacing ? e.heading : 0,
        isNaval,
        color,
        0.96
      );
      this.selectionRoot.add(bracket);

      // Subtle zone ring highlight for capture points when selected
      if (e.capabilities.zoneVisual && e.kind === 'capture_point' && e.zoneRadius > 0) {
        const ring = this.buildTerrainCircle(e.x, e.z, e.zoneRadius, invalidDrag ? 0xef4444 : 0xfef08a, 0.92);
        this.selectionRoot.add(ring);
      }
    }
    this.selectionRoot.visible = true;
  }

  public updateHoverVisual(hovered: SandboxEntityRef | null, selectedKeys: Set<string>): void {
    const effective = hovered && !selectedKeys.has(hovered.key) ? hovered : null;
    const sig = effective ? `${effective.key}@${Math.round(effective.x)},${Math.round(effective.z)}` : '';
    if (sig === this.lastHoverSig) return;
    this.lastHoverSig = sig;

    this.clearGroup(this.hoverRoot);
    if (!effective) {
      this.hoverRoot.visible = false;
      return;
    }

    const color = effective.fleet === 'teamA' ? 0xff8a70 : effective.fleet === 'teamB' ? 0x7dd3fc : 0xfde047;
    const isNaval = effective.capabilities.domain === 'WATER' || effective.kind === 'spawn_point';
    const bracket = this.buildCornerBrackets(
      effective.x,
      effective.z,
      effective.footprintRadius * 1.04,
      effective.capabilities.hasFacing ? effective.heading : 0,
      isNaval,
      color,
      0.72
    );
    this.hoverRoot.add(bracket);
    this.hoverRoot.visible = true;
  }

  /**
   * Positions and scales the interactive 3D Heading Handle in front of a single selected unit.
   */
  public updateHeadingHandle(entity: SandboxEntityRef | null, camera: THREE.Camera): void {
    if (!entity || !entity.capabilities.hasFacing) {
      this.hideHeadingHandle();
      return;
    }

    const isNaval = entity.capabilities.domain === 'WATER';
    const baseY = isNaval ? 6.0 : Math.max(2.0, this.terrain.getTerrainHeight(entity.x, entity.z) + 4.5);
    const origin = new THREE.Vector3(entity.x, baseY, entity.z);
    const camDist = camera.position.distanceTo(origin);
    const adaptiveScale = THREE.MathUtils.clamp(camDist / 900, 0.75, 4.2);

    const reach = Math.max(entity.footprintRadius * 1.38 + 26, 46 * adaptiveScale);
    const headLen = 11.5 * adaptiveScale;
    const shaftLen = Math.max(12, reach - headLen * 0.5);

    this.handleShaft.scale.set(adaptiveScale * 0.85, adaptiveScale * 0.85, shaftLen);
    this.handleShaft.position.set(0, 0, shaftLen * 0.5);

    this.handleHead.scale.setScalar(adaptiveScale);
    this.handleHead.position.set(0, 0, shaftLen + headLen * 0.3);

    const orbScale = adaptiveScale * (this.handleActive ? 1.32 : this.handleHovered ? 1.2 : 1.0);
    this.handleOrb.scale.setScalar(orbScale);
    this.handleOrb.position.set(0, 0, reach + headLen * 0.55);

    this.handleShaftMat.color.setHex(this.handleActive || this.handleHovered ? 0xffffff : 0xfbbf24);
    this.handleOrbMat.color.setHex(this.handleActive ? 0x4ade80 : this.handleHovered ? 0xffffff : 0xfef08a);

    this.handleRoot.position.copy(origin);
    this.handleRoot.rotation.y = entity.heading;
    this.handleRoot.visible = true;
    this.handleVisible = true;

    // Cache world-space handle tip for crisp screen-space hit-testing
    const tipDist = reach + headLen * 0.55;
    this.handleTipWorld.set(
      entity.x + Math.sin(entity.heading) * tipDist,
      baseY,
      entity.z + Math.cos(entity.heading) * tipDist
    );
  }

  public hideHeadingHandle(): void {
    this.handleRoot.visible = false;
    this.handleVisible = false;
    this.handleHovered = false;
    this.handleActive = false;
  }

  public setHeadingHandleState(hovered: boolean, active: boolean): void {
    this.handleHovered = hovered;
    this.handleActive = active;
  }

  public isPointOverHeadingHandle(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    viewportW: number,
    viewportH: number
  ): boolean {
    if (!this.handleVisible) return false;
    const proj = this.handleTipWorld.clone().project(camera);
    if (proj.z < -1 || proj.z > 1) return false;
    const sx = (proj.x * 0.5 + 0.5) * viewportW;
    const sy = (-proj.y * 0.5 + 0.5) * viewportH;
    return Math.hypot(clientX - sx, clientY - sy) <= 22;
  }

  /**
   * Renders lightweight read-only range/arc outlines for ALL armed entities on the map
   * while the user holds the Alt key ("透视全图火力网").
   */
  public setFirepowerWebVisible(visible: boolean, map: MapConfig | null): void {
    if (!visible || !map) {
      if (this.firepowerWebVisible) {
        this.clearGroup(this.firepowerWebRoot);
        this.firepowerWebRoot.visible = false;
        this.firepowerWebVisible = false;
      }
      return;
    }

    if (this.firepowerWebVisible) return; // already built for current Alt hold
    this.clearGroup(this.firepowerWebRoot);

    const entities = collectMapEntities(map);
    for (const e of entities) {
      if (e.capabilities.combatVisual === 'NONE' || e.range <= 0) continue;
      const halfDeg = THREE.MathUtils.clamp(e.yawHalfArcDeg, 5, 180);
      const fullCircle = halfDeg >= 179;
      const colorHex =
        e.fleet === 'teamA'
          ? fullCircle
            ? 0xff6b4a
            : 0xfb923c
          : fullCircle
          ? 0x38bdf8
          : 0xfacc15;
      const segs = fullCircle ? 48 : Math.max(18, Math.round((halfDeg * 2) / 5));
      const halfRad = THREE.MathUtils.degToRad(halfDeg);
      const y = e.capabilities.domain === 'WATER' ? 2.6 : Math.max(2.6, this.terrain.getTerrainHeight(e.x, e.z) + 3.0);

      const pts: THREE.Vector3[] = [];
      if (!fullCircle) pts.push(new THREE.Vector3(0, 0, 0));
      for (let i = 0; i <= segs; i++) {
        const a = -halfRad + ((halfRad * 2) * i) / segs;
        pts.push(new THREE.Vector3(Math.sin(a) * e.range, 0, Math.cos(a) * e.range));
      }
      if (!fullCircle) pts.push(new THREE.Vector3(0, 0, 0));

      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: fullCircle ? 0.34 : 0.65 })
      );
      line.position.set(e.x, y, e.z);
      line.rotation.y = e.heading;
      this.firepowerWebRoot.add(line);
    }

    this.firepowerWebRoot.visible = true;
    this.firepowerWebVisible = true;
  }
}
