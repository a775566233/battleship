import * as THREE from 'three';
import { FleetSide, RTSOrder, SelectableUnitInfo, ShipClassId, ShipDeploymentPose } from '../types';
import { Battleship } from './Battleship';
import { DEPLOY_ZONES, DeployZoneBox, isInsideDeploymentZone } from '../services/StorageManager';
import { SHIP_CATALOG } from '../config/ships';
import { UnitControlMode } from './UnitControlState';

/**
 * RTS Command & Zone-Restricted Pre-Battle Deployment 3D Controller
 * - In Sandbox & PVP battle modes: manages unit selection rings, multi-segment Shift waypoint polylines,
 *   battle-line drag previews, command ripples, island assault highlights, and focus-fire target reticles.
 * - In Deployment phase: renders strict Red/Blue faction deployment zones.
 */
export interface TacticalOrderLine {
  id: string;
  fleet: FleetSide;
  kind: 'move' | 'attack' | 'assault';
  from: THREE.Vector3;
  to: THREE.Vector3;
  waypoints?: THREE.Vector3[];
}

export interface BattleLineSlot {
  x: number;
  z: number;
  heading: number;
}

interface CommandRipple {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  baseRadius: number;
}

export class RTSController {
  private scene: THREE.Scene;
  private rtsRoot = new THREE.Group();
  private deployRoot = new THREE.Group();

  // Active RTS selection (all unit kinds; selectedShipIds stays synced with selected ship IDs)
  public selectedShipIds = new Set<string>();
  public selectedUnitIds = new Set<string>();
  private selectionRings = new Map<string, THREE.Mesh>();
  private unitSelectionRings = new Map<string, THREE.Mesh>();
  private waypointMarkers = new Map<string, { group: THREE.Group; line: THREE.Line; rings: THREE.Mesh[] }>();
  private attackLines = new Map<string, THREE.Line>();
  private extraOrderMarkers = new Map<string, { ring: THREE.Mesh; line: THREE.Line; kind: string }>();
  private targetReticles = new Map<string, THREE.Mesh>();
  private battleLinePreviewGroup = new THREE.Group();
  private islandHoverGroup = new THREE.Group();
  private lastHoverIslandKey = '';
  private commandRipples: CommandRipple[] = [];
  private lastVisualTime = 0;

  // Deployment Editor state
  public deploymentActive = false;
  public deployFleet: FleetSide = 'teamA';
  public restrictToFaction = true;
  public activeDeployZones: Record<FleetSide, DeployZoneBox> = {
    teamA: { ...DEPLOY_ZONES.teamA },
    teamB: { ...DEPLOY_ZONES.teamB },
  };
  public deployments: Record<FleetSide, ShipDeploymentPose[]> = { teamA: [], teamB: [] };
  public selectedDeploySlot: { fleet: FleetSide; idx: number } | null = null;
  private deployMarkers: THREE.Group[] = [];
  private zoneGroup = new THREE.Group();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.rtsRoot);
    this.rtsRoot.add(this.battleLinePreviewGroup);
    this.rtsRoot.add(this.islandHoverGroup);
    this.battleLinePreviewGroup.visible = false;
    this.islandHoverGroup.visible = false;
    this.scene.add(this.deployRoot);
    this.deployRoot.add(this.zoneGroup);
    this.deployRoot.visible = false;
  }

  public clearSelection(): void {
    this.selectedShipIds.clear();
    this.selectedUnitIds.clear();
  }

  public selectShip(shipId: string, additive = false): void {
    if (!additive) {
      this.selectedShipIds.clear();
      this.selectedUnitIds.clear();
    }
    this.selectedShipIds.add(shipId);
    this.selectedUnitIds.add(shipId);
  }

  public selectUnit(unit: SelectableUnitInfo, additive = false): void {
    if (!additive) {
      this.selectedShipIds.clear();
      this.selectedUnitIds.clear();
    }
    this.selectedUnitIds.add(unit.id);
    if (unit.kind === 'ship') {
      this.selectedShipIds.add(unit.id);
    }
  }

  public selectUnits(units: SelectableUnitInfo[], additive = false): void {
    if (!additive) {
      this.selectedShipIds.clear();
      this.selectedUnitIds.clear();
    }
    for (const u of units) {
      this.selectedUnitIds.add(u.id);
      if (u.kind === 'ship') {
        this.selectedShipIds.add(u.id);
      }
    }
  }

  public selectAllFleet(ships: Battleship[], fleet: FleetSide | 'both'): void {
    this.selectedShipIds.clear();
    this.selectedUnitIds.clear();
    for (const s of ships) {
      if (s.isSinking()) continue;
      if (fleet === 'both' || s.config.fleet === fleet) {
        this.selectedShipIds.add(s.config.id);
        this.selectedUnitIds.add(s.config.id);
      }
    }
  }

  public selectAllUnits(units: SelectableUnitInfo[], fleet: FleetSide | 'both'): void {
    this.selectedShipIds.clear();
    this.selectedUnitIds.clear();
    for (const u of units) {
      if (fleet === 'both' || u.fleet === fleet) {
        this.selectedUnitIds.add(u.id);
        if (u.kind === 'ship') {
          this.selectedShipIds.add(u.id);
        }
      }
    }
  }

  public applyOrderToShips(
    shipIds: string[],
    order: RTSOrder,
    allShips: Battleship[],
    allowedFleet: FleetSide | 'both',
    append = false
  ): number {
    const byId = new Map(allShips.map((s) => [s.config.id, s]));
    const targets: Battleship[] = [];
    for (const id of shipIds) {
      const sh = byId.get(id);
      if (!sh || sh.isSinking()) continue;
      if (allowedFleet !== 'both' && sh.config.fleet !== allowedFleet) continue;
      targets.push(sh);
    }
    if (targets.length === 0) return 0;

    if (order.kind === 'stop') {
      for (const s of targets) {
        s.controlState.clearOrders();
        if (s.controlState.mode === 'MANUAL_TEMP') {
          s.controlState.mode = 'AI_AUTO';
        }
      }
      return targets.length;
    }

    if (order.kind === 'move' && order.targetPos) {
      if (!Number.isFinite(order.targetPos.x) || !Number.isFinite(order.targetPos.z)) return 0;
      // Spread multi-ship formation offsets cleanly around clicked destination so ships don't pile onto one dot
      const spacing = 220;
      const half = ((targets.length - 1) * spacing) * 0.5;
      targets.forEach((s, i) => {
        const refX = append && s.controlState.waypoints.length > 0
          ? s.controlState.waypoints[s.controlState.waypoints.length - 1].x
          : s.position.x;
        const refZ = append && s.controlState.waypoints.length > 0
          ? s.controlState.waypoints[s.controlState.waypoints.length - 1].z
          : s.position.z;
        const dx = order.targetPos!.x - refX;
        const dz = order.targetPos!.z - refZ;
        const len = Math.hypot(dx, dz);
        const perpX = len > 1e-4 ? dz / len : 0;
        const perpZ = len > 1e-4 ? -dx / len : 1;
        const off = i * spacing - half;
        s.controlState.issueMoveOrder(
          {
            x: order.targetPos!.x + perpX * off,
            z: order.targetPos!.z + perpZ * off,
          },
          append
        );
      });
      return targets.length;
    }

    if ((order.kind === 'attack_ship' || order.kind === 'air_strike') && order.targetShipId) {
      for (const s of targets) {
        s.controlState.issueAttackOrder(order.targetShipId, append);
      }
      return targets.length;
    }

    return 0;
  }

  public toggleControlModeForShips(
    shipIds: string[],
    allShips: Battleship[],
    allowedFleet: FleetSide | 'both'
  ): Array<{ id: string; label: string; mode: UnitControlMode }> {
    const byId = new Map(allShips.map((s) => [s.config.id, s]));
    const changed: Array<{ id: string; label: string; mode: UnitControlMode }> = [];
    for (const id of shipIds) {
      const sh = byId.get(id);
      if (!sh || sh.isSinking()) continue;
      if (allowedFleet !== 'both' && sh.config.fleet !== allowedFleet) continue;
      const mode = sh.controlState.toggleWithKey();
      changed.push({ id: sh.config.id, label: sh.config.nameCn, mode });
    }
    return changed;
  }

  /**
   * Computes naval battle-line slots along the drag segment [start -> end] with bow/broadside heading
   * aligned perpendicular to the line (or along drag direction when count === 1).
   */
  public computeBattleLineSlots(
    start: THREE.Vector3,
    end: THREE.Vector3,
    count: number
  ): BattleLineSlot[] {
    const dx = end.x - start.x;
    const dz = end.z - start.z;
    const dragLen = Math.hypot(dx, dz);
    if (count <= 1) {
      const heading = dragLen > 5 ? Math.atan2(dx, dz) : 0;
      return [{ x: start.x, z: start.z, heading }];
    }
    const dirX = dragLen > 1 ? dx / dragLen : 1;
    const dirZ = dragLen > 1 ? dz / dragLen : 0;
    // Heading along the line of battle (column / battle-line bearing)
    const lineHeading = Math.atan2(dirX, dirZ);
    const minSpacing = 210;
    const span = Math.max(dragLen, minSpacing * (count - 1));
    const slots: BattleLineSlot[] = [];
    for (let i = 0; i < count; i++) {
      const t = count <= 1 ? 0 : i / (count - 1);
      slots.push({
        x: start.x + dirX * (t * span),
        z: start.z + dirZ * (t * span),
        heading: lineHeading,
      });
    }
    return slots;
  }

  /**
   * Assigns ships to battle-line slots using minimal-distance greedy matching so ships don't cross paths.
   */
  public applyFormationOrderToShips(
    shipIds: string[],
    slots: BattleLineSlot[],
    allShips: Battleship[],
    allowedFleet: FleetSide | 'both',
    append = false
  ): number {
    const byId = new Map(allShips.map((s) => [s.config.id, s]));
    const targets: Battleship[] = [];
    for (const id of shipIds) {
      const sh = byId.get(id);
      if (!sh || sh.isSinking()) continue;
      if (allowedFleet !== 'both' && sh.config.fleet !== allowedFleet) continue;
      targets.push(sh);
    }
    if (targets.length === 0 || slots.length === 0) return 0;

    const remainingSlots = slots.map((sl, idx) => ({ sl, idx }));
    for (const s of targets) {
      if (remainingSlots.length === 0) break;
      let bestI = 0;
      let bestD = Infinity;
      const refX = append && s.controlState.waypoints.length > 0
        ? s.controlState.waypoints[s.controlState.waypoints.length - 1].x
        : s.position.x;
      const refZ = append && s.controlState.waypoints.length > 0
        ? s.controlState.waypoints[s.controlState.waypoints.length - 1].z
        : s.position.z;
      for (let i = 0; i < remainingSlots.length; i++) {
        const d = Math.hypot(remainingSlots[i].sl.x - refX, remainingSlots[i].sl.z - refZ);
        if (d < bestD) {
          bestD = d;
          bestI = i;
        }
      }
      const chosen = remainingSlots.splice(bestI, 1)[0].sl;
      s.controlState.issueMoveOrder(
        { x: chosen.x, z: chosen.z, desiredHeading: chosen.heading },
        append
      );
    }
    return targets.length;
  }

  private static disposeGroupChildren(group: THREE.Group): void {
    while (group.children.length > 0) {
      const c = group.children.pop()!;
      group.remove(c);
      c.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    }
  }

  public showBattleLinePreview(start: THREE.Vector3, end: THREE.Vector3, count: number): BattleLineSlot[] {
    RTSController.disposeGroupChildren(this.battleLinePreviewGroup);
    const slots = this.computeBattleLineSlots(start, end, Math.max(1, count));
    if (slots.length >= 2) {
      const linePts = [
        new THREE.Vector3(slots[0].x, 2.8, slots[0].z),
        new THREE.Vector3(slots[slots.length - 1].x, 2.8, slots[slots.length - 1].z),
      ];
      const spine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(linePts),
        new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.75 })
      );
      this.battleLinePreviewGroup.add(spine);
    }

    for (const sl of slots) {
      const g = new THREE.Group();
      g.position.set(sl.x, 2.6, sl.z);
      g.rotation.y = sl.heading;

      // Translucent ship-silhouette diamond
      const hullShape = new THREE.Shape();
      hullShape.moveTo(0, 70);
      hullShape.lineTo(18, 22);
      hullShape.lineTo(15, -62);
      hullShape.lineTo(-15, -62);
      hullShape.lineTo(-18, 22);
      hullShape.closePath();
      const hullGeo = new THREE.ShapeGeometry(hullShape);
      hullGeo.rotateX(Math.PI / 2);
      const hullMesh = new THREE.Mesh(
        hullGeo,
        new THREE.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      g.add(hullMesh);

      // Bow heading arrow
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(16, 40, 4),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.88 })
      );
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 1.5, 92);
      g.add(arrow);

      // Broadside firing tick marks (left & right)
      const tickGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-42, 1, 0),
        new THREE.Vector3(-22, 1, 0),
        new THREE.Vector3(22, 1, 0),
        new THREE.Vector3(42, 1, 0),
      ]);
      const ticks = new THREE.LineSegments(
        tickGeo,
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      );
      g.add(ticks);

      this.battleLinePreviewGroup.add(g);
    }

    this.battleLinePreviewGroup.visible = true;
    return slots;
  }

  public hideBattleLinePreview(): void {
    this.battleLinePreviewGroup.visible = false;
  }

  public spawnCommandRipple(pos: THREE.Vector3, kind: 'move' | 'attack' | 'assault' = 'move'): void {
    const col = kind === 'attack' ? 0xef4444 : kind === 'assault' ? 0x22d3ee : 0x34d399;
    const baseRadius = kind === 'assault' ? 55 : 28;
    const geo = new THREE.RingGeometry(baseRadius * 0.78, baseRadius, 28);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, Math.max(2.2, pos.y + 1.4), pos.z);
    this.rtsRoot.add(mesh);
    this.commandRipples.push({ mesh, age: 0, maxAge: 0.75, baseRadius });
  }

  public showIslandAssaultHighlight(island: { x: number; z: number; avoidRadius: number } | null): void {
    const key = island ? `${Math.round(island.x)}:${Math.round(island.z)}:${Math.round(island.avoidRadius)}` : '';
    if (key === this.lastHoverIslandKey) return;
    this.lastHoverIslandKey = key;
    RTSController.disposeGroupChildren(this.islandHoverGroup);
    if (!island) {
      this.islandHoverGroup.visible = false;
      return;
    }
    const r = Math.max(180, island.avoidRadius * 1.02);
    const ringGeo = new THREE.RingGeometry(r * 0.94, r, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.position.set(island.x, 3.5, island.z);
    this.islandHoverGroup.add(ring);
    this.islandHoverGroup.visible = true;
  }

  public updateRTSVisuals(
    allShips: Battleship[],
    battleTime: number,
    enabled: boolean,
    allUnits: SelectableUnitInfo[] = [],
    extraOrderLines: TacticalOrderLine[] = [],
    viewerFleet: FleetSide | 'both' = 'both',
    hoveredUnitId: string | null = null,
    showAllFriendlyRoutes = false
  ): void {
    this.rtsRoot.visible = enabled && !this.deploymentActive;
    if (!this.rtsRoot.visible) return;

    const isFriendly = (fleet: FleetSide): boolean =>
      viewerFleet === 'both' || fleet === viewerFleet;
    const shouldShowRoute = (id: string, fleet: FleetSide): boolean =>
      isFriendly(fleet) &&
      (showAllFriendlyRoutes || this.selectedUnitIds.has(id) || hoveredUnitId === id);

    const aliveIds = new Set<string>();
    const focusedTargets = new Set<string>();
    const shipMap = new Map<string, Battleship>();
    for (const s of allShips) {
      shipMap.set(s.config.id, s);
      if (!s.isSinking()) aliveIds.add(s.config.id);
    }

    // Prune dead ship selections
    for (const id of Array.from(this.selectedShipIds)) {
      if (!aliveIds.has(id)) {
        this.selectedShipIds.delete(id);
        this.selectedUnitIds.delete(id);
      }
    }

    // Build lookup for non-ship selectable units (aircraft, ground, landing craft, batteries, etc.)
    const nonShipMap = new Map<string, SelectableUnitInfo>();
    for (const u of allUnits) {
      if (u.kind !== 'ship') nonShipMap.set(u.id, u);
    }
    if (allUnits.length > 0) {
      for (const id of Array.from(this.selectedUnitIds)) {
        if (!aliveIds.has(id) && !nonShipMap.has(id)) {
          this.selectedUnitIds.delete(id);
        }
      }
    }

    // 1b. Selection rings under selected non-ship units (aircraft, ground units, landing craft, fortifications)
    for (const [id, mesh] of this.unitSelectionRings.entries()) {
      if (!this.selectedUnitIds.has(id) || !nonShipMap.has(id)) {
        this.rtsRoot.remove(mesh);
        this.unitSelectionRings.delete(id);
      }
    }
    for (const id of this.selectedUnitIds) {
      const u = nonShipMap.get(id);
      if (!u) continue;
      let ring = this.unitSelectionRings.get(id);
      if (!ring) {
        const r =
          u.kind === 'aircraft'
            ? 22
            : u.kind === 'airfield'
            ? 85
            : u.kind === 'battery'
            ? 38
            : u.kind === 'landing_craft'
            ? 24
            : 18;
        const geo = new THREE.RingGeometry(r * 0.82, r, 24);
        geo.rotateX(-Math.PI / 2);
        const col = u.fleet === 'teamA' ? 0x34d399 : 0x38bdf8;
        const mat = new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.88,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        ring = new THREE.Mesh(geo, mat);
        this.rtsRoot.add(ring);
        this.unitSelectionRings.set(id, ring);
      }
      ring.position.set(u.position.x, u.kind === 'aircraft' ? u.position.y - 2 : u.position.y + 1.5, u.position.z);
      const pulse = 1 + Math.sin(battleTime * 6) * 0.06;
      ring.scale.set(pulse, 1, pulse);
    }

    // 1. Selection rings under selected ships
    for (const [id, mesh] of this.selectionRings.entries()) {
      if (!this.selectedShipIds.has(id) || !aliveIds.has(id)) {
        this.rtsRoot.remove(mesh);
        this.selectionRings.delete(id);
      }
    }
    for (const id of this.selectedShipIds) {
      const s = shipMap.get(id);
      if (!s) continue;
      let ring = this.selectionRings.get(id);
      if (!ring) {
        const r = Math.max(48, s.config.length * 0.62);
        const geo = new THREE.RingGeometry(r * 0.88, r, 36);
        geo.rotateX(-Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        ring = new THREE.Mesh(geo, mat);
        this.rtsRoot.add(ring);
        this.selectionRings.set(id, ring);
      }
      ring.position.set(s.position.x, 1.4, s.position.z);
      const pulse = 1 + Math.sin(battleTime * 5) * 0.04;
      ring.scale.set(pulse, 1, pulse);
    }

    // 0. Animate expanding command ripples
    const visDt = Math.min(0.1, Math.max(0.001, battleTime - this.lastVisualTime));
    this.lastVisualTime = battleTime;
    for (let i = this.commandRipples.length - 1; i >= 0; i--) {
      const rip = this.commandRipples[i];
      rip.age += visDt;
      const t = rip.age / rip.maxAge;
      if (t >= 1) {
        this.rtsRoot.remove(rip.mesh);
        rip.mesh.geometry.dispose();
        (rip.mesh.material as THREE.Material).dispose();
        this.commandRipples.splice(i, 1);
      } else {
        const sc = 0.6 + t * 2.2;
        rip.mesh.scale.set(sc, 1, sc);
        (rip.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
      }
    }

    // 2. Multi-segment Shift Waypoint polylines & node rings (ONLY for friendly ships when selected, hovered, or Alt held!)
    const activeWpShipIds = new Set<string>();
    for (const s of allShips) {
      if (s.isSinking()) continue;
      if (!shouldShowRoute(s.config.id, s.config.fleet)) continue;
      if (s.rtsAttackTargetId && aliveIds.has(s.rtsAttackTargetId)) {
        focusedTargets.add(s.rtsAttackTargetId);
      }
      const wps = s.controlState.waypoints;
      if (wps.length === 0) continue;
      activeWpShipIds.add(s.config.id);

      let wpObj = this.waypointMarkers.get(s.config.id);
      const col = s.config.fleet === 'teamA' ? 0xfbbf24 : 0x38bdf8;
      if (!wpObj || wpObj.rings.length !== wps.length) {
        if (wpObj) {
          this.rtsRoot.remove(wpObj.group);
          wpObj.line.geometry.dispose();
          for (const r of wpObj.rings) r.geometry.dispose();
        }
        const group = new THREE.Group();
        const pts: THREE.Vector3[] = [new THREE.Vector3(s.position.x, 3.0, s.position.z)];
        const rings: THREE.Mesh[] = [];
        for (let i = 0; i < wps.length; i++) {
          const isFinal = i === wps.length - 1;
          const rGeo = new THREE.RingGeometry(isFinal ? 20 : 12, isFinal ? 32 : 20, 22);
          rGeo.rotateX(-Math.PI / 2);
          const ring = new THREE.Mesh(
            rGeo,
            new THREE.MeshBasicMaterial({
              color: col,
              transparent: true,
              opacity: isFinal ? 0.88 : 0.65,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          group.add(ring);
          rings.push(ring);
          pts.push(new THREE.Vector3(wps[i].x, 3.0, wps[i].z));
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
        );
        group.add(line);
        this.rtsRoot.add(group);
        wpObj = { group, line, rings };
        this.waypointMarkers.set(s.config.id, wpObj);
      }

      const posAttr = wpObj.line.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, s.position.x, 3.0, s.position.z);
      for (let i = 0; i < wps.length; i++) {
        wpObj.rings[i].position.set(wps[i].x, 1.8, wps[i].z);
        posAttr.setXYZ(i + 1, wps[i].x, 3.0, wps[i].z);
      }
      posAttr.needsUpdate = true;
    }
    for (const [id, wp] of this.waypointMarkers.entries()) {
      if (!activeWpShipIds.has(id)) {
        this.rtsRoot.remove(wp.group);
        wp.line.geometry.dispose();
        for (const r of wp.rings) r.geometry.dispose();
        this.waypointMarkers.delete(id);
      }
    }

    // 3. Focus-fire target reticles AND crimson attack lines (STRICTLY friendly selected / hovered / Alt held!)
    const activeAttackLineIds = new Set<string>();
    for (const s of allShips) {
      if (s.isSinking() || !s.rtsAttackTargetId || !aliveIds.has(s.rtsAttackTargetId)) continue;
      if (!shouldShowRoute(s.config.id, s.config.fleet)) continue;
      const target = shipMap.get(s.rtsAttackTargetId);
      if (!target) continue;
      const key = s.config.id;
      activeAttackLineIds.add(key);
      let line = this.attackLines.get(key);
      if (!line) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        line = new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.78 })
        );
        this.rtsRoot.add(line);
        this.attackLines.set(key, line);
      }
      const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, s.position.x, 4.5, s.position.z);
      posAttr.setXYZ(1, target.position.x, 4.5, target.position.z);
      posAttr.needsUpdate = true;
    }
    for (const [id, line] of this.attackLines.entries()) {
      if (!activeAttackLineIds.has(id)) {
        this.rtsRoot.remove(line);
        line.geometry.dispose();
        this.attackLines.delete(id);
      }
    }

    // 4. Extra tactical order lines (STRICTLY friendly units when selected / hovered / Alt held — ZERO enemy route leakage!)
    const activeExtraIds = new Set<string>();
    for (const ol of extraOrderLines) {
      if (!shouldShowRoute(ol.id, ol.fleet)) continue;
      activeExtraIds.add(ol.id);
      const col = ol.kind === 'attack' ? 0xef4444 : ol.kind === 'assault' ? 0x22d3ee : 0x34d399;
      const pts: THREE.Vector3[] = [
        new THREE.Vector3(ol.from.x, Math.max(3.0, ol.from.y + 2.0), ol.from.z),
      ];
      if (ol.waypoints && ol.waypoints.length > 0) {
        for (const w of ol.waypoints) {
          pts.push(new THREE.Vector3(w.x, Math.max(3.0, w.y + 2.0), w.z));
        }
      } else {
        pts.push(new THREE.Vector3(ol.to.x, Math.max(3.0, ol.to.y + 2.0), ol.to.z));
      }

      let m = this.extraOrderMarkers.get(ol.id);
      const curCount = m ? (m.line.geometry.getAttribute('position') as THREE.BufferAttribute).count : 0;
      if (m && (m.kind !== ol.kind || curCount !== pts.length)) {
        this.rtsRoot.remove(m.ring);
        this.rtsRoot.remove(m.line);
        m.ring.geometry.dispose();
        m.line.geometry.dispose();
        this.extraOrderMarkers.delete(ol.id);
        m = undefined;
      }
      if (!m) {
        const rGeo = new THREE.RingGeometry(14, 24, 20);
        rGeo.rotateX(-Math.PI / 2);
        const ring = new THREE.Mesh(
          rGeo,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
        );
        const lGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(
          lGeo,
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
        );
        this.rtsRoot.add(ring, line);
        m = { ring, line, kind: ol.kind };
        this.extraOrderMarkers.set(ol.id, m);
      }
      m.ring.position.set(ol.to.x, Math.max(2.0, ol.to.y + 1.5), ol.to.z);
      const pulse = 1 + Math.sin(battleTime * 5.5) * 0.1;
      m.ring.scale.set(pulse, 1, pulse);
      const posAttr = m.line.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let k = 0; k < pts.length; k++) {
        posAttr.setXYZ(k, pts[k].x, pts[k].y, pts[k].z);
      }
      posAttr.needsUpdate = true;
    }
    for (const [id, m] of this.extraOrderMarkers.entries()) {
      if (!activeExtraIds.has(id)) {
        this.rtsRoot.remove(m.ring);
        this.rtsRoot.remove(m.line);
        m.ring.geometry.dispose();
        m.line.geometry.dispose();
        this.extraOrderMarkers.delete(id);
      }
    }

    for (const [id, mesh] of this.targetReticles.entries()) {
      if (!focusedTargets.has(id)) {
        this.rtsRoot.remove(mesh);
        this.targetReticles.delete(id);
      }
    }
    for (const tid of focusedTargets) {
      const t = shipMap.get(tid);
      if (!t) continue;
      let ret = this.targetReticles.get(tid);
      if (!ret) {
        const r = Math.max(52, t.config.length * 0.66);
        const geo = new THREE.RingGeometry(r * 0.86, r, 6);
        geo.rotateX(-Math.PI / 2);
        ret = new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.82,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        this.rtsRoot.add(ret);
        this.targetReticles.set(tid, ret);
      }
      ret.position.set(t.position.x, 1.6, t.position.z);
      ret.rotation.y = battleTime * 0.9;
    }
  }

  // =========================================================================
  // PRE-BATTLE FREE DEPLOYMENT VISUALIZER (with Strict Faction Zones!)
  // =========================================================================
  public enterDeployment(
    myFleet: FleetSide,
    restrictToFaction: boolean,
    teamADeploys: ShipDeploymentPose[],
    teamBDeploys: ShipDeploymentPose[],
    showOpponent = false,
    zones?: Record<FleetSide, DeployZoneBox>
  ): void {
    this.deploymentActive = true;
    this.deployFleet = myFleet;
    this.restrictToFaction = restrictToFaction;
    this.activeDeployZones = zones
      ? { teamA: { ...zones.teamA }, teamB: { ...zones.teamB } }
      : { teamA: { ...DEPLOY_ZONES.teamA }, teamB: { ...DEPLOY_ZONES.teamB } };
    this.deployments = {
      teamA: teamADeploys.map((d) => ({ ...d })),
      teamB: teamBDeploys.map((d) => ({ ...d })),
    };
    this.selectedDeploySlot =
      this.deployments[myFleet].length > 0 ? { fleet: myFleet, idx: 0 } : null;
    this.deployRoot.visible = true;
    this.rtsRoot.visible = false;
    this.rebuildZoneOverlays();
    this.rebuildDeployMarkers(showOpponent);
  }

  public exitDeployment(): void {
    this.deploymentActive = false;
    this.deployRoot.visible = false;
    this.clearDeployMarkers();
  }

  public tryPlaceSelectedShip(
    worldX: number,
    worldZ: number,
    showOpponent = false
  ): { ok: boolean; error?: string } {
    if (!this.selectedDeploySlot) return { ok: false, error: '请先在左侧选择一艘要部署的战舰' };
    const { fleet, idx } = this.selectedDeploySlot;
    if (this.restrictToFaction && !isInsideDeploymentZone(fleet, worldX, worldZ, this.activeDeployZones)) {
      return {
        ok: false,
        error: '超出部署区域',
      };
    }
    const pose = this.deployments[fleet][idx];
    if (!pose) return { ok: false };
    pose.x = Math.round(worldX);
    pose.z = Math.round(worldZ);
    this.rebuildDeployMarkers(showOpponent);
    return { ok: true };
  }

  public rotateSelectedShip(deltaRad: number, showOpponent = false): void {
    if (!this.selectedDeploySlot) return;
    const pose = this.deployments[this.selectedDeploySlot.fleet][this.selectedDeploySlot.idx];
    if (!pose) return;
    pose.heading += deltaRad;
    this.rebuildDeployMarkers(showOpponent);
  }

  public setSelectedDeploySlot(fleet: FleetSide, idx: number, showOpponent = false): void {
    if (this.restrictToFaction && fleet !== this.deployFleet) return;
    if (!this.deployments[fleet][idx]) return;
    this.selectedDeploySlot = { fleet, idx };
    this.rebuildDeployMarkers(showOpponent);
  }

  private clearDeployMarkers(): void {
    for (const g of this.deployMarkers) this.deployRoot.remove(g);
    this.deployMarkers = [];
  }

  private rebuildZoneOverlays(): void {
    while (this.zoneGroup.children.length > 0) {
      this.zoneGroup.remove(this.zoneGroup.children[0]);
    }
    if (!this.restrictToFaction) return;

    const addZoneBox = (box: { minX: number; maxX: number; minZ: number; maxZ: number }, color: number, isMine: boolean) => {
      const w = box.maxX - box.minX;
      const d = box.maxZ - box.minZ;
      const cx = (box.minX + box.maxX) * 0.5;
      const cz = (box.minZ + box.maxZ) * 0.5;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: isMine ? 0.14 : 0.06,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(cx, 1.2, cz);
      this.zoneGroup.add(plane);

      const borderPts = [
        new THREE.Vector3(box.minX, 2.5, box.minZ),
        new THREE.Vector3(box.maxX, 2.5, box.minZ),
        new THREE.Vector3(box.maxX, 2.5, box.maxZ),
        new THREE.Vector3(box.minX, 2.5, box.maxZ),
      ];
      const border = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(borderPts),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: isMine ? 0.95 : 0.45 })
      );
      this.zoneGroup.add(border);
    };

    addZoneBox(this.activeDeployZones.teamA, 0xff5a3d, this.deployFleet === 'teamA');
    addZoneBox(this.activeDeployZones.teamB, 0x38bdf8, this.deployFleet === 'teamB');
  }

  public rebuildEconomyDeployMarkers(
    ships: Array<{ id: string; classId: ShipClassId; x: number; z: number; heading: number }>,
    landUnits: Array<{ id: string; kind: string; x: number; z: number; heading: number; y: number }>,
    fleet: FleetSide,
    selectedId: string | null
  ): void {
    this.clearDeployMarkers();
    const col = fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;

    for (const s of ships) {
      const isSel = selectedId === s.id;
      const meta = SHIP_CATALOG.find((m) => m.classId === s.classId);
      const len = meta?.category === 'BB' || meta?.category === 'CV' ? 210 : meta?.category === 'CA' || meta?.category === 'CL' ? 165 : 115;
      const beam = len * 0.16;
      const g = new THREE.Group();
      g.position.set(s.x, 3.0, s.z);
      g.rotation.y = s.heading;
      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(beam, 12, len),
        new THREE.MeshBasicMaterial({ color: isSel ? 0x34d399 : col, transparent: true, opacity: isSel ? 0.9 : 0.62 })
      );
      hull.position.y = 6;
      g.add(hull);
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(beam * 0.9, 46, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 8, len * 0.5 + 26);
      g.add(arrow);
      if (isSel) {
        const ringGeo = new THREE.RingGeometry(len * 0.56, len * 0.65, 32);
        ringGeo.rotateX(-Math.PI / 2);
        g.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })));
      }
      this.deployRoot.add(g);
      this.deployMarkers.push(g);
    }

    for (const l of landUnits) {
      const isSel = selectedId === l.id;
      const size = l.kind === 'airfield' ? 95 : l.kind === 'coastal_battery' ? 42 : l.kind === 'aa_fort' ? 32 : 26;
      const g = new THREE.Group();
      g.position.set(l.x, Math.max(2, l.y) + 3, l.z);
      g.rotation.y = l.heading;
      const body = new THREE.Mesh(
        l.kind === 'airfield'
          ? new THREE.BoxGeometry(36, 6, 150)
          : l.kind === 'aa_fort' || l.kind === 'coastal_battery'
          ? new THREE.CylinderGeometry(size * 0.45, size * 0.55, 10, 8)
          : new THREE.BoxGeometry(size * 0.7, 10, size),
        new THREE.MeshBasicMaterial({
          color: isSel ? 0x34d399 : l.kind === 'airfield' ? 0xfbbf24 : col,
          transparent: true,
          opacity: isSel ? 0.92 : 0.72,
        })
      );
      body.position.y = 5;
      g.add(body);
      if (isSel) {
        const ringGeo = new THREE.RingGeometry(size * 0.62, size * 0.74, 24);
        ringGeo.rotateX(-Math.PI / 2);
        g.add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })));
      }
      this.deployRoot.add(g);
      this.deployMarkers.push(g);
    }
  }

  public rebuildDeployMarkers(showOpponent = false): void {
    this.clearDeployMarkers();
    const fleetsToDraw: FleetSide[] = showOpponent || !this.restrictToFaction
      ? ['teamA', 'teamB']
      : [this.deployFleet];

    for (const fl of fleetsToDraw) {
      const col = fl === 'teamA' ? 0xff6b4a : 0x38bdf8;
      this.deployments[fl].forEach((pose, idx) => {
        const isSel = this.selectedDeploySlot?.fleet === fl && this.selectedDeploySlot?.idx === idx;
        const meta = SHIP_CATALOG.find((s) => s.classId === pose.classId);
        const len = meta?.category === 'BB' || meta?.category === 'CV' ? 210 : meta?.category === 'CA' || meta?.category === 'CL' ? 165 : 115;
        const beam = len * 0.16;

        const g = new THREE.Group();
        g.position.set(pose.x, 3.0, pose.z);
        g.rotation.y = pose.heading;

        // Ship ghost silhouette
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(beam, 12, len),
          new THREE.MeshBasicMaterial({ color: isSel ? 0x34d399 : col, transparent: true, opacity: isSel ? 0.85 : 0.55 })
        );
        hull.position.y = 6;
        g.add(hull);

        // Bow heading arrow
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(beam * 0.9, 48, 6),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        arrow.rotation.x = Math.PI / 2;
        arrow.position.set(0, 8, len * 0.5 + 28);
        g.add(arrow);

        // Selection ring
        if (isSel) {
          const ringGeo = new THREE.RingGeometry(len * 0.56, len * 0.65, 32);
          ringGeo.rotateX(-Math.PI / 2);
          const ring = new THREE.Mesh(
            ringGeo,
            new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
          );
          ring.position.y = 1.5;
          g.add(ring);
        }

        this.deployRoot.add(g);
        this.deployMarkers.push(g);
      });
    }
  }

  public getDeployShipLabel(cid: ShipClassId): string {
    return SHIP_CATALOG.find((s) => s.classId === cid)?.nameCn ?? cid;
  }

  public clearAll(): void {
    this.selectedShipIds.clear();
    for (const m of this.selectionRings.values()) this.rtsRoot.remove(m);
    this.selectionRings.clear();
    for (const wp of this.waypointMarkers.values()) {
      this.rtsRoot.remove(wp.group);
      wp.line.geometry.dispose();
      for (const r of wp.rings) r.geometry.dispose();
    }
    this.waypointMarkers.clear();
    for (const m of this.targetReticles.values()) this.rtsRoot.remove(m);
    this.targetReticles.clear();
    this.exitDeployment();
  }
}
