import * as THREE from 'three';
import { FleetSide, TrenchLineSpec, TrenchPoint } from '../types';

export type TerrainHeightFn = (x: number, z: number) => number;

export interface TrenchSegmentData {
  index: number;
  id: string;
  parentLineId: string;
  centerX: number;
  centerY: number;
  centerZ: number;
  /** Outward facing yaw (radians): Math.atan2(outwardX, outwardZ) pointing downhill / right. */
  heading: number;
  length: number;
  subPoints: TrenchPoint[];
  subNormals: Array<{ x: number; z: number }>;
  hasStartCap: boolean;
  hasEndCap: boolean;
  garrisonSlots: Array<{ x: number; y: number; z: number }>;
}

interface ProfileNode {
  /** Lateral offset along outward normal (+ = front/downhill parapet, - = rear/uphill parados). */
  u: number;
  /** Vertical offset relative to terrain height at vertex (x, z). */
  dy: number;
  /** RGB vertex color (0..1) for realistic WWII sandbag/earth/timber shading. */
  r: number;
  g: number;
  b: number;
}

/**
 * WWII Field Trench Cross-Section Profile:
 * Front underground skirt (-1.85m) -> front sandbag parapet (+1.95m) -> timber revetment ->
 * dug duckboard floor (-0.40m) -> rear revetment -> rear parados (+1.40m) -> rear underground skirt (-1.85m).
 */
const TRENCH_PROFILE: ProfileNode[] = [
  { u: 4.8, dy: -1.85, r: 0.28, g: 0.24, b: 0.19 }, // 0: Front underground skirt
  { u: 4.1, dy: 0.15, r: 0.42, g: 0.37, b: 0.29 },  // 1: Front berm outer toe
  { u: 2.5, dy: 1.95, r: 0.62, g: 0.56, b: 0.43 },  // 2: Front sandbag parapet outer crest
  { u: 1.65, dy: 1.85, r: 0.58, g: 0.52, b: 0.40 }, // 3: Front parapet inner lip
  { u: 1.45, dy: 0.55, r: 0.40, g: 0.31, b: 0.21 }, // 4: Front timber firing step
  { u: 1.25, dy: -0.40, r: 0.26, g: 0.22, b: 0.17 }, // 5: Ditch floor front
  { u: -1.25, dy: -0.40, r: 0.26, g: 0.22, b: 0.17 }, // 6: Ditch floor rear
  { u: -1.55, dy: 1.25, r: 0.42, g: 0.33, b: 0.22 }, // 7: Rear timber revetment lip
  { u: -2.45, dy: 1.45, r: 0.54, g: 0.48, b: 0.37 }, // 8: Rear parados crest
  { u: -3.9, dy: 0.15, r: 0.38, g: 0.33, b: 0.26 },  // 9: Rear berm toe
  { u: -4.6, dy: -1.85, r: 0.28, g: 0.24, b: 0.19 }, // 10: Rear underground skirt
];

const RUINED_PROFILE: ProfileNode[] = [
  { u: 4.9, dy: -1.85, r: 0.16, g: 0.14, b: 0.12 },
  { u: 3.4, dy: 0.55, r: 0.22, g: 0.19, b: 0.16 },
  { u: 1.5, dy: -0.75, r: 0.11, g: 0.10, b: 0.09 },
  { u: 0.0, dy: -1.05, r: 0.08, g: 0.07, b: 0.07 },
  { u: -1.5, dy: -0.75, r: 0.12, g: 0.11, b: 0.10 },
  { u: -3.4, dy: 0.45, r: 0.20, g: 0.18, b: 0.15 },
  { u: -4.8, dy: -1.85, r: 0.16, g: 0.14, b: 0.12 },
];

export function computePolylineLength(points: TrenchPoint[], isClosed: boolean): number {
  const n = points.length;
  if (n < 2) return 0;
  let total = 0;
  const edges = isClosed ? n : n - 1;
  for (let i = 0; i < edges; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    total += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return total;
}

export function filterPointsByMinDist(points: TrenchPoint[], minDist = 2.0): TrenchPoint[] {
  if (points.length <= 2) return points.map((p) => ({ x: p.x, z: p.z }));
  const out: TrenchPoint[] = [{ x: points[0].x, z: points[0].z }];
  for (let i = 1; i < points.length; i++) {
    const prev = out[out.length - 1];
    const cur = points[i];
    if (Math.hypot(cur.x - prev.x, cur.z - prev.z) >= minDist) {
      out.push({ x: cur.x, z: cur.z });
    }
  }
  const last = points[points.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last.x - tail.x, last.z - tail.z) > 0.5) {
    out.push({ x: last.x, z: last.z });
  }
  return out;
}

export function smoothPathChaikin(points: TrenchPoint[], isClosed: boolean, passes = 2): TrenchPoint[] {
  let pts = points.map((p) => ({ x: p.x, z: p.z }));
  for (let pass = 0; pass < passes; pass++) {
    const n = pts.length;
    if (n < 3) break;
    const next: TrenchPoint[] = [];
    if (!isClosed) {
      next.push(pts[0]);
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        next.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
        next.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
      }
      next.push(pts[n - 1]);
    } else {
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        next.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
        next.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
      }
    }
    pts = next;
  }
  return pts;
}

export function resamplePathUniform(points: TrenchPoint[], step = 4.5, isClosed = false): TrenchPoint[] {
  const n = points.length;
  if (n < 2) return points.map((p) => ({ x: p.x, z: p.z }));
  const edges = isClosed ? n : n - 1;
  const cum: number[] = [0];
  let total = 0;
  for (let i = 0; i < edges; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    total += Math.hypot(b.x - a.x, b.z - a.z);
    cum.push(total);
  }
  if (total < 0.5) return [points[0]];

  const count = isClosed ? Math.max(4, Math.round(total / step)) : Math.max(2, Math.ceil(total / step) + 1);
  const actualStep = isClosed ? total / count : total / (count - 1);
  const out: TrenchPoint[] = [];
  let seg = 0;
  for (let k = 0; k < count; k++) {
    const s = Math.min(total, k * actualStep);
    while (seg < edges - 1 && cum[seg + 1] < s) seg++;
    const s0 = cum[seg];
    const s1 = cum[seg + 1];
    const t = s1 - s0 > 1e-6 ? Math.max(0, Math.min(1, (s - s0) / (s1 - s0))) : 0;
    const a = points[seg];
    const b = points[(seg + 1) % n];
    out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
  }
  return out;
}

/**
 * Computes consistent smoothed horizontal outward normals along a path.
 * Automatically flips so the positive normal points predominantly downhill (away from higher ground).
 * On flat terrain, defaults to the right-hand side of travel direction: (-tz, tx).
 */
export function computeConsistentOutwardNormals(
  points: TrenchPoint[],
  isClosed: boolean,
  getHeight: TerrainHeightFn
): Array<{ x: number; z: number }> {
  const n = points.length;
  if (n === 0) return [];
  if (n === 1) return [{ x: 1, z: 0 }];

  const rawNormals: Array<{ x: number; z: number }> = [];
  let downhillVote = 0;
  const gradEps = 3.0;

  for (let i = 0; i < n; i++) {
    let tx = 0;
    let tz = 0;
    if (isClosed) {
      const prev = points[(i - 1 + n) % n];
      const next = points[(i + 1) % n];
      tx = next.x - prev.x;
      tz = next.z - prev.z;
    } else if (i === 0) {
      tx = points[1].x - points[0].x;
      tz = points[1].z - points[0].z;
    } else if (i === n - 1) {
      tx = points[n - 1].x - points[n - 2].x;
      tz = points[n - 1].z - points[n - 2].z;
    } else {
      const d1x = points[i].x - points[i - 1].x;
      const d1z = points[i].z - points[i - 1].z;
      const l1 = Math.hypot(d1x, d1z) || 1;
      const d2x = points[i + 1].x - points[i].x;
      const d2z = points[i + 1].z - points[i].z;
      const l2 = Math.hypot(d2x, d2z) || 1;
      tx = d1x / l1 + d2x / l2;
      tz = d1z / l1 + d2z / l2;
    }

    const tLen = Math.hypot(tx, tz) || 1;
    tx /= tLen;
    tz /= tLen;

    // Right-hand perpendicular in XZ plane (Y up): cross(T, UP) = (-tz, 0, tx)
    const nx = -tz;
    const nz = tx;
    rawNormals.push({ x: nx, z: nz });

    // Vote on whether right-hand side goes downhill
    const p = points[i];
    const hRight = getHeight(p.x + nx * gradEps, p.z + nz * gradEps);
    const hLeft = getHeight(p.x - nx * gradEps, p.z - nz * gradEps);
    downhillVote += hLeft - hRight; // Positive if right side is lower (downhill)
  }

  // Flip if left side is predominantly downhill
  const flip = downhillVote < -0.35 * n ? -1 : 1;
  if (flip < 0) {
    for (const nr of rawNormals) {
      nr.x = -nr.x;
      nr.z = -nr.z;
    }
  }

  return rawNormals;
}

/**
 * Slices a TrenchLineSpec into logical ~10m–12m combat/damage/garrison segments.
 * Adjacent segments share exact boundary points & normals so their procedural meshes join seamlessly.
 */
export function sliceTrenchIntoSegments(
  line: TrenchLineSpec,
  getHeight: TerrainHeightFn,
  segmentLength = 12
): TrenchSegmentData[] {
  const basePts = resamplePathUniform(line.points, 3.5, line.isClosed);
  const n = basePts.length;
  if (n < 2) return [];

  const totalLen = computePolylineLength(basePts, line.isClosed);
  if (totalLen < 2.5) return [];

  const fullNormals = computeConsistentOutwardNormals(basePts, line.isClosed, getHeight);
  const edges = line.isClosed ? n : n - 1;
  const cum: number[] = [0];
  let acc = 0;
  for (let i = 0; i < edges; i++) {
    const a = basePts[i];
    const b = basePts[(i + 1) % n];
    acc += Math.hypot(b.x - a.x, b.z - a.z);
    cum.push(acc);
  }

  const segCount = Math.max(1, Math.round(totalLen / Math.max(6, segmentLength)));
  const step = totalLen / segCount;

  const sampleAtArc = (s: number): { pt: TrenchPoint; normal: { x: number; z: number } } => {
    const clamped = Math.max(0, Math.min(totalLen, s));
    let ei = 0;
    while (ei < edges - 1 && cum[ei + 1] < clamped) ei++;
    const s0 = cum[ei];
    const s1 = cum[ei + 1];
    const t = s1 - s0 > 1e-6 ? Math.max(0, Math.min(1, (clamped - s0) / (s1 - s0))) : 0;
    const i0 = ei % n;
    const i1 = (ei + 1) % n;
    const a = basePts[i0];
    const b = basePts[i1];
    const na = fullNormals[i0];
    const nb = fullNormals[i1];
    let nx = na.x + (nb.x - na.x) * t;
    let nz = na.z + (nb.z - na.z) * t;
    const nl = Math.hypot(nx, nz) || 1;
    nx /= nl;
    nz /= nl;
    return {
      pt: { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t },
      normal: { x: nx, z: nz },
    };
  };

  const segments: TrenchSegmentData[] = [];
  for (let k = 0; k < segCount; k++) {
    const sStart = k * step;
    const sEnd = (k + 1) * step;
    const subSteps = Math.max(3, Math.ceil((sEnd - sStart) / 3.2));
    const subPoints: TrenchPoint[] = [];
    const subNormals: Array<{ x: number; z: number }> = [];

    for (let j = 0; j <= subSteps; j++) {
      const s = sStart + ((sEnd - sStart) * j) / subSteps;
      const smp = sampleAtArc(s);
      subPoints.push(smp.pt);
      subNormals.push(smp.normal);
    }

    const mid = sampleAtArc((sStart + sEnd) * 0.5);
    const midY = Math.max(0.5, getHeight(mid.pt.x, mid.pt.z));
    const heading = Math.atan2(mid.normal.x, mid.normal.z);

    // 2–3 infantry garrison slots spaced along this segment's ditch
    const slotFracs = [0.25, 0.5, 0.75];
    const garrisonSlots = slotFracs.map((f) => {
      const smp = sampleAtArc(sStart + (sEnd - sStart) * f);
      return {
        x: smp.pt.x,
        y: Math.max(0.5, getHeight(smp.pt.x, smp.pt.z)),
        z: smp.pt.z,
      };
    });

    segments.push({
      index: k,
      id: `${line.id}-seg-${k}`,
      parentLineId: line.id,
      centerX: mid.pt.x,
      centerY: midY,
      centerZ: mid.pt.z,
      heading,
      length: sEnd - sStart,
      subPoints,
      subNormals,
      hasStartCap: !line.isClosed && k === 0,
      hasEndCap: !line.isClosed && k === segCount - 1,
      garrisonSlots,
    });
  }

  return segments;
}

/**
 * Core procedural spline-extruded trench BufferGeometry generator.
 * - Queries `getTerrainHeight(vx, vz)` for every profile vertex so it hugs curved slopes seamlessly.
 * - Extends outer skirt vertices 1.85m underground to eliminate floating or gaps on cliffs/slopes.
 * - Generates sealed end-caps on open ends so no hollow gaps appear.
 */
export function buildTrenchExtrudedGeometry(
  points: TrenchPoint[],
  normals: Array<{ x: number; z: number }>,
  getHeight: TerrainHeightFn,
  options: {
    isClosed?: boolean;
    hasStartCap?: boolean;
    hasEndCap?: boolean;
    profile?: ProfileNode[];
    yBias?: number;
  } = {}
): THREE.BufferGeometry {
  const profile = options.profile ?? TRENCH_PROFILE;
  const isClosed = options.isClosed ?? false;
  const hasStartCap = options.hasStartCap ?? !isClosed;
  const hasEndCap = options.hasEndCap ?? !isClosed;
  const yBias = options.yBias ?? 0;

  const n = points.length;
  const pLen = profile.length;
  const geo = new THREE.BufferGeometry();
  if (n < 2) return geo;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Ring count: for closed loops we duplicate ring 0 at the end to close the wrap cleanly
  const ringCount = isClosed ? n + 1 : n;

  for (let i = 0; i < ringCount; i++) {
    const idx = i % n;
    const pt = points[idx];
    const nr = normals[idx];
    // Deterministic micro-variation along trench length so sandbags look organic
    const wobble = Math.sin(pt.x * 0.31 + pt.z * 0.27) * 0.12;

    for (let j = 0; j < pLen; j++) {
      const node = profile[j];
      const vx = pt.x + nr.x * node.u;
      const vz = pt.z + nr.z * node.u;
      const groundY = getHeight(vx, vz);
      const isCrest = node.dy > 1.0;
      const vy = groundY + node.dy + yBias + (isCrest ? wobble : 0);

      positions.push(vx, vy, vz);
      const shade = 1.0 + wobble * 0.25;
      colors.push(
        Math.min(1, Math.max(0, node.r * shade)),
        Math.min(1, Math.max(0, node.g * shade)),
        Math.min(1, Math.max(0, node.b * shade))
      );
    }
  }

  // Side wall strips between consecutive rings
  for (let i = 0; i < ringCount - 1; i++) {
    const r0 = i * pLen;
    const r1 = (i + 1) * pLen;
    for (let j = 0; j < pLen - 1; j++) {
      const a = r0 + j;
      const b = r0 + j + 1;
      const c = r1 + j + 1;
      const d = r1 + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Helper to seal an open end with a closed end-cap polygon
  const appendEndCap = (ringIdx: number, reverseWinding: boolean) => {
    const baseOffset = positions.length / 3;
    const srcRing = ringIdx * pLen;
    // Duplicate ring vertices + bottom center anchor for clean flat-shaded end-cap normals
    let cx = 0;
    let cy = 0;
    let cz = 0;
    const anchorIndices = [0, pLen - 1];
    for (const ai of anchorIndices) {
      cx += positions[(srcRing + ai) * 3];
      cy += positions[(srcRing + ai) * 3 + 1];
      cz += positions[(srcRing + ai) * 3 + 2];
    }
    cx *= 0.5;
    cy *= 0.5;
    cz *= 0.5;

    // Push center vertex first
    positions.push(cx, cy, cz);
    colors.push(0.32, 0.27, 0.21);

    for (let j = 0; j < pLen; j++) {
      const s = (srcRing + j) * 3;
      positions.push(positions[s], positions[s + 1], positions[s + 2]);
      colors.push(colors[s], colors[s + 1], colors[s + 2]);
    }

    for (let j = 0; j < pLen - 1; j++) {
      const cIdx = baseOffset;
      const v0 = baseOffset + 1 + j;
      const v1 = baseOffset + 1 + j + 1;
      if (reverseWinding) {
        indices.push(cIdx, v1, v0);
      } else {
        indices.push(cIdx, v0, v1);
      }
    }
  };

  if (!isClosed && hasStartCap) {
    appendEndCap(0, false);
  }
  if (!isClosed && hasEndCap) {
    appendEndCap(ringCount - 1, true);
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the intact 3D mesh for a single logical TrenchSegment.
 * Uses the exact same procedural extruder as the sandbox preview so orientation/curve match 100%.
 */
export function buildTrenchSegmentMesh(
  seg: TrenchSegmentData,
  fleet: FleetSide,
  getHeight: TerrainHeightFn
): { group: THREE.Group; primaryMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const geo = buildTrenchExtrudedGeometry(seg.subPoints, seg.subNormals, getHeight, {
    isClosed: false,
    hasStartCap: seg.hasStartCap,
    hasEndCap: seg.hasEndCap,
    profile: TRENCH_PROFILE,
  });

  const primaryMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, primaryMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  // Subtle faction pennant / marker stake on rear parados of every 2nd segment for quick IFF
  if (seg.index % 2 === 0 && seg.subPoints.length > 0) {
    const midIdx = Math.floor(seg.subPoints.length / 2);
    const mp = seg.subPoints[midIdx];
    const mn = seg.subNormals[midIdx];
    const mx = mp.x - mn.x * 2.2;
    const mz = mp.z - mn.z * 2.2;
    const my = getHeight(mx, mz) + 1.4;
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.35, 1.1),
      new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 })
    );
    marker.position.set(mx, my, mz);
    g.add(marker);
  }

  return { group: g, primaryMat };
}

/**
 * Builds a crater/rubble ruined replacement mesh when a single TrenchSegment is destroyed in combat.
 */
export function buildRuinedTrenchSegmentMesh(
  seg: TrenchSegmentData,
  getHeight: TerrainHeightFn
): THREE.Group {
  const g = new THREE.Group();
  const geo = buildTrenchExtrudedGeometry(seg.subPoints, seg.subNormals, getHeight, {
    isClosed: false,
    hasStartCap: true,
    hasEndCap: true,
    profile: RUINED_PROFILE,
  });
  const ruinedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, ruinedMat);
  mesh.receiveShadow = true;
  g.add(mesh);

  // Scorched shell crater ring at segment center
  const crater = new THREE.Mesh(
    new THREE.RingGeometry(1.8, 5.2, 12),
    new THREE.MeshBasicMaterial({
      color: 0x1a1714,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  crater.rotation.x = -Math.PI / 2;
  crater.position.set(seg.centerX, seg.centerY + 0.35, seg.centerZ);
  g.add(crater);

  return g;
}

/**
 * Builds a semi-transparent preview mesh for a continuous TrenchLine (freehand or contour).
 * Reuses the exact same `buildTrenchExtrudedGeometry` as final placement — zero orientation mismatch!
 */
export function buildTrenchLinePreviewMesh(
  points: TrenchPoint[],
  isClosed: boolean,
  fleet: FleetSide,
  getHeight: TerrainHeightFn
): THREE.Group {
  const g = new THREE.Group();
  const resampled = resamplePathUniform(points, 4.0, isClosed);
  if (resampled.length < 2) return g;

  const normals = computeConsistentOutwardNormals(resampled, isClosed, getHeight);
  const geo = buildTrenchExtrudedGeometry(resampled, normals, getHeight, {
    isClosed,
    hasStartCap: !isClosed,
    hasEndCap: !isClosed,
    profile: TRENCH_PROFILE,
    yBias: 0.35,
  });

  const tintHex = fleet === 'teamA' ? 0xff7a5c : 0x38bdf8;
  const previewMat = new THREE.MeshStandardMaterial({
    color: tintHex,
    emissive: tintHex,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.52,
    roughness: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, previewMat);
  g.add(mesh);

  // Subtle outward facing chevron/ticks along front parapet so player clearly sees front direction
  const linePts: THREE.Vector3[] = resampled.map((p, idx) => {
    const nr = normals[idx];
    const fx = p.x + nr.x * 2.5;
    const fz = p.z + nr.z * 2.5;
    return new THREE.Vector3(fx, Math.max(0.8, getHeight(fx, fz) + 2.5), fz);
  });
  const crestGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const crestMat = new THREE.LineBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.9,
  });
  const crestLine = isClosed ? new THREE.LineLoop(crestGeo, crestMat) : new THREE.Line(crestGeo, crestMat);
  g.add(crestLine);

  return g;
}

/**
 * Circular eraser operation on a single TrenchLineSpec.
 * - Removes points falling within circle (cx, cz, radius).
 * - Automatically splits severed lines into independent open TrenchLineSpecs.
 * - Opens a closed loop cleanly if cut at 1+ locations.
 * - Discards residual stubs shorter than `minRemainLength` (default 4m).
 * Returns `{ changed, resultLines }`.
 */
export function eraseTrenchLineByCircle(
  line: TrenchLineSpec,
  cx: number,
  cz: number,
  radius: number,
  nextIdFn: () => string,
  minRemainLength = 4.0
): { changed: boolean; resultLines: TrenchLineSpec[] } {
  // Quick AABB/bounding check before subdividing
  const rSq = radius * radius;
  const fine = resamplePathUniform(line.points, 2.2, line.isClosed);
  if (fine.length < 2) {
    return { changed: true, resultLines: [] };
  }

  const keptMask: boolean[] = fine.map((p) => {
    const dx = p.x - cx;
    const dz = p.z - cz;
    return dx * dx + dz * dz > rSq;
  });

  const erasedCount = keptMask.reduce((acc, k) => acc + (k ? 0 : 1), 0);
  if (erasedCount === 0) {
    return { changed: false, resultLines: [line] };
  }
  if (erasedCount === fine.length) {
    return { changed: true, resultLines: [] };
  }

  // Extract contiguous surviving runs
  const runs: TrenchPoint[][] = [];
  if (line.isClosed) {
    // Find first erased index to start walking cleanly around the loop
    const firstCut = keptMask.indexOf(false);
    let curRun: TrenchPoint[] = [];
    for (let step = 1; step <= fine.length; step++) {
      const idx = (firstCut + step) % fine.length;
      if (keptMask[idx]) {
        curRun.push(fine[idx]);
      } else if (curRun.length > 0) {
        runs.push(curRun);
        curRun = [];
      }
    }
    if (curRun.length > 0) runs.push(curRun);
  } else {
    let curRun: TrenchPoint[] = [];
    for (let i = 0; i < fine.length; i++) {
      if (keptMask[i]) {
        curRun.push(fine[i]);
      } else if (curRun.length > 0) {
        runs.push(curRun);
        curRun = [];
      }
    }
    if (curRun.length > 0) runs.push(curRun);
  }

  const out: TrenchLineSpec[] = [];
  for (const run of runs) {
    if (run.length < 2) continue;
    const simplified = filterPointsByMinDist(run, 2.4);
    const len = computePolylineLength(simplified, false);
    if (len < minRemainLength) continue;
    out.push({
      id: out.length === 0 ? line.id : nextIdFn(),
      label: line.label,
      points: simplified.map((p) => ({ x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 })),
      totalLength: Math.round(len),
      fleet: line.fleet,
      fortificationType: line.fortificationType,
      isClosed: false,
    });
  }

  return { changed: true, resultLines: out };
}

/**
 * Snaps the open start/end of a candidate path cleanly onto nearby open endpoints
 * of existing same-faction TrenchLines (used for both live preview and commit).
 */
export function snapPathEndpointsToExisting(
  points: TrenchPoint[],
  isClosed: boolean,
  fleet: FleetSide,
  existingLines: TrenchLineSpec[],
  snapDist = 26
): { points: TrenchPoint[]; isClosed: boolean; snappedStart: boolean; snappedEnd: boolean } {
  if (isClosed || points.length < 2) {
    return { points: points.map((p) => ({ ...p })), isClosed, snappedStart: false, snappedEnd: false };
  }

  const out = points.map((p) => ({ x: p.x, z: p.z }));
  const openEndpoints: Array<{ x: number; z: number; lineId: string }> = [];
  for (const tl of existingLines) {
    if (tl.isClosed || tl.fleet !== fleet || tl.points.length < 2) continue;
    openEndpoints.push({ x: tl.points[0].x, z: tl.points[0].z, lineId: tl.id });
    const last = tl.points[tl.points.length - 1];
    openEndpoints.push({ x: last.x, z: last.z, lineId: tl.id });
  }

  const findNearest = (pt: TrenchPoint): { x: number; z: number; dist: number; lineId: string } | null => {
    let best: { x: number; z: number; dist: number; lineId: string } | null = null;
    for (const ep of openEndpoints) {
      const d = Math.hypot(ep.x - pt.x, ep.z - pt.z);
      if (d <= snapDist && (!best || d < best.dist)) {
        best = { x: ep.x, z: ep.z, dist: d, lineId: ep.lineId };
      }
    }
    return best;
  };

  let snappedStart = false;
  const startMatch = findNearest(out[0]);
  if (startMatch) {
    snappedStart = true;
    if (startMatch.dist < 5.0) {
      out[0] = { x: startMatch.x, z: startMatch.z };
    } else {
      out.unshift({ x: startMatch.x, z: startMatch.z });
    }
  }

  let snappedEnd = false;
  const endMatch = findNearest(out[out.length - 1]);
  if (endMatch) {
    snappedEnd = true;
    if (endMatch.dist < 5.0) {
      out[out.length - 1] = { x: endMatch.x, z: endMatch.z };
    } else {
      out.push({ x: endMatch.x, z: endMatch.z });
    }
  }

  return { points: out, isClosed: false, snappedStart, snappedEnd };
}

/**
 * Merges a newly placed TrenchLineSpec into an island's existing `trenchLines` array
 * whenever its start/end connects to open endpoints of existing same-faction trenches.
 * - Eliminates intermediate gaps and end-caps by splicing into one continuous TrenchLineSpec.
 * - Bridges two existing trenches if both ends snap, or closes a loop into `isClosed = true`.
 */
export function mergeTrenchLineIntoList(
  existingLines: TrenchLineSpec[],
  newLine: TrenchLineSpec,
  snapDist = 26
): { mergedCount: number; closedLoop: boolean } {
  if (newLine.isClosed || newLine.points.length < 2) {
    existingLines.push(newLine);
    return { mergedCount: 0, closedLoop: newLine.isClosed };
  }

  let curPts = newLine.points.map((p) => ({ x: p.x, z: p.z }));
  let keepId = newLine.id;
  let mergedCount = 0;

  // At most 2 splices (one at start, one at end)
  for (let attempt = 0; attempt < 2; attempt++) {
    let bestIdx = -1;
    let bestDist = snapDist;
    let bestMode: 'tlEnd_curStart' | 'tlEnd_curEnd' | 'tlStart_curEnd' | 'tlStart_curStart' = 'tlEnd_curStart';

    const curStart = curPts[0];
    const curEnd = curPts[curPts.length - 1];

    for (let i = 0; i < existingLines.length; i++) {
      const tl = existingLines[i];
      if (tl.isClosed || tl.fleet !== newLine.fleet || tl.points.length < 2) continue;
      const tlStart = tl.points[0];
      const tlEnd = tl.points[tl.points.length - 1];

      const d1 = Math.hypot(tlEnd.x - curStart.x, tlEnd.z - curStart.z);
      if (d1 <= bestDist) {
        bestDist = d1;
        bestIdx = i;
        bestMode = 'tlEnd_curStart';
      }
      const d2 = Math.hypot(tlEnd.x - curEnd.x, tlEnd.z - curEnd.z);
      if (d2 <= bestDist) {
        bestDist = d2;
        bestIdx = i;
        bestMode = 'tlEnd_curEnd';
      }
      const d3 = Math.hypot(tlStart.x - curEnd.x, tlStart.z - curEnd.z);
      if (d3 <= bestDist) {
        bestDist = d3;
        bestIdx = i;
        bestMode = 'tlStart_curEnd';
      }
      const d4 = Math.hypot(tlStart.x - curStart.x, tlStart.z - curStart.z);
      if (d4 <= bestDist) {
        bestDist = d4;
        bestIdx = i;
        bestMode = 'tlStart_curStart';
      }
    }

    if (bestIdx < 0) break;

    const tl = existingLines.splice(bestIdx, 1)[0];
    if (mergedCount === 0) keepId = tl.id;
    mergedCount++;

    const tlPts = tl.points.map((p) => ({ x: p.x, z: p.z }));
    const join = (a: TrenchPoint[], b: TrenchPoint[]): TrenchPoint[] => {
      const aLast = a[a.length - 1];
      const bFirst = b[0];
      const skipFirst = Math.hypot(aLast.x - bFirst.x, aLast.z - bFirst.z) < 4.5 ? 1 : 0;
      return [...a, ...b.slice(skipFirst)];
    };

    if (bestMode === 'tlEnd_curStart') {
      curPts = join(tlPts, curPts);
    } else if (bestMode === 'tlEnd_curEnd') {
      curPts = join(tlPts, curPts.slice().reverse());
    } else if (bestMode === 'tlStart_curEnd') {
      curPts = join(curPts, tlPts);
    } else {
      curPts = join(curPts.slice().reverse(), tlPts);
    }
  }

  // Dedupe very close junction vertices & check if the combined line now closes into a full loop
  curPts = filterPointsByMinDist(curPts, 2.2).map((p) => ({
    x: Math.round(p.x * 10) / 10,
    z: Math.round(p.z * 10) / 10,
  }));

  let isClosed = false;
  if (curPts.length >= 6) {
    const first = curPts[0];
    const last = curPts[curPts.length - 1];
    const closeGap = Math.hypot(first.x - last.x, first.z - last.z);
    if (closeGap <= snapDist) {
      isClosed = true;
      if (closeGap < 4.5) {
        curPts.pop();
      }
    }
  }

  const totalLength = Math.round(computePolylineLength(curPts, isClosed));
  existingLines.push({
    id: keepId,
    label: newLine.label,
    points: curPts,
    totalLength,
    fleet: newLine.fleet,
    fortificationType: newLine.fortificationType,
    isClosed,
  });

  return { mergedCount, closedLoop: isClosed };
}

/**
 * Returns minimum distance from point (x, z) to any segment of a TrenchLineSpec.
 */
export function distancePointToTrenchLine(line: TrenchLineSpec, x: number, z: number): number {
  const pts = line.points;
  const n = pts.length;
  if (n === 0) return Infinity;
  if (n === 1) return Math.hypot(x - pts[0].x, z - pts[0].z);

  const edges = line.isClosed ? n : n - 1;
  let best = Infinity;
  for (let i = 0; i < edges; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    let t = 0;
    if (lenSq > 1e-6) {
      t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / lenSq));
    }
    const px = a.x + abx * t;
    const pz = a.z + abz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best) best = d;
  }
  return best;
}
