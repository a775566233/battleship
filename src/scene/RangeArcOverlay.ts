import * as THREE from 'three';
import { ShipClassId } from '../types';
import { SHIP_CATALOG } from '../config/ships';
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

export interface RangeArcSpec {
  x: number;
  y: number;
  z: number;
  /** World heading in radians where forward = (sin(heading), 0, cos(heading)) */
  heading: number;
  /** Weapon range in meters */
  range: number;
  /** Half horizontal firing arc in degrees (180 = full 360° circle; e.g. 45 = ±45° casemate/bunker sector) */
  yawHalfArcDeg: number;
  colorHex?: number;
}

export function getShipDisplayRange(classId: ShipClassId): number {
  const meta = SHIP_CATALOG.find((s) => s.classId === classId);
  if (!meta) return 2200;
  if (meta.category === 'CV') return 3600;
  if (meta.category === 'BB' || meta.category === 'BC') return 3200;
  if (meta.category === 'CA') return 2600;
  if (meta.category === 'CL') return 2200;
  if (meta.category === 'DD') return 1850;
  return 1450;
}

export function getLandUnitRangeAndArc(
  kind: string,
  opts?: { modelId?: string; weapon?: string; caliberMm?: number }
): { range: number; yawHalfArcDeg: number } {
  if (kind === 'coastal_battery') {
    const cb = opts?.modelId ? COASTAL_BATTERY_CATALOG[opts.modelId as CoastalBatteryModelId] : undefined;
    if (cb) return { range: cb.range, yawHalfArcDeg: cb.yawHalfArcDeg };
    return { range: 2600, yawHalfArcDeg: 180 };
  }
  if (kind === 'pillbox') return { range: 460, yawHalfArcDeg: 55 };
  if (kind === 'at_bunker') return { range: 720, yawHalfArcDeg: 45 };
  if (kind === 'trench') return { range: 360, yawHalfArcDeg: 65 };
  if (kind === 'aa_fort') {
    const aa = opts?.modelId ? AA_GUN_CATALOG[opts.modelId as AAGunModelId] : undefined;
    return { range: aa?.range ?? 1650, yawHalfArcDeg: 180 };
  }
  if (kind === 'tank') {
    const tk = opts?.modelId ? TANK_CATALOG[opts.modelId as TankModelId] : undefined;
    return { range: tk?.range ?? 520, yawHalfArcDeg: 180 };
  }
  if (kind === 'artillery') {
    const art = opts?.modelId ? ARTILLERY_CATALOG[opts.modelId as ArtilleryModelId] : undefined;
    return { range: art?.range ?? 1250, yawHalfArcDeg: 180 };
  }
  if (kind === 'infantry') {
    const w = opts?.weapon ?? 'mg';
    const r = w === 'mortar' ? 520 : w === 'flamethrower' ? 140 : w === 'grenade' ? 210 : 320;
    return { range: r, yawHalfArcDeg: 180 };
  }
  if (kind === 'airfield') return { range: 3600, yawHalfArcDeg: 180 };
  return { range: 600, yawHalfArcDeg: 180 };
}

/**
 * Lightweight reusable 3D visualizer for a selected/hovered unit's weapon range & horizontal firing arc.
 * Supports both 360° turrets/ships and limited-arc casemates/bunkers/pillboxes with live rotation feedback.
 */
export class RangeArcOverlay {
  private root = new THREE.Group();
  private lastKey = '';

  constructor(scene: THREE.Scene) {
    this.root.visible = false;
    this.root.renderOrder = 15;
    scene.add(this.root);
  }

  public hide(): void {
    this.root.visible = false;
    this.lastKey = '';
  }

  private clearMeshes(): void {
    while (this.root.children.length > 0) {
      const ch = this.root.children.pop()!;
      this.root.remove(ch);
      if ((ch as THREE.Mesh).geometry) (ch as THREE.Mesh).geometry.dispose();
      const mat = (ch as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    }
  }

  public show(spec: RangeArcSpec): void {
    const range = Math.max(40, spec.range);
    const halfDeg = THREE.MathUtils.clamp(spec.yawHalfArcDeg, 5, 180);
    const fullCircle = halfDeg >= 179;
    const colorHex = spec.colorHex ?? (fullCircle ? 0x38bdf8 : 0xfbbf24);
    const key = `${Math.round(range)}|${Math.round(halfDeg)}|${colorHex}`;

    if (key !== this.lastKey) {
      this.lastKey = key;
      this.clearMeshes();

      const segs = fullCircle ? 64 : Math.max(24, Math.round((halfDeg * 2) / 3));
      const halfRad = THREE.MathUtils.degToRad(halfDeg);
      const startA = -halfRad;
      const endA = halfRad;

      // 1. Filled translucent sector fan in local space (heading = 0 -> +Z)
      const positions: number[] = [];
      for (let i = 0; i < segs; i++) {
        const a0 = startA + ((endA - startA) * i) / segs;
        const a1 = startA + ((endA - startA) * (i + 1)) / segs;
        positions.push(0, 0, 0);
        positions.push(Math.sin(a0) * range, 0, Math.cos(a0) * range);
        positions.push(Math.sin(a1) * range, 0, Math.cos(a1) * range);
      }
      const fanGeo = new THREE.BufferGeometry();
      fanGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const fanMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: fullCircle ? 0.08 : 0.17,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.root.add(new THREE.Mesh(fanGeo, fanMat));

      // 2. Crisp perimeter outline (plus left/right limit rays for restricted firing arcs)
      const outlinePts: THREE.Vector3[] = [];
      if (!fullCircle) outlinePts.push(new THREE.Vector3(0, 0.4, 0));
      for (let i = 0; i <= segs; i++) {
        const a = startA + ((endA - startA) * i) / segs;
        outlinePts.push(new THREE.Vector3(Math.sin(a) * range, 0.4, Math.cos(a) * range));
      }
      if (!fullCircle) outlinePts.push(new THREE.Vector3(0, 0.4, 0));
      const outlineGeo = new THREE.BufferGeometry().setFromPoints(outlinePts);
      const outlineMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: fullCircle ? 0.72 : 0.94,
        depthWrite: false,
      });
      this.root.add(new THREE.Line(outlineGeo, outlineMat));

      // 3. Centerline heading arrow pointing along +Z
      const arrowLen = Math.min(range, fullCircle ? Math.min(280, range * 0.45) : range);
      const headLen = Math.min(45, arrowLen * 0.18);
      const arrowPts = [
        new THREE.Vector3(0, 0.8, 0),
        new THREE.Vector3(0, 0.8, arrowLen),
        new THREE.Vector3(-headLen * 0.55, 0.8, arrowLen - headLen),
        new THREE.Vector3(0, 0.8, arrowLen),
        new THREE.Vector3(headLen * 0.55, 0.8, arrowLen - headLen),
      ];
      const arrowGeo = new THREE.BufferGeometry().setFromPoints(arrowPts);
      const arrowMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      this.root.add(new THREE.Line(arrowGeo, arrowMat));
    }

    this.root.position.set(spec.x, Math.max(2.2, spec.y + 3.2), spec.z);
    this.root.rotation.y = spec.heading;
    this.root.visible = true;
  }
}
