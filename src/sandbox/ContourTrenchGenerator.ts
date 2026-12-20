import * as THREE from 'three';
import { IslandSpec, TrenchPoint } from '../types';
import { computePolylineLength, distancePointToTrenchLine } from '../models/TrenchMeshBuilder';

export interface Vec2XZ {
  x: number;
  z: number;
}

export interface ContourPlacementPoint {
  x: number;
  z: number;
  y: number;
  /** Y-axis rotation suitable for `fort.heading` (radians). For trenches, aligns local +Z along contour tangent. */
  heading: number;
  /** Outward downhill unit vector (XZ). */
  forwardX: number;
  forwardZ: number;
  /** Blended terrain-up unit vector: normalize(lerp(UP, terrainNormal, tiltBlend)). */
  upX: number;
  upY: number;
  upZ: number;
  /** Full 3D quaternion orienting the model along terrain tangent/forward and blended up. */
  quaternion: THREE.Quaternion;
  /** True if point was shifted by alternating zigzag offset. */
  zigzagSign: number;
}

export interface ContourGeneratorConfig {
  /** Sampling grid cell step in world meters (recommended 4m–16m; auto-scaled for large islands). */
  gridStep: number;
  /** Half-extent of the sampling bounding box around the island/click (meters). */
  searchRadius: number;
  /** Effective length of a single fortification/trench model (meters). */
  trenchLength: number;
  /** Spacing multiplier (e.g. 0.95 so adjacent trenches overlap slightly for continuity). */
  spacingScale: number;
  /** Arc angle span centered on the click direction (degrees, 30–360). */
  arcDegrees: number;
  /** Smooth iterations (Chaikin subdivision passes, 1–2). */
  smoothIterations: number;
  /** Minimum height above sea level (y = 0) to keep a point. */
  seaLevelMargin: number;
  /** Maximum terrain slope angle in degrees before skipping (cliff cutoff). */
  maxSlopeDeg: number;
  /** Blending factor between world UP (0) and true terrain normal (1). */
  tiltBlend: number;
  /** If true, alternate odd/even points slightly downhill/uphill for anti-enfilade zigzag trenches. */
  zigzagEnabled: boolean;
  /** Zigzag offset amplitude in meters (default 1.2m). */
  zigzagOffset: number;
  /** Minimum clearance from existing coastal batteries, airfields, capture points, beaches, or fortifications. */
  collisionRadius: number;
  /** Whether the placed fortification is a trench (local +Z tangent) or point bunker (local +Z forward). */
  isTrench: boolean;
}

export interface ContourResult {
  elevation: number;
  /** Full smoothed contour polyline (closed or open) for path preview rendering. */
  contourLine: Vec2XZ[];
  /** Filtered & oriented placement points ready for preview or batch instantiation. */
  points: ContourPlacementPoint[];
  /** Total candidate points before sea/slope/collision filtering. */
  rawCandidateCount: number;
  /** Skipped count by reason (helpful for status messages). */
  skippedSea: number;
  skippedSlope: number;
  skippedCollision: number;
  /** True if the extracted contour loop is closed. */
  isClosed: boolean;
  /** Grid step actually used (in case auto-clamped for performance). */
  usedGridStep: number;
}

export interface ContourTrenchLinePath {
  points: TrenchPoint[];
  isClosed: boolean;
  totalLength: number;
}

export interface ContourTrenchLinesResult {
  elevation: number;
  contourLine: Vec2XZ[];
  isClosed: boolean;
  lines: ContourTrenchLinePath[];
  totalLength: number;
  usedGridStep: number;
}

export const DEFAULT_CONTOUR_CONFIG: ContourGeneratorConfig = {
  gridStep: 8,
  searchRadius: 680,
  trenchLength: 64,
  spacingScale: 0.95,
  arcDegrees: 360,
  smoothIterations: 2,
  seaLevelMargin: 3.0,
  maxSlopeDeg: 35,
  tiltBlend: 0.7,
  zigzagEnabled: false,
  zigzagOffset: 1.2,
  collisionRadius: 28,
  isTrench: true,
};

interface Segment2D {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * Marching Squares contour extractor & equal-arc-length trench/fortification placer.
 * Completely decoupled from SandboxEditor UI so it can be reused by other ring-defense tools.
 */
export class ContourTrenchGenerator {
  /**
   * Computes a contour ring around the click point `(clickX, clickZ)` using the terrain height callback.
   */
  public generate(
    clickX: number,
    clickZ: number,
    getHeight: (x: number, z: number) => number,
    islands: IslandSpec[],
    partialConfig?: Partial<ContourGeneratorConfig>
  ): ContourResult {
    const cfg: ContourGeneratorConfig = { ...DEFAULT_CONTOUR_CONFIG, ...partialConfig };
    const h0 = getHeight(clickX, clickZ);

    const empty: ContourResult = {
      elevation: h0,
      contourLine: [],
      points: [],
      rawCandidateCount: 0,
      skippedSea: 0,
      skippedSlope: 0,
      skippedCollision: 0,
      isClosed: false,
      usedGridStep: cfg.gridStep,
    };

    if (h0 < cfg.seaLevelMargin) {
      return empty;
    }

    // Center the bounding box on the nearest host island if present, otherwise on the click point.
    let centerX = clickX;
    let centerZ = clickZ;
    let radius = cfg.searchRadius;
    const host = this.findNearestIsland(clickX, clickZ, islands);
    if (host) {
      const distToHost = Math.hypot(clickX - host.x, clickZ - host.z);
      if (distToHost < host.avoidRadius * 1.45) {
        centerX = host.x;
        centerZ = host.z;
        radius = Math.max(radius, host.avoidRadius * 1.15);
      }
    }

    // Guard grid cell count for real-time interactive responsiveness (<= 110 x 110).
    const maxCellsPerAxis = 108;
    const minStep = (radius * 2) / maxCellsPerAxis;
    const step = Math.max(4, cfg.gridStep, minStep);

    const minX = centerX - radius;
    const minZ = centerZ - radius;
    const nx = Math.max(8, Math.ceil((radius * 2) / step));
    const nz = Math.max(8, Math.ceil((radius * 2) / step));

    // 1. Sample 2D height grid
    const grid = new Float32Array((nx + 1) * (nz + 1));
    for (let iz = 0; iz <= nz; iz++) {
      const wz = minZ + iz * step;
      const rowOffset = iz * (nx + 1);
      for (let ix = 0; ix <= nx; ix++) {
        const wx = minX + ix * step;
        grid[rowOffset + ix] = getHeight(wx, wz);
      }
    }

    // 2. Extract Marching Squares iso-segments at elevation h0
    const segments = this.extractIsoSegments(grid, nx, nz, minX, minZ, step, h0);
    if (segments.length === 0) {
      return { ...empty, usedGridStep: step };
    }

    // 3. Stitch iso-segments into continuous polylines and pick the one closest to (clickX, clickZ)
    const polylines = this.stitchSegments(segments, step * 0.25);
    const chosen = this.pickClosestPolyline(polylines, clickX, clickZ);
    if (!chosen || chosen.points.length < 3) {
      return { ...empty, usedGridStep: step };
    }

    let poly = chosen.points;
    const isClosed = chosen.closed;

    // 4. Smooth polyline with Chaikin corner-cutting (1–2 passes)
    const smoothPasses = Math.max(0, Math.min(3, Math.round(cfg.smoothIterations)));
    for (let p = 0; p < smoothPasses; p++) {
      poly = this.chaikinSmooth(poly, isClosed);
    }

    // 5. Equal arc-length resampling
    const spacing = Math.max(12, cfg.trenchLength * Math.max(0.4, Math.min(2.5, cfg.spacingScale)));
    const resampled = this.resampleByArcLength(poly, spacing, isClosed);

    // 6. Optional arc angle clipping centered around the click point angle
    const arcDeg = Math.max(30, Math.min(360, cfg.arcDegrees));
    const useArcFilter = arcDeg < 359;
    let arcRefAngle = 0;
    if (useArcFilter) {
      arcRefAngle = Math.atan2(clickZ - centerZ, clickX - centerX);
    }
    const halfArcRad = THREE.MathUtils.degToRad(arcDeg * 0.5);

    // Pre-collect collision obstacles from all islands in range
    const obstacles = this.collectObstacles(islands, centerX, centerZ, radius + 200);

    // 7. Orientation (gradient / normal tilt), zigzag offset, and validity filtering
    const maxSlopeTan = Math.tan(THREE.MathUtils.degToRad(Math.max(5, Math.min(85, cfg.maxSlopeDeg))));
    const gradEps = Math.max(2.0, step * 0.5);
    const placementPoints: ContourPlacementPoint[] = [];
    let rawCandidateCount = 0;
    let skippedSea = 0;
    let skippedSlope = 0;
    let skippedCollision = 0;

    for (let i = 0; i < resampled.length; i++) {
      const pt = resampled[i];

      if (useArcFilter) {
        const ang = Math.atan2(pt.z - centerZ, pt.x - centerX);
        if (Math.abs(this.angleDiff(ang, arcRefAngle)) > halfArcRad) {
          continue;
        }
      }

      rawCandidateCount++;

      // Central difference gradient
      const hxPlus = getHeight(pt.x + gradEps, pt.z);
      const hxMinus = getHeight(pt.x - gradEps, pt.z);
      const hzPlus = getHeight(pt.x, pt.z + gradEps);
      const hzMinus = getHeight(pt.x, pt.z - gradEps);
      const gx = (hxPlus - hxMinus) / (2 * gradEps);
      const gz = (hzPlus - hzMinus) / (2 * gradEps);

      // Outward/downhill horizontal forward vector: normalize(-gx, 0, -gz)
      const gradLen = Math.hypot(gx, gz);
      let fx: number;
      let fz: number;
      if (gradLen > 1e-4) {
        fx = -gx / gradLen;
        fz = -gz / gradLen;
      } else {
        // Fallback: perpendicular to local contour tangent
        const prev = resampled[(i - 1 + resampled.length) % resampled.length];
        const next = resampled[(i + 1) % resampled.length];
        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const tLen = Math.hypot(tx, tz) || 1;
        fx = -tz / tLen;
        fz = tx / tLen;
      }

      // Optional anti-enfilade zigzag offset along downhill direction
      const zigzagSign = cfg.zigzagEnabled ? (i % 2 === 0 ? 1 : -1) : 0;
      const offsetDist = zigzagSign * cfg.zigzagOffset;
      const px = pt.x + fx * offsetDist;
      const pz = pt.z + fz * offsetDist;

      const py = getHeight(px, pz);

      // Filter: sea level margin
      if (py <= cfg.seaLevelMargin) {
        skippedSea++;
        continue;
      }

      // Filter: max slope angle
      if (gradLen > maxSlopeTan) {
        skippedSlope++;
        continue;
      }

      // Filter: collision with existing batteries, airfields, capture points, beaches, or fortifications
      if (this.hasCollision(px, pz, cfg.collisionRadius, obstacles, cfg.trenchLength)) {
        skippedCollision++;
        continue;
      }

      // Compute terrain normal: normalize(-gx, 1, -gz), then blend with WORLD_UP
      const normal = new THREE.Vector3(-gx, 1, -gz).normalize();
      const up = new THREE.Vector3().copy(WORLD_UP).lerp(normal, THREE.MathUtils.clamp(cfg.tiltBlend, 0, 1)).normalize();

      // Forward vector projected onto plane perpendicular to `up`
      const forward = new THREE.Vector3(fx, 0, fz);
      forward.addScaledVector(up, -forward.dot(up));
      if (forward.lengthSq() < 1e-6) {
        forward.set(fx, 0, fz);
      }
      forward.normalize();

      // Right vector (also contour tangent)
      const right = new THREE.Vector3().crossVectors(up, forward).normalize();
      // For Three.js basis where local +Z is heading axis:
      // - Point bunkers (`pillbox`, `at_bunker`, `aa_fort`): local +Z faces `forward` (downhill)
      // - Trenches (`trench`): mesh length runs along local +Z, parapet faces local +X,
      //   so local +Z should align with the contour tangent (`right`)!
      const heading = cfg.isTrench
        ? Math.atan2(right.x, right.z)
        : Math.atan2(forward.x, forward.z);

      const basis = new THREE.Matrix4();
      if (cfg.isTrench) {
        // local +X = forward (downhill), local +Y = up, local +Z = tangent (right)
        basis.makeBasis(forward, up, right);
      } else {
        // local +X = right, local +Y = up, local +Z = forward (downhill)
        basis.makeBasis(right, up, forward);
      }
      const quaternion = new THREE.Quaternion().setFromRotationMatrix(basis);

      placementPoints.push({
        x: px,
        z: pz,
        y: py,
        heading,
        forwardX: fx,
        forwardZ: fz,
        upX: up.x,
        upY: up.y,
        upZ: up.z,
        quaternion,
        zigzagSign,
      });
    }

    return {
      elevation: h0,
      contourLine: poly,
      points: placementPoints,
      rawCandidateCount,
      skippedSea,
      skippedSlope,
      skippedCollision,
      isClosed,
      usedGridStep: step,
    };
  }

  /**
   * Generates continuous curved TrenchLine paths along the mountain contour at `(clickX, clickZ)`.
   * Automatically splits into multiple open TrenchLines whenever cliffs, sea-level dips, arc limits,
   * or existing structures/trenches interrupt the contour.
   */
  public generateTrenchLines(
    clickX: number,
    clickZ: number,
    getHeight: (x: number, z: number) => number,
    islands: IslandSpec[],
    partialConfig?: Partial<ContourGeneratorConfig>
  ): ContourTrenchLinesResult {
    const cfg: ContourGeneratorConfig = { ...DEFAULT_CONTOUR_CONFIG, ...partialConfig };
    const h0 = getHeight(clickX, clickZ);
    const empty: ContourTrenchLinesResult = {
      elevation: h0,
      contourLine: [],
      isClosed: false,
      lines: [],
      totalLength: 0,
      usedGridStep: cfg.gridStep,
    };

    if (h0 < cfg.seaLevelMargin) return empty;

    let centerX = clickX;
    let centerZ = clickZ;
    let radius = cfg.searchRadius;
    const host = this.findNearestIsland(clickX, clickZ, islands);
    if (host) {
      const distToHost = Math.hypot(clickX - host.x, clickZ - host.z);
      if (distToHost < host.avoidRadius * 1.45) {
        centerX = host.x;
        centerZ = host.z;
        radius = Math.max(radius, host.avoidRadius * 1.15);
      }
    }

    const maxCellsPerAxis = 108;
    const minStep = (radius * 2) / maxCellsPerAxis;
    const step = Math.max(4, cfg.gridStep, minStep);
    const minX = centerX - radius;
    const minZ = centerZ - radius;
    const nx = Math.max(8, Math.ceil((radius * 2) / step));
    const nz = Math.max(8, Math.ceil((radius * 2) / step));

    const grid = new Float32Array((nx + 1) * (nz + 1));
    for (let iz = 0; iz <= nz; iz++) {
      const wz = minZ + iz * step;
      const rowOffset = iz * (nx + 1);
      for (let ix = 0; ix <= nx; ix++) {
        grid[rowOffset + ix] = getHeight(minX + ix * step, wz);
      }
    }

    const segments = this.extractIsoSegments(grid, nx, nz, minX, minZ, step, h0);
    if (segments.length === 0) return { ...empty, usedGridStep: step };

    const polylines = this.stitchSegments(segments, step * 0.25);
    const chosen = this.pickClosestPolyline(polylines, clickX, clickZ);
    if (!chosen || chosen.points.length < 3) return { ...empty, usedGridStep: step };

    let poly = chosen.points;
    const isClosed = chosen.closed;
    const smoothPasses = Math.max(1, Math.min(3, Math.round(cfg.smoothIterations)));
    for (let p = 0; p < smoothPasses; p++) {
      poly = this.chaikinSmooth(poly, isClosed);
    }

    // Resample densely (~5.5m) for smooth continuous curved spline geometry
    const denseStep = 5.5;
    const dense = this.resampleByArcLength(poly, denseStep, isClosed);
    if (dense.length < 2) return { ...empty, usedGridStep: step };

    const arcDeg = Math.max(30, Math.min(360, cfg.arcDegrees));
    const useArcFilter = arcDeg < 359;
    const arcRefAngle = useArcFilter ? Math.atan2(clickZ - centerZ, clickX - centerX) : 0;
    const halfArcRad = THREE.MathUtils.degToRad(arcDeg * 0.5);

    const obstacles = this.collectObstacles(islands, centerX, centerZ, radius + 200);
    const existingTrenches = islands.flatMap((isl) => isl.trenchLines ?? []);
    const maxSlopeTan = Math.tan(THREE.MathUtils.degToRad(Math.max(5, Math.min(85, cfg.maxSlopeDeg))));
    const gradEps = Math.max(2.5, step * 0.5);

    // Evaluate validity & optional zigzag offset at every dense vertex
    const validMask: boolean[] = new Array(dense.length).fill(false);
    const evaluatedPts: TrenchPoint[] = new Array(dense.length);

    for (let i = 0; i < dense.length; i++) {
      const pt = dense[i];
      if (useArcFilter) {
        const ang = Math.atan2(pt.z - centerZ, pt.x - centerX);
        if (Math.abs(this.angleDiff(ang, arcRefAngle)) > halfArcRad) {
          evaluatedPts[i] = { x: pt.x, z: pt.z };
          continue;
        }
      }

      const hxP = getHeight(pt.x + gradEps, pt.z);
      const hxM = getHeight(pt.x - gradEps, pt.z);
      const hzP = getHeight(pt.x, pt.z + gradEps);
      const hzM = getHeight(pt.x, pt.z - gradEps);
      const gx = (hxP - hxM) / (2 * gradEps);
      const gz = (hzP - hzM) / (2 * gradEps);
      const gradLen = Math.hypot(gx, gz);

      let px = pt.x;
      let pz = pt.z;
      if (cfg.zigzagEnabled && gradLen > 1e-4) {
        // Periodic WWII crenellated / zigzag bays every ~16m along the trench
        const phase = Math.floor(i / 3) % 2 === 0 ? 1 : -1;
        const amp = Math.max(1.2, cfg.zigzagOffset);
        px += (-gx / gradLen) * amp * phase;
        pz += (-gz / gradLen) * amp * phase;
      }

      evaluatedPts[i] = { x: Math.round(px * 10) / 10, z: Math.round(pz * 10) / 10 };

      const py = getHeight(px, pz);
      if (py <= cfg.seaLevelMargin) continue;
      if (gradLen > maxSlopeTan) continue;
      if (this.hasCollision(px, pz, Math.min(20, cfg.collisionRadius), obstacles, cfg.trenchLength)) {
        continue;
      }
      // Check against existing continuous TrenchLines (body clearance 7.5m; open endpoints will snap & merge cleanly)
      let hitsTrench = false;
      for (const tl of existingTrenches) {
        if (distancePointToTrenchLine(tl, px, pz) < 7.5) {
          hitsTrench = true;
          break;
        }
      }
      if (hitsTrench) continue;

      validMask[i] = true;
    }

    const allValid = validMask.every(Boolean);
    const lines: ContourTrenchLinePath[] = [];

    if (isClosed && allValid && evaluatedPts.length >= 4) {
      const len = computePolylineLength(evaluatedPts, true);
      if (len >= 6) {
        lines.push({ points: evaluatedPts, isClosed: true, totalLength: Math.round(len) });
      }
    } else {
      // Split into contiguous valid open runs (wrapping around seam if closed loop had cuts)
      const runs: TrenchPoint[][] = [];
      if (isClosed) {
        const firstInvalid = validMask.indexOf(false);
        let cur: TrenchPoint[] = [];
        for (let k = 1; k <= evaluatedPts.length; k++) {
          const idx = (firstInvalid + k) % evaluatedPts.length;
          if (validMask[idx]) {
            cur.push(evaluatedPts[idx]);
          } else if (cur.length > 0) {
            runs.push(cur);
            cur = [];
          }
        }
        if (cur.length > 0) runs.push(cur);
      } else {
        let cur: TrenchPoint[] = [];
        for (let i = 0; i < evaluatedPts.length; i++) {
          if (validMask[i]) {
            cur.push(evaluatedPts[i]);
          } else if (cur.length > 0) {
            runs.push(cur);
            cur = [];
          }
        }
        if (cur.length > 0) runs.push(cur);
      }

      for (const run of runs) {
        if (run.length < 2) continue;
        const len = computePolylineLength(run, false);
        if (len < 6) continue;
        lines.push({ points: run, isClosed: false, totalLength: Math.round(len) });
      }
    }

    const totalLength = lines.reduce((sum, l) => sum + l.totalLength, 0);
    return {
      elevation: h0,
      contourLine: poly,
      isClosed,
      lines,
      totalLength,
      usedGridStep: step,
    };
  }

  private extractIsoSegments(
    grid: Float32Array,
    nx: number,
    nz: number,
    minX: number,
    minZ: number,
    step: number,
    iso: number
  ): Segment2D[] {
    const segs: Segment2D[] = [];
    const stride = nx + 1;

    const interp = (p1: number, p2: number, v1: number, v2: number): number => {
      const d = v2 - v1;
      if (Math.abs(d) < 1e-6) return (p1 + p2) * 0.5;
      const t = Math.max(0, Math.min(1, (iso - v1) / d));
      return p1 + (p2 - p1) * t;
    };

    for (let iz = 0; iz < nz; iz++) {
      const z0 = minZ + iz * step;
      const z1 = z0 + step;
      const r0 = iz * stride;
      const r1 = (iz + 1) * stride;

      for (let ix = 0; ix < nx; ix++) {
        const x0 = minX + ix * step;
        const x1 = x0 + step;

        // Corners: TL(v3), TR(v2), BR(v1), BL(v0)
        const vBL = grid[r1 + ix];
        const vBR = grid[r1 + ix + 1];
        const vTR = grid[r0 + ix + 1];
        const vTL = grid[r0 + ix];

        const mask =
          (vBL >= iso ? 1 : 0) |
          (vBR >= iso ? 2 : 0) |
          (vTR >= iso ? 4 : 0) |
          (vTL >= iso ? 8 : 0);

        if (mask === 0 || mask === 15) continue;

        // Edge midpoints: bottom(0), right(1), top(2), left(3)
        const eBottom = () => ({ x: interp(x0, x1, vBL, vBR), z: z1 });
        const eRight = () => ({ x: x1, z: interp(z0, z1, vTR, vBR) });
        const eTop = () => ({ x: interp(x0, x1, vTL, vTR), z: z0 });
        const eLeft = () => ({ x: x0, z: interp(z0, z1, vTL, vBL) });

        const pushSeg = (a: Vec2XZ, b: Vec2XZ) => {
          segs.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z });
        };

        switch (mask) {
          case 1:
          case 14:
            pushSeg(eLeft(), eBottom());
            break;
          case 2:
          case 13:
            pushSeg(eBottom(), eRight());
            break;
          case 3:
          case 12:
            pushSeg(eLeft(), eRight());
            break;
          case 4:
          case 11:
            pushSeg(eTop(), eRight());
            break;
          case 5: {
            // Saddle disambiguation using cell center average
            const center = (vBL + vBR + vTR + vTL) * 0.25;
            if (center >= iso) {
              pushSeg(eLeft(), eTop());
              pushSeg(eBottom(), eRight());
            } else {
              pushSeg(eLeft(), eBottom());
              pushSeg(eTop(), eRight());
            }
            break;
          }
          case 6:
          case 9:
            pushSeg(eTop(), eBottom());
            break;
          case 7:
          case 8:
            pushSeg(eLeft(), eTop());
            break;
          case 10: {
            const center = (vBL + vBR + vTR + vTL) * 0.25;
            if (center >= iso) {
              pushSeg(eLeft(), eBottom());
              pushSeg(eTop(), eRight());
            } else {
              pushSeg(eLeft(), eTop());
              pushSeg(eBottom(), eRight());
            }
            break;
          }
        }
      }
    }

    return segs;
  }

  private stitchSegments(
    segments: Segment2D[],
    snapEps: number
  ): Array<{ points: Vec2XZ[]; closed: boolean }> {
    const used = new Uint8Array(segments.length);
    const quantKey = (x: number, z: number) =>
      `${Math.round(x / snapEps)}_${Math.round(z / snapEps)}`;

    const adj = new Map<string, number[]>();
    const addAdj = (key: string, idx: number) => {
      let arr = adj.get(key);
      if (!arr) {
        arr = [];
        adj.set(key, arr);
      }
      arr.push(idx);
    };

    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      addAdj(quantKey(s.ax, s.az), i);
      addAdj(quantKey(s.bx, s.bz), i);
    }

    const findNeighbor = (x: number, z: number): { idx: number; flip: boolean } | null => {
      const cx = Math.round(x / snapEps);
      const cz = Math.round(z / snapEps);
      let bestIdx = -1;
      let bestFlip = false;
      let bestD = snapEps * snapEps * 2.25;

      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const list = adj.get(`${cx + dx}_${cz + dz}`);
          if (!list) continue;
          for (const idx of list) {
            if (used[idx]) continue;
            const s = segments[idx];
            const da = (s.ax - x) * (s.ax - x) + (s.az - z) * (s.az - z);
            if (da < bestD) {
              bestD = da;
              bestIdx = idx;
              bestFlip = false;
            }
            const db = (s.bx - x) * (s.bx - x) + (s.bz - z) * (s.bz - z);
            if (db < bestD) {
              bestD = db;
              bestIdx = idx;
              bestFlip = true;
            }
          }
        }
      }

      return bestIdx >= 0 ? { idx: bestIdx, flip: bestFlip } : null;
    };

    const result: Array<{ points: Vec2XZ[]; closed: boolean }> = [];

    for (let i = 0; i < segments.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      const start = segments[i];
      const chain: Vec2XZ[] = [
        { x: start.ax, z: start.az },
        { x: start.bx, z: start.bz },
      ];

      // Extend forward
      while (true) {
        const tail = chain[chain.length - 1];
        const nb = findNeighbor(tail.x, tail.z);
        if (!nb) break;
        used[nb.idx] = 1;
        const s = segments[nb.idx];
        chain.push(nb.flip ? { x: s.ax, z: s.az } : { x: s.bx, z: s.bz });
      }

      // Extend backward
      while (true) {
        const head = chain[0];
        const nb = findNeighbor(head.x, head.z);
        if (!nb) break;
        used[nb.idx] = 1;
        const s = segments[nb.idx];
        chain.unshift(nb.flip ? { x: s.ax, z: s.az } : { x: s.bx, z: s.bz });
      }

      const first = chain[0];
      const last = chain[chain.length - 1];
      const closed = chain.length >= 4 && Math.hypot(first.x - last.x, first.z - last.z) <= snapEps * 2.5;
      if (closed) {
        chain.pop();
      }
      result.push({ points: chain, closed });
    }

    return result;
  }

  private pickClosestPolyline(
    polylines: Array<{ points: Vec2XZ[]; closed: boolean }>,
    clickX: number,
    clickZ: number
  ): { points: Vec2XZ[]; closed: boolean } | null {
    let best: { points: Vec2XZ[]; closed: boolean } | null = null;
    let bestScore = Infinity;

    for (const pl of polylines) {
      if (pl.points.length < 3) continue;
      let minDist = Infinity;
      for (const pt of pl.points) {
        const d = Math.hypot(pt.x - clickX, pt.z - clickZ);
        if (d < minDist) minDist = d;
      }
      // Slightly prefer longer closed loops when distances are comparable
      const penalty = pl.points.length < 6 ? 12 : 0;
      const score = minDist + penalty;
      if (score < bestScore) {
        bestScore = score;
        best = pl;
      }
    }
    return best;
  }

  private chaikinSmooth(pts: Vec2XZ[], closed: boolean): Vec2XZ[] {
    const n = pts.length;
    if (n < 3) return pts;
    const out: Vec2XZ[] = [];

    if (!closed) {
      out.push(pts[0]);
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        out.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
        out.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
      }
      out.push(pts[n - 1]);
    } else {
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        out.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
        out.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
      }
    }
    return out;
  }

  private resampleByArcLength(pts: Vec2XZ[], spacing: number, closed: boolean): Vec2XZ[] {
    const n = pts.length;
    if (n < 2) return pts;

    const totalEdges = closed ? n : n - 1;
    const cumLen: number[] = [0];
    let totalLen = 0;

    for (let i = 0; i < totalEdges; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      totalLen += Math.hypot(b.x - a.x, b.z - a.z);
      cumLen.push(totalLen);
    }

    if (totalLen < spacing * 0.5) return [pts[0]];

    const count = closed ? Math.max(3, Math.round(totalLen / spacing)) : Math.max(2, Math.floor(totalLen / spacing) + 1);
    const actualStep = closed ? totalLen / count : spacing;

    const out: Vec2XZ[] = [];
    let segIdx = 0;

    for (let k = 0; k < count; k++) {
      const targetS = k * actualStep;
      while (segIdx < totalEdges - 1 && cumLen[segIdx + 1] < targetS) {
        segIdx++;
      }
      const s0 = cumLen[segIdx];
      const s1 = cumLen[segIdx + 1];
      const t = s1 - s0 > 1e-6 ? Math.max(0, Math.min(1, (targetS - s0) / (s1 - s0))) : 0;
      const a = pts[segIdx];
      const b = pts[(segIdx + 1) % n];
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    }

    return out;
  }

  private findNearestIsland(x: number, z: number, islands: IslandSpec[]): IslandSpec | null {
    let best: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < bestD) {
        bestD = d;
        best = isl;
      }
    }
    return best;
  }

  private collectObstacles(
    islands: IslandSpec[],
    cx: number,
    cz: number,
    range: number
  ): Array<{ x: number; z: number; r: number }> {
    const obs: Array<{ x: number; z: number; r: number }> = [];
    const rSq = range * range;

    for (const isl of islands) {
      const pushIfNear = (x: number, z: number, r: number) => {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= rSq) {
          obs.push({ x, z, r });
        }
      };

      for (const cb of isl.coastalBatteries ?? []) {
        pushIfNear(cb.x, cb.z, 34);
      }
      const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
      for (const af of allAfs) {
        // Approximate airfield footprint with several overlapping discs along runway
        const halfL = af.length * 0.45;
        const sin = Math.sin(af.heading);
        const cos = Math.cos(af.heading);
        for (const t of [-0.9, -0.45, 0, 0.45, 0.9]) {
          pushIfNear(af.x + sin * halfL * t, af.z + cos * halfL * t, 68);
        }
      }
      for (const cp of isl.capturePoints ?? []) {
        pushIfNear(cp.x, cp.z, Math.max(36, Math.min(58, cp.radius * 0.3)));
      }
      for (const beach of isl.beaches ?? []) {
        pushIfNear(beach.x, beach.z, 38);
      }
      for (const ft of isl.fortifications ?? []) {
        pushIfNear(ft.x, ft.z, ft.type === 'trench' ? Math.max(24, (ft.length ?? 64) * 0.42) : 26);
      }
    }

    return obs;
  }

  private hasCollision(
    x: number,
    z: number,
    clearance: number,
    obstacles: Array<{ x: number; z: number; r: number }>,
    _trenchLen: number
  ): boolean {
    for (const o of obstacles) {
      const minD = Math.max(clearance, o.r);
      const dx = x - o.x;
      const dz = z - o.z;
      if (dx * dx + dz * dz < minD * minD) {
        return true;
      }
    }
    return false;
  }

  private angleDiff(a: number, b: number): number {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
}
