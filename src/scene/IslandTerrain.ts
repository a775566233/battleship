import * as THREE from 'three';
import { IslandShapePreset, IslandSpec, IslandTerrainGenConfig, MapConfig } from '../types';

export interface IslandObstacle {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export type CoastalZoneKind = 'open_water' | 'inland' | 'beach' | 'reef' | 'cliff';

export interface CoastalZoneInfo {
  kind: CoastalZoneKind;
  elevation: number;
  slopeDeg: number;
  passable: boolean;
  /** Movement speed multiplier (e.g. 0.45 on coral reef, 0.82 on soft volcanic sand, 0 on cliff) */
  speedMultiplier: number;
  biome?: IslandSpec['biome'];
  islandId?: string;
  reason?: string;
}

export const SHAPE_DEFAULT_HEIGHT: Record<IslandShapePreset, number> = {
  porkchop: 120,
  crescent_atoll: 36,
  elongated_ridge: 110,
  bay_peninsula: 125,
};

export const BIOME_DEFAULT_TERRAIN_GEN: Record<
  IslandSpec['biome'],
  Omit<IslandTerrainGenConfig, 'seed' | 'beachHeadingDeg'>
> = {
  volcanic_black: {
    shape: 'porkchop',
    beachCount: 2,
    beachWidthDeg: 32,
    cliffRatio: 74,
    reefCoverage: 18,
  },
  tropical: {
    shape: 'crescent_atoll',
    beachCount: 2,
    beachWidthDeg: 36,
    cliffRatio: 35,
    reefCoverage: 68,
  },
  rocky: {
    shape: 'bay_peninsula',
    beachCount: 1,
    beachWidthDeg: 28,
    cliffRatio: 84,
    reefCoverage: 28,
  },
};

export interface OceanBathymetryPayload {
  texture: THREE.DataTexture;
  minX: number;
  minZ: number;
  spanX: number;
  spanZ: number;
}

export function createDefaultTerrainGen(
  biome: IslandSpec['biome'],
  seed = 1945,
  beachHeadingDeg = -90
): IslandTerrainGenConfig {
  return {
    ...BIOME_DEFAULT_TERRAIN_GEN[biome],
    seed,
    beachHeadingDeg,
  };
}

/**
 * Legacy save compatibility helper:
 * - Silently strips deprecated `beachRatio` from older map saves
 * - Fills any missing `terrainGen` fields with biome defaults
 */
export function normalizeIslandTerrainGen(isl: IslandSpec): void {
  if (!isl.terrainGen) return;
  const def = BIOME_DEFAULT_TERRAIN_GEN[isl.biome] ?? BIOME_DEFAULT_TERRAIN_GEN.volcanic_black;
  const raw = isl.terrainGen as IslandTerrainGenConfig & { beachRatio?: number };
  const validShapes: IslandShapePreset[] = ['porkchop', 'crescent_atoll', 'elongated_ridge', 'bay_peninsula'];
  const shape = validShapes.includes(raw.shape) ? raw.shape : def.shape;
  const rawCount = Number(raw.beachCount);
  const beachCount: 1 | 2 | 3 = rawCount === 1 || rawCount === 2 || rawCount === 3 ? rawCount : def.beachCount;

  isl.terrainGen = {
    shape,
    seed: Number.isFinite(raw.seed) ? Math.round(raw.seed) : 1945,
    beachHeadingDeg: Number.isFinite(raw.beachHeadingDeg)
      ? THREE.MathUtils.clamp(Math.round(raw.beachHeadingDeg), -180, 180)
      : -90,
    beachCount,
    beachWidthDeg: Number.isFinite(raw.beachWidthDeg)
      ? THREE.MathUtils.clamp(Math.round(raw.beachWidthDeg), 15, 60)
      : def.beachWidthDeg,
    cliffRatio: Number.isFinite(raw.cliffRatio)
      ? THREE.MathUtils.clamp(Math.round(raw.cliffRatio), 0, 100)
      : def.cliffRatio,
    reefCoverage: Number.isFinite(raw.reefCoverage)
      ? THREE.MathUtils.clamp(Math.round(raw.reefCoverage), 0, 100)
      : def.reefCoverage,
  };
}

// ===== Fast deterministic seeded 2D Value-FBM Noise (allocation-free) =====
function hash2D(ix: number, iz: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return (((n ^ (n >>> 16)) >>> 0) / 4294967295) * 2 - 1;
}

function valueNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);

  return a + (b - a) * ux + (c + (d - c) * ux - (a + (b - a) * ux)) * uz;
}

function fbm2D(x: number, z: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 97) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.07;
  }
  return sum / norm;
}

function normalizeAngleRad(a: number): number {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes angular beach-sector directions (radians, atan2(dx, dz)) for an island's terrainGen.
 * Strictly determined by `beachHeadingDeg` and `beachCount` (1..3) — no conflicting ratio parameter.
 */
function getBeachAnglesRad(gen: IslandTerrainGenConfig): number[] {
  const primary = THREE.MathUtils.degToRad(gen.beachHeadingDeg);
  if (gen.beachCount === 1) return [primary];
  if (gen.beachCount === 2) {
    return [primary, normalizeAngleRad(primary + Math.PI * 0.62)];
  }
  return [
    primary,
    normalizeAngleRad(primary + Math.PI * 0.66),
    normalizeAngleRad(primary - Math.PI * 0.66),
  ];
}

interface ProceduralEvalResult {
  height: number;
  /** Signed inland distance in meters (> 0 inland, 0 shoreline, < 0 seaward) */
  dInlandMeters: number;
  /** 0..1 landing beach sector weight (strictly from beachCount/beachHeadingDeg/beachWidthDeg) */
  beachFactor: number;
  /** 0..1 offshore coral reef shoal intensity (0 inside deep-water beach approach channels) */
  reefStrength: number;
  /** 0..1 cliff steepness weight outside beach sectors */
  cliffStrength: number;
}

/**
 * Generates realistic 3D WWII Pacific islands with:
 * - True 3-stage coastal beach elevation profile (4°~8° landing apron -> 0°~3° coastal flat -> smoothstep mountain rise)
 * - Asymmetric natural peak distributions per island shape (eliminating uniform ring walls)
 * - Fragment-shader slope-locked PBR terrain blending (hard sand lock < 12°, forced cliff rock > 22°, zero vertex jaggies)
 * - Offshore 60m~150m translucent turquoise shallow coral reef shelves with automatic deep-water beach approach channels
 * - Real-geometry single-source-of-truth `getCoastalZone()` & Marching Squares coastline ribbons
 */
export class IslandTerrainManager {
  private scene: THREE.Scene;
  private root = new THREE.Group();
  private coastlineOverlayGroup = new THREE.Group();
  private coastlineOverlayVisible = false;
  private islands: IslandSpec[] = [];
  private islandGroups = new Map<string, THREE.Group>();
  private airfieldGroups = new Map<string, THREE.Group>();
  private onBathymetryChanged?: (payload: OceanBathymetryPayload | null) => void;

  public setBathymetryListener(cb: (payload: OceanBathymetryPayload | null) => void): void {
    this.onBathymetryChanged = cb;
    if (this.islands.length > 0) {
      this.emitBathymetry();
    }
  }

  private static disposeObject(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          for (const m of mesh.material) m.dispose();
        } else {
          mesh.material.dispose();
        }
      }
    });
  }

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.root);
    this.coastlineOverlayGroup.visible = false;
    this.scene.add(this.coastlineOverlayGroup);
  }

  public loadMap(map: MapConfig): void {
    this.clear();
    this.islands = map.islands;
    for (const isl of this.islands) {
      normalizeIslandTerrainGen(isl);
      this.buildIslandMesh(isl);
    }
    this.rebuildCoastlineOverlay();
    this.emitBathymetry();
  }

  /**
   * Smooth single-island incremental rebuild for live slider dragging:
   * disposes ONLY the target island's GPU resources, regenerates its mesh & reef rocks,
   * and updates seafloor bathymetry & coastline passability ribbons with zero memory leaks.
   */
  public rebuildSingleIsland(isl: IslandSpec): void {
    normalizeIslandTerrainGen(isl);
    const oldGroup = this.islandGroups.get(isl.id);
    if (oldGroup) {
      this.root.remove(oldGroup);
      IslandTerrainManager.disposeObject(oldGroup);
      this.islandGroups.delete(isl.id);
    }
    const idx = this.islands.findIndex((i) => i.id === isl.id);
    if (idx >= 0) this.islands[idx] = isl;
    else this.islands.push(isl);

    this.buildIslandMesh(isl);
    if (this.coastlineOverlayVisible) {
      this.rebuildCoastlineOverlay();
    }
    this.emitBathymetry();
  }

  public clear(): void {
    while (this.root.children.length > 0) {
      const child = this.root.children.pop()!;
      this.root.remove(child);
      IslandTerrainManager.disposeObject(child);
    }
    while (this.coastlineOverlayGroup.children.length > 0) {
      const child = this.coastlineOverlayGroup.children.pop()!;
      this.coastlineOverlayGroup.remove(child);
      IslandTerrainManager.disposeObject(child);
    }
    this.islandGroups.clear();
    this.airfieldGroups.clear();
    this.islands = [];
    this.onBathymetryChanged?.(null);
  }

  /**
   * Bakes a lightweight 256x256 world-space seafloor bathymetry texture (R=depth, G=reef, B=biome)
   * covering all islands + offshore reef shelves for the depth-aware ocean fragment shader.
   */
  private emitBathymetry(): void {
    if (!this.onBathymetryChanged) return;
    if (this.islands.length === 0) {
      this.onBathymetryChanged(null);
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const isl of this.islands) {
      const pad = Math.max(isl.avoidRadius * 1.65, 900);
      if (isl.x - pad < minX) minX = isl.x - pad;
      if (isl.x + pad > maxX) maxX = isl.x + pad;
      if (isl.z - pad < minZ) minZ = isl.z - pad;
      if (isl.z + pad > maxZ) maxZ = isl.z + pad;
    }
    const spanX = Math.max(400, maxX - minX);
    const spanZ = Math.max(400, maxZ - minZ);
    const res = 256;
    const data = new Uint8Array(res * res * 4);

    for (let iz = 0; iz < res; iz++) {
      const v = iz / (res - 1);
      const wz = minZ + v * spanZ;
      for (let ix = 0; ix < res; ix++) {
        const u = ix / (res - 1);
        const wx = minX + u * spanX;

        let bestH = -22;
        let bestReef = 0;
        let biomeCode = 128; // 0 = volcanic, 128 = rocky, 255 = tropical

        for (let k = 0; k < this.islands.length; k++) {
          const isl = this.islands[k];
          const dx = wx - isl.x;
          const dz = wz - isl.z;
          const maxR = isl.avoidRadius * 1.68;
          if (dx * dx + dz * dz > maxR * maxR) continue;

          if (isl.terrainGen) {
            const ev = this.evalProceduralIsland(isl, wx, wz);
            if (ev.height > bestH) {
              bestH = ev.height;
              biomeCode = isl.biome === 'tropical' ? 255 : isl.biome === 'volcanic_black' ? 0 : 128;
            }
            if (ev.reefStrength > bestReef && ev.dInlandMeters < 4) {
              bestReef = ev.reefStrength;
              biomeCode = isl.biome === 'tropical' ? 255 : isl.biome === 'volcanic_black' ? 0 : 128;
            }
          } else {
            const lh = this.getTerrainHeight(wx, wz);
            if (lh > bestH) {
              bestH = lh;
              biomeCode = isl.biome === 'tropical' ? 255 : isl.biome === 'volcanic_black' ? 0 : 128;
            }
          }
        }

        const off = (iz * res + ix) * 4;
        const normH = THREE.MathUtils.clamp((bestH + 22) / 26, 0, 1);
        data[off] = Math.round(normH * 255);
        data[off + 1] = Math.round(THREE.MathUtils.clamp(bestReef, 0, 1) * 255);
        data[off + 2] = biomeCode;
        data[off + 3] = 255;
      }
    }

    const texture = new THREE.DataTexture(data, res, res, THREE.RGBAFormat);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;

    this.onBathymetryChanged({ texture, minX, minZ, spanX, spanZ });
  }

  public updateAirfieldHeading(airfieldId: string, headingRad: number): boolean {
    const g = this.airfieldGroups.get(airfieldId);
    if (!g) return false;
    g.rotation.y = headingRad;
    return true;
  }

  public updateAirfieldPosition(airfieldId: string, x: number, z: number): boolean {
    const g = this.airfieldGroups.get(airfieldId);
    if (!g) return false;
    const groundY = this.getTerrainHeight(x, z);
    g.position.set(x, groundY + 0.6, z);
    return true;
  }

  public setCoastlineOverlayVisible(on: boolean): void {
    this.coastlineOverlayVisible = on;
    this.coastlineOverlayGroup.visible = on;
    if (on && this.coastlineOverlayGroup.children.length === 0 && this.islands.length > 0) {
      this.rebuildCoastlineOverlay();
    }
  }

  public getIslandObstacles(): IslandObstacle[] {
    return this.islands.map((i) => ({
      id: i.id,
      x: i.x,
      z: i.z,
      radius: i.avoidRadius,
    }));
  }

  /**
   * Computes how strongly an angle `theta = atan2(dx, dz)` falls inside a landing beach sector (0..1).
   * Strictly governed by `beachCount`, `beachHeadingDeg`, and `beachWidthDeg`.
   */
  private getBeachFactorForAngle(theta: number, gen: IslandTerrainGenConfig): number {
    const angles = getBeachAnglesRad(gen);
    const halfRad = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(gen.beachWidthDeg, 14, 65));
    let best = 0;
    for (const ang of angles) {
      const d = Math.abs(normalizeAngleRad(theta - ang));
      if (d < halfRad * 1.18) {
        const f = 1 - smoothstep(halfRad * 0.72, halfRad * 1.16, d);
        if (f > best) best = f;
      }
    }
    return best;
  }

  /**
   * Evaluates procedural Pacific island height, inland distance `d_inland` (meters), beach weight,
   * offshore coral reef shelf (60m~150m seaward with deep-water channels), and cliff weight.
   */
  private evalProceduralIsland(isl: IslandSpec, x: number, z: number): ProceduralEvalResult {
    const gen = isl.terrainGen!;
    const basePeak = isl.peaks[0] ?? {
      dx: 0,
      dz: 0,
      radiusX: isl.avoidRadius * 0.8,
      radiusZ: isl.avoidRadius * 0.72,
      height: SHAPE_DEFAULT_HEIGHT[gen.shape] ?? 95,
    };
    const R = Math.max(240, (basePeak.radiusX + basePeak.radiusZ) * 0.52);
    const maxH = Math.max(15, basePeak.height);

    // Local coordinates rotated so +fwd points toward primary `beachHeadingDeg`
    const dx = x - isl.x;
    const dz = z - isl.z;
    const rotRad = THREE.MathUtils.degToRad(gen.beachHeadingDeg);
    const cosR = Math.cos(rotRad);
    const sinR = Math.sin(rotRad);
    const fwd = (dx * sinR + dz * cosR) / R;
    const side = (dx * cosR - dz * sinR) / R;

    const theta = Math.atan2(dx, dz);
    const seed = gen.seed | 0;

    // Multi-octave organic coastline & mountain ridge noise
    const coastWarp = fbm2D(dx / (R * 0.62), dz / (R * 0.62), seed, 3) * 0.19;
    const ridgeNoise = fbm2D(dx / (R * 0.34), dz / (R * 0.34), seed + 311, 3);
    const fineNoise = fbm2D(dx / (R * 0.14), dz / (R * 0.14), seed + 733, 2);

    // Shape signed distance:
    // distNorm = 1.0 is the exact shoreline; < 1.0 is inland; > 1.0 is offshore sea.
    // `scaleMeters` converts (1.0 - distNorm) into real-world inland/seaward distance in meters.
    let distNorm = 1.6;
    let scaleMeters = R;
    let availInlandDepth = R * 0.85;
    let peakElev = 0; // Asymmetric 0..1 mountain envelope (localized peaks + low saddles, never uniform walls!)
    let bayMouthOpen = 0;
    let isCrescentInnerLagoon = 0;
    let isCrescentOuterCoast = 0;

    switch (gen.shape as IslandShapePreset) {
      case 'porkchop': {
        // Iwo Jima style: broad northern plateau, narrow southern neck + localized Mt. Suribachi cone
        const taper = THREE.MathUtils.lerp(0.54, 1.05, smoothstep(-0.85, 0.55, side));
        const nx = side / 1.18;
        const nz = (fwd + side * 0.12) / (0.78 * taper);
        distNorm = Math.hypot(nx, nz) + coastWarp;
        scaleMeters = R * 0.88;
        availInlandDepth = R * 0.68;

        const suribachi = Math.exp(-(((side + 0.72) * (side + 0.72)) / 0.085 + (fwd * fwd) / 0.095));
        const northHill = 0.54 * Math.exp(-(((side - 0.38) * (side - 0.38)) / 0.24 + ((fwd + 0.14) * (fwd + 0.14)) / 0.18));
        const saddle = 0.16 * Math.exp(-((side * side) / 0.55 + (fwd * fwd) / 0.42));
        peakElev = Math.max(suribachi, northHill, saddle);
        break;
      }

      case 'crescent_atoll': {
        // C-shaped coral atoll with wider gentle inner lagoon beaches, steeper reef-fringed outer ocean side,
        // and ASYMMETRIC localized headlands + low 5m~18m sandy saddles (never a uniform curved green wall!)
        const rRaw = Math.hypot(side, fwd);
        const r = rRaw + coastWarp * 0.42;
        const angFromBay = Math.abs(Math.atan2(side, fwd)); // 0 = lagoon entrance (+fwd), PI = back of crescent
        const ringRadius = 0.72;
        // Asymmetric arm thickness: gentler wider inner lagoon slope (0.44) vs slightly tighter outer sea slope (0.34)
        const isInner = r < ringRadius;
        const halfWidth = isInner ? 0.44 : 0.34;
        bayMouthOpen = 1 - smoothstep(0.40, 0.80, angFromBay);
        const ringDist = Math.abs(r - ringRadius) / halfWidth;
        distNorm = ringDist + bayMouthOpen * 1.45;
        scaleMeters = R * halfWidth;
        availInlandDepth = scaleMeters * 0.92;

        isCrescentInnerLagoon = (1 - smoothstep(0.56, 0.75, rRaw)) * (1 - bayMouthOpen);
        isCrescentOuterCoast = smoothstep(0.74, 0.92, rRaw) * (1 - bayMouthOpen);

        // Asymmetric peak distribution: 1 dominant headland knoll on one shoulder + 1 smaller knoll on opposite shoulder;
        // rest of the crescent transitions naturally into low 5m~18m saddles & sand spits!
        const peak1 = Math.exp(-(((side - 0.46) * (side - 0.46)) / 0.075 + ((fwd + 0.52) * (fwd + 0.52)) / 0.08));
        const peak2 = 0.52 * Math.exp(-(((side + 0.62) * (side + 0.62)) / 0.07 + ((fwd + 0.20) * (fwd + 0.20)) / 0.085));
        const lowDune = 0.14 + 0.08 * (ridgeNoise * 0.5 + 0.5);
        peakElev = Math.max(peak1, peak2, lowDune) * Math.max(0, 1 - ringDist * 0.75);
        break;
      }

      case 'elongated_ridge': {
        // Guadalcanal / Saipan style: asymmetric undulating mountain spine with 2 distinct peaks + low coastal saddles
        const bend = Math.sin(side * 1.85 + (seed % 7)) * 0.16;
        const nx = side / 1.38;
        const nz = (fwd - bend) / 0.68;
        distNorm = Math.hypot(nx, nz) + coastWarp;
        scaleMeters = R * 0.78;
        availInlandDepth = R * 0.58;

        const p1 = 0.98 * Math.exp(-(((side + 0.58) * (side + 0.58)) / 0.14 + ((fwd - bend + 0.08) * (fwd - bend + 0.08)) / 0.11));
        const p2 = 0.64 * Math.exp(-(((side - 0.36) * (side - 0.36)) / 0.16 + ((fwd - bend - 0.06) * (fwd - bend - 0.06)) / 0.12));
        const lowCol = 0.18 * Math.exp(-((side * side) / 0.7 + ((fwd - bend) * (fwd - bend)) / 0.26));
        peakElev = Math.max(p1, p2, lowCol);
        break;
      }

      case 'bay_peninsula':
      default: {
        // Horseshoe landing cove flanked by asymmetric rocky headlands & rear volcanic peak
        const baseR = Math.hypot(side / 1.06, (fwd + 0.12) / 0.96) + coastWarp;
        const coveDist = Math.hypot(side / 0.48, (fwd - 0.56) / 0.54);
        const coveCarve = (1 - smoothstep(0.44, 1.06, coveDist)) * 0.56;
        distNorm = baseR + coveCarve;
        scaleMeters = R * 0.86;
        availInlandDepth = R * 0.68;

        const headlandL = 0.74 * Math.exp(-(((side + 0.64) * (side + 0.64)) / 0.12 + ((fwd - 0.12) * (fwd - 0.12)) / 0.14));
        const headlandR = 0.48 * Math.exp(-(((side - 0.62) * (side - 0.62)) / 0.13 + ((fwd - 0.18) * (fwd - 0.18)) / 0.14));
        const backPeak = 0.98 * Math.exp(-(((side + 0.14) * (side + 0.14)) / 0.19 + ((fwd + 0.48) * (fwd + 0.48)) / 0.14));
        const lowPlain = 0.16 * Math.exp(-((side * side) / 0.5 + (fwd * fwd) / 0.45));
        peakElev = Math.max(headlandL, headlandR, backPeak, lowPlain);
        break;
      }
    }

    // Signed distance from shoreline in real meters: > 0 inland, < 0 seaward
    const dInlandMeters = (1.0 - distNorm) * scaleMeters;
    const dSeawardMeters = -dInlandMeters;

    // 1. Beach Sector Weight (strictly from beachCount, beachHeadingDeg, beachWidthDeg — zero conflict!)
    // Taper angular sector weight smoothly near island center (r < 0.32R) to eliminate any atan2 polar seam!
    const rNormCenter = Math.hypot(dx, dz) / R;
    const polarSafeMask = gen.shape === 'crescent_atoll' ? 1.0 : smoothstep(0.14, 0.36, rNormCenter);
    let beachFactor = this.getBeachFactorForAngle(theta, gen) * polarSafeMask;
    if (gen.shape === 'crescent_atoll') {
      // On crescent atolls, primary beach faces the sheltered inner lagoon mouth; gently favor inner lagoon within beach arcs
      const lagoonCenterDir = normalizeAngleRad(THREE.MathUtils.degToRad(gen.beachHeadingDeg) + Math.PI);
      const innerArcHalf = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(gen.beachWidthDeg * 1.15, 22, 72));
      const dLag = Math.abs(normalizeAngleRad(theta - lagoonCenterDir));
      const innerLagoonBeach = isCrescentInnerLagoon * (1 - smoothstep(innerArcHalf * 0.7, innerArcHalf * 1.15, dLag));
      beachFactor = Math.max(beachFactor * (1 - bayMouthOpen * 0.95), innerLagoonBeach);
    }

    // 2. Cliff Weight (outside beach sectors, scaled by cliffRatio; crescent outer coast slightly steeper)
    const cliffProb = THREE.MathUtils.clamp(gen.cliffRatio / 100, 0, 1);
    const cliffNoiseGate = smoothstep(
      1 - cliffProb - 0.16,
      1 - cliffProb + 0.16,
      (ridgeNoise + 1) * 0.5 + cliffProb * 0.28 + isCrescentOuterCoast * 0.12
    );
    const cliffStrength =
      (1 - beachFactor) *
      polarSafeMask *
      THREE.MathUtils.clamp(cliffProb * cliffNoiseGate + (1 - beachFactor) * cliffProb * 0.25, 0, 1);

    // 3. Elevation Profile
    let h = -18;
    if (dInlandMeters >= 0) {
      // Shared continuous interior elevation (zero angular discontinuity across island center!)
      const stageScale = THREE.MathUtils.clamp(availInlandDepth / 150, 0.62, 1.0);
      const L1 = 40 * stageScale; // Stage 1: Beach apron (0..40m), slope 4°~8° -> 0m..4.0m
      const L2 = 100 * stageScale; // Stage 2: Coastal flat (40..100m), slope 0°~3° -> 4.0m..6.2m
      const s1Peak = 4.0 * stageScale;
      const s2Top = s1Peak + 2.2 * stageScale;

      const effectiveMaxH =
        gen.shape === 'crescent_atoll'
          ? Math.min(maxH, 28 + (maxH - 28) * 0.72)
          : maxH;
      const sharedInteriorH = Math.max(
        s2Top + 2.5,
        peakElev * effectiveMaxH + ridgeNoise * Math.min(12, effectiveMaxH * 0.08) + fineNoise * 1.5
      );

      // ===== A. THREE-STAGE BEACH PROFILE (for landing beach sectors) =====
      const t1 = THREE.MathUtils.clamp(dInlandMeters / L1, 0, 1);
      const t2 = THREE.MathUtils.clamp((dInlandMeters - L1) / Math.max(10, L2 - L1), 0, 1);
      const hStage12 =
        dInlandMeters < L1
          ? s1Peak * (t1 * (1.12 - 0.12 * t1))
          : s1Peak + (s2Top - s1Peak) * (t2 * (0.6 + 0.4 * smoothstep(0, 1, t2)));
      const stage3Blend = smoothstep(L2, L2 + Math.max(95, availInlandDepth * 0.65), dInlandMeters);
      const hBeachProfile = THREE.MathUtils.lerp(hStage12, sharedInteriorH, stage3Blend);

      // ===== B. NON-BEACH COASTAL PROFILE (Steep 30°~55° Cliffs converging smoothly into shared interior) =====
      const cliffRiseDist = THREE.MathUtils.lerp(52, 32, cliffStrength);
      const cliffRimH = THREE.MathUtils.lerp(
        Math.min(14, effectiveMaxH * 0.35),
        Math.max(20, Math.min(36, effectiveMaxH * 0.48)),
        cliffStrength
      );
      const cliffRamp = 1 - Math.exp(-dInlandMeters / (cliffRiseDist * 0.40));
      const cliffCoastalH = Math.max(cliffRimH, Math.min(sharedInteriorH, cliffRimH + 14)) * cliffRamp;
      const cliffToInterior = smoothstep(cliffRiseDist * 0.8, cliffRiseDist + 115, dInlandMeters);
      const hCliffProfile = THREE.MathUtils.lerp(cliffCoastalH, sharedInteriorH, cliffToInterior);

      // Blend coastal profiles smoothly; deep inland both converge to sharedInteriorH with zero seam!
      const coastalBlendWeight = beachFactor * (1 - smoothstep(L2 + 40, L2 + 170, dInlandMeters) * 0.35);
      h = THREE.MathUtils.lerp(hCliffProfile, hBeachProfile, THREE.MathUtils.clamp(coastalBlendWeight, 0, 1));
    } else {
      // ===== C. SEAWARD BATHYMETRY (Deep Approach Channel in front of Beaches vs Steep Cliff Drop-off) =====
      // Beach offshore gently slopes near waterline then drops below -6.5m by 55m seaward,
      // carving an unmistakable dark-blue deep-water approach channel straight through offshore reef shelves!
      const hSeaBeach = -7.8 * smoothstep(0, 58, dSeawardMeters) - 10.2 * smoothstep(58, 185, dSeawardMeters);
      // Cliff offshore plunges rapidly from 0m to -18m within 38m
      const hSeaCliff = -18.0 * smoothstep(0, 38, dSeawardMeters);
      h = THREE.MathUtils.lerp(hSeaCliff, hSeaBeach, beachFactor);
    }

    // Extra user-sculpted peaks (index >= 1) evaluated continuously across land & sea (NO vertical discontinuity at dInland = 0!)
    for (let i = 1; i < isl.peaks.length; i++) {
      const pk = isl.peaks[i];
      const px = x - (isl.x + pk.dx);
      const pz = z - (isl.z + pk.dz);
      const normSq = (px * px) / (pk.radiusX * pk.radiusX) + (pz * pz) / (pk.radiusZ * pk.radiusZ);
      if (normSq < 2.6) {
        const contrib = pk.height * Math.exp(-normSq * 1.45);
        const peakH = -18 + contrib + (h > -16 ? Math.min(contrib, h + 18) * 0.18 : 0);
        if (peakH > h) h = peakH;
      }
    }

    // 4. Offshore Shallow Coral Reef Shelf (60m ~ 150m seaward, depth -4.0m ~ -0.5m)
    // Automatically cuts deep-water approach channels (< -6m) directly in front of every landing beach!
    let reefStrength = 0;
    const reefRatio = THREE.MathUtils.clamp(gen.reefCoverage / 100, 0, 1);
    if (reefRatio > 0.01 && dSeawardMeters > 0 && dSeawardMeters < 175 && bayMouthOpen < 0.28) {
      // Clean deep-water navigable approach channel directly in front of every beach sector!
      const channelClear = 1 - smoothstep(0.16, 0.45, beachFactor);
      // Reef shelf extends from shoreline out to 75m..155m depending on reefRatio + organic noise
      const outerReach = THREE.MathUtils.lerp(68, 155, reefRatio) * (0.78 + 0.32 * ((ridgeNoise + 1) * 0.5));
      const radialEnv =
        smoothstep(0, 18, dSeawardMeters) * (1 - smoothstep(outerReach * 0.68, outerReach, dSeawardMeters));
      const patchNoise = (fbm2D(dx / (R * 0.24), dz / (R * 0.24), seed + 919, 2) + 1) * 0.5;
      const coverageThresh = 1 - reefRatio;
      const patchGate = reefRatio >= 0.98 ? 1 : smoothstep(coverageThresh - 0.16, coverageThresh + 0.16, patchNoise + isCrescentOuterCoast * 0.14);
      reefStrength = radialEnv * channelClear * patchGate;

      if (reefStrength > 0.08) {
        // Raise submerged seabed to shallow coral shelf (-4.0m .. -0.55m), staying cleanly below waterline
        const reefDepth = THREE.MathUtils.lerp(-4.2, -0.55, smoothstep(0.08, 0.78, reefStrength));
        if (reefDepth > h) {
          h = reefDepth;
        }
      }
    }

    return { height: h, dInlandMeters, beachFactor, reefStrength, cliffStrength };
  }

  /**
   * Computes exact 3D terrain elevation at world (x, z).
   * Returns < 0 underwater, >= 0 on land.
   */
  public getTerrainHeight(x: number, z: number): number {
    let bestH = -22;

    for (const isl of this.islands) {
      const dxIsl = x - isl.x;
      const dzIsl = z - isl.z;
      const maxCheck = isl.avoidRadius * 1.7;
      if (dxIsl * dxIsl + dzIsl * dzIsl > maxCheck * maxCheck) continue;

      let h = -20;

      if (isl.terrainGen) {
        h = this.evalProceduralIsland(isl, x, z).height;
      } else {
        // Legacy peak-union island heightfield (100% backwards-compatible with default maps & older saves)
        for (const pk of isl.peaks) {
          const px = x - (isl.x + pk.dx);
          const pz = z - (isl.z + pk.dz);
          const normSq = (px * px) / (pk.radiusX * pk.radiusX) + (pz * pz) / (pk.radiusZ * pk.radiusZ);
          if (normSq < 2.6) {
            const contrib = pk.height * Math.exp(-normSq * 1.45);
            h = Math.max(h, -18 + contrib + (h > -16 ? Math.min(contrib, h + 18) * 0.22 : 0));
          }
        }
        if (h > -8) {
          const detail =
            Math.sin(x * 0.025 + z * 0.019) * 2.2 +
            Math.cos(x * 0.055 - z * 0.048) * 1.1;
          h += detail * THREE.MathUtils.clamp((h + 8) / 25, 0, 1);
        }
      }

      // Flatten plateaus smoothly around ALL island airfields so concrete runways lie flat! (zero-allocation hot path)
      const applyAirfieldFlatten = (af: { x: number; z: number; heading: number; length: number }) => {
        const ax = x - af.x;
        const az = z - af.z;
        const cos = Math.cos(-af.heading);
        const sin = Math.sin(-af.heading);
        const lx = ax * cos - az * sin;
        const lz = ax * sin + az * cos;
        const halfW = 62;
        const halfL = af.length * 0.62;
        const edgeDist = Math.max(Math.abs(lx) - halfW, Math.abs(lz) - halfL);
        if (edgeDist < 95) {
          const blend = 1 - THREE.MathUtils.clamp(edgeDist / 95, 0, 1);
          const smooth = blend * blend * (3 - 2 * blend);
          h = THREE.MathUtils.lerp(h, 34, smooth);
        }
      };
      if (isl.airfield) applyAirfieldFlatten(isl.airfield);
      if (isl.airfields) {
        for (let ai = 0; ai < isl.airfields.length; ai++) {
          applyAirfieldFlatten(isl.airfields[ai]);
        }
      }

      if (h > bestH) bestH = h;
    }

    return bestH;
  }

  public isLand(x: number, z: number): boolean {
    return this.getTerrainHeight(x, z) >= 0.2;
  }

  /**
   * Computes real terrain surface slope angle in degrees at (x, z) using central difference.
   */
  public getTerrainSlopeDeg(x: number, z: number, eps = 6): number {
    const gx = (this.getTerrainHeight(x + eps, z) - this.getTerrainHeight(x - eps, z)) / (2 * eps);
    const gz = (this.getTerrainHeight(x, z + eps) - this.getTerrainHeight(x, z - eps)) / (2 * eps);
    return THREE.MathUtils.radToDeg(Math.atan(Math.hypot(gx, gz)));
  }

  /**
   * Evaluates offshore coral reef blockage directly seaward of shoreline point `(x, z)` along negative terrain gradient.
   */
  private sampleSeawardReef(isl: IslandSpec, x: number, z: number): number {
    if (!isl.terrainGen || isl.terrainGen.reefCoverage <= 1) return 0;
    const gx = this.getTerrainHeight(x + 8, z) - this.getTerrainHeight(x - 8, z);
    const gz = this.getTerrainHeight(x, z + 8) - this.getTerrainHeight(x, z - 8);
    const len = Math.hypot(gx, gz);
    if (len < 1e-4) return this.evalProceduralIsland(isl, x, z).reefStrength;
    const outX = -gx / len;
    const outZ = -gz / len;
    let peakReef = 0;
    for (const dist of [28, 60, 95]) {
      const ev = this.evalProceduralIsland(isl, x + outX * dist, z + outZ * dist);
      if (ev.reefStrength > peakReef) peakReef = ev.reefStrength;
    }
    return peakReef;
  }

  /**
   * Densely probes the inland terrain profile behind shoreline point `(x, z)` (every 6m out to 60m + ±25° fan)
   * so narrow cliffs, airfield bluffs, or extra-peak walls can NEVER be stepped over or misclassified as green beaches!
   */
  private sampleInlandCoastalProfile(
    x: number,
    z: number,
    h0: number,
    host: IslandSpec
  ): { maxSlopeDeg: number; maxChordSlopeDeg: number; maxHeightWithin36m: number } {
    let gx = this.getTerrainHeight(x + 10, z) - this.getTerrainHeight(x - 10, z);
    let gz = this.getTerrainHeight(x, z + 10) - this.getTerrainHeight(x, z - 10);
    let len = Math.hypot(gx, gz);
    if (len < 0.25) {
      gx = this.getTerrainHeight(x + 24, z) - this.getTerrainHeight(x - 24, z);
      gz = this.getTerrainHeight(x, z + 24) - this.getTerrainHeight(x, z - 24);
      len = Math.hypot(gx, gz);
    }
    if (len < 0.15) {
      gx = host.x - x;
      gz = host.z - z;
      len = Math.hypot(gx, gz) || 1;
    }
    const inX = gx / len;
    const inZ = gz / len;

    const baseH = Math.max(0, h0);
    let maxSlopeDeg = this.getTerrainSlopeDeg(x, z, 4);
    let maxChordSlopeDeg = 0;
    let maxHeightWithin36m = baseH;

    // Dense 6m steps inland from 6m to 60m along primary inward normal
    for (let d = 6; d <= 60; d += 6) {
      const px = x + inX * d;
      const pz = z + inZ * d;
      const ph = this.getTerrainHeight(px, pz);
      const localS = this.getTerrainSlopeDeg(px, pz, 4);
      if (localS > maxSlopeDeg) maxSlopeDeg = localS;
      if (d <= 36 && ph > maxHeightWithin36m) maxHeightWithin36m = ph;
      if (d >= 12 && ph > baseH) {
        const chordDeg = THREE.MathUtils.radToDeg(Math.atan((ph - baseH) / d));
        if (chordDeg > maxChordSlopeDeg) maxChordSlopeDeg = chordDeg;
      }
    }

    // Also probe ±25° side rays at 18m & 36m so angled cliff corners never slip through
    const cos25 = 0.9063;
    const sin25 = 0.4226;
    for (const sign of [-1, 1]) {
      const rx = inX * cos25 - inZ * sin25 * sign;
      const rz = inX * sin25 * sign + inZ * cos25;
      for (const d of [18, 36]) {
        const px = x + rx * d;
        const pz = z + rz * d;
        const ph = this.getTerrainHeight(px, pz);
        const s = this.getTerrainSlopeDeg(px, pz, 5);
        if (s > maxSlopeDeg) maxSlopeDeg = s;
        if (ph > maxHeightWithin36m) maxHeightWithin36m = ph;
      }
    }

    return { maxSlopeDeg, maxChordSlopeDeg, maxHeightWithin36m };
  }

  /**
   * Real-Geometry Single Source of Truth for coastal passability (shared by gameplay & red/yellow/green coastline overlay):
   * - Green (`beach`): actual coastal slope < 12°, inland not blocked by cliff, AND no continuous offshore reef blockage
   * - Yellow (`reef`): not cliff-blocked, AND (offshore shallow reef present OR slope in 12° ~ 20°)
   * - Red (`cliff`): actual coastal slope > 20° OR immediate inland blocked by > 24° cliff wall
   */
  public getCoastalZone(x: number, z: number): CoastalZoneInfo {
    const h = this.getTerrainHeight(x, z);
    const slopeDeg = this.getTerrainSlopeDeg(x, z, 7);

    let host: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < isl.avoidRadius * 1.75 && d < bestD) {
        bestD = d;
        host = isl;
      }
    }

    if (!host) {
      return {
        kind: h >= 0.2 ? 'inland' : 'open_water',
        elevation: h,
        slopeDeg,
        passable: true,
        speedMultiplier: 1.0,
      };
    }

    // Offshore submerged coral reef shelf check
    if (host.terrainGen && h < 0.0) {
      const ev = this.evalProceduralIsland(host, x, z);
      if (ev.reefStrength > 0.22 && h > -4.6) {
        return {
          kind: 'reef',
          elevation: h,
          slopeDeg,
          passable: true,
          speedMultiplier: 0.45,
          biome: host.biome,
          islandId: host.id,
          reason: '浅水暗礁',
        };
      }
      if (h < -2.2) {
        return {
          kind: 'open_water',
          elevation: h,
          slopeDeg,
          passable: true,
          speedMultiplier: 1.0,
          biome: host.biome,
          islandId: host.id,
        };
      }
    } else if (h < -2.2) {
      return {
        kind: 'open_water',
        elevation: h,
        slopeDeg,
        passable: true,
        speedMultiplier: 1.0,
        biome: host.biome,
        islandId: host.id,
      };
    }

    // Coastal strip classification strictly from dense real terrain geometry + offshore reef state
    const isCoastalBand = h >= -2.2 && h <= 14.0;
    if (isCoastalBand) {
      const prof = this.sampleInlandCoastalProfile(x, z, h, host);
      const peakSlope = Math.max(slopeDeg, prof.maxSlopeDeg);
      const effSlope = Math.max(peakSlope, prof.maxChordSlopeDeg);
      const seawardReef = this.sampleSeawardReef(host, x, z);

      // 1. RED: actual slope > 20°, OR steep inland cliff rise
      if (peakSlope > 20 || prof.maxChordSlopeDeg > 16 || prof.maxHeightWithin36m > 11.5) {
        return {
          kind: 'cliff',
          elevation: h,
          slopeDeg: peakSlope,
          passable: false,
          speedMultiplier: 0,
          biome: host.biome,
          islandId: host.id,
          reason: '陡峭悬崖，不可登陆',
        };
      }

      // 2. YELLOW: offshore coral reef blockage OR moderate slope 12° ~ 20°
      if (seawardReef > 0.24 || effSlope >= 12) {
        return {
          kind: 'reef',
          elevation: h,
          slopeDeg: peakSlope,
          passable: true,
          speedMultiplier: seawardReef > 0.24 ? 0.45 : 0.68,
          biome: host.biome,
          islandId: host.id,
          reason: seawardReef > 0.24 ? '浅水暗礁' : '受限浅滩',
        };
      }

      // 3. GREEN: actual slope < 12° across coastal approach AND deep-water channel clear
      const softVolcanic = host.biome === 'volcanic_black';
      return {
        kind: 'beach',
        elevation: h,
        slopeDeg: peakSlope,
        passable: true,
        speedMultiplier: softVolcanic ? 0.82 : 1.0,
        biome: host.biome,
        islandId: host.id,
        reason: '可登陆沙滩',
      };
    }

    return {
      kind: 'inland',
      elevation: h,
      slopeDeg,
      passable: slopeDeg < 38,
      speedMultiplier: slopeDeg >= 30 ? 0.72 : 1.0,
      biome: host.biome,
      islandId: host.id,
    };
  }

  /**
   * Validates whether a beach landing point / landing craft target is allowed (blocks red cliff zones).
   */
  public validateBeachPlacement(x: number, z: number): { ok: boolean; zone: CoastalZoneInfo; msg: string } {
    const zone = this.getCoastalZone(x, z);
    if (zone.kind === 'cliff') {
      return {
        ok: false,
        zone,
        msg: zone.reason ?? '此处为陡峭悬崖，无法登陆',
      };
    }
    return {
      ok: true,
      zone,
      msg: zone.kind === 'reef' ? '浅水暗礁/受限区（登陆艇航速降低）' : '平缓沙滩，允许登陆',
    };
  }

  public findIslandAtPoint(x: number, z: number, extraPadding = 140): IslandSpec | null {
    let best: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d <= isl.avoidRadius + extraPadding && d < bestD) {
        bestD = d;
        best = isl;
      }
    }
    return best;
  }

  public findBestBeachLandingPoint(
    islandId: string,
    fromX: number,
    fromZ: number,
    threatFn?: (x: number, z: number) => number
  ): { x: number; z: number; inwardX: number; inwardZ: number } | null {
    const isl = this.islands.find((i) => i.id === islandId);
    if (!isl) return null;

    let best: { x: number; z: number; inwardX: number; inwardZ: number; score: number } | null = null;
    const rays = 56;
    const maxR = isl.avoidRadius * 1.4;

    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2;
      const sx = Math.sin(ang);
      const cz = Math.cos(ang);
      for (let r = maxR; r >= 60; r -= 18) {
        const px = isl.x + sx * r;
        const pz = isl.z + cz * r;
        const h = this.getTerrainHeight(px, pz);
        if (h >= 0.4) {
          const zone = this.getCoastalZone(px, pz);
          if (zone.kind === 'beach' || zone.kind === 'reef') {
            const distFromShip = Math.hypot(px - fromX, pz - fromZ);
            const reefPenalty = zone.kind === 'reef' ? 950 : 0;
            const threatPenalty = threatFn ? threatFn(px, pz) : 0;
            const score = distFromShip + zone.slopeDeg * 25 + reefPenalty + threatPenalty;
            if (!best || score < best.score) {
              const gx = this.getTerrainHeight(px + 8, pz) - this.getTerrainHeight(px - 8, pz);
              const gz = this.getTerrainHeight(px, pz + 8) - this.getTerrainHeight(px, pz - 8);
              const gl = Math.hypot(gx, gz) || 1;
              best = {
                x: Math.round(px),
                z: Math.round(pz),
                inwardX: Math.round(px + (gx / gl) * 110),
                inwardZ: Math.round(pz + (gz / gl) * 110),
                score,
              };
            }
          }
          break;
        }
      }
    }

    return best ? { x: best.x, z: best.z, inwardX: best.inwardX, inwardZ: best.inwardZ } : null;
  }

  /**
   * Builds color-coded coastline passability ribbons around EVERY shoreline contour
   * (outer coast + crescent inner lagoon + coves) using 2D Marching Squares at waterline,
   * classified directly by real-geometry `getCoastalZone(mx, mz)`!
   */
  public rebuildCoastlineOverlay(): void {
    while (this.coastlineOverlayGroup.children.length > 0) {
      const child = this.coastlineOverlayGroup.children.pop()!;
      this.coastlineOverlayGroup.remove(child);
      IslandTerrainManager.disposeObject(child);
    }

    const greenPositions: number[] = [];
    const yellowPositions: number[] = [];
    const redPositions: number[] = [];

    const iso = 0.45;
    const MS_TABLE: number[][][] = [
      [],
      [[3, 0]],
      [[0, 1]],
      [[3, 1]],
      [[1, 2]],
      [[3, 2], [0, 1]],
      [[0, 2]],
      [[3, 2]],
      [[2, 3]],
      [[0, 2]],
      [[0, 3], [1, 2]],
      [[1, 2]],
      [[1, 3]],
      [[0, 1]],
      [[3, 0]],
      [],
    ];

    for (const isl of this.islands) {
      const halfSpan = isl.avoidRadius * 1.48;
      const step = Math.max(14, Math.round((halfSpan * 2) / 104));
      const cols = Math.ceil((halfSpan * 2) / step) + 1;
      const rows = cols;
      const minX = isl.x - halfSpan;
      const minZ = isl.z - halfSpan;

      const grid = new Float32Array(cols * rows);
      for (let iz = 0; iz < rows; iz++) {
        const wz = minZ + iz * step;
        const rowOff = iz * cols;
        for (let ix = 0; ix < cols; ix++) {
          const wx = minX + ix * step;
          grid[rowOff + ix] = this.getTerrainHeight(wx, wz);
        }
      }

      const edgePoint = (
        edge: number,
        x0: number,
        z0: number,
        h0: number,
        h1: number,
        h2: number,
        h3: number
      ): [number, number] => {
        const interp = (a: number, b: number) => THREE.MathUtils.clamp((iso - a) / (b - a || 1e-6), 0.02, 0.98);
        if (edge === 0) return [x0 + interp(h0, h1) * step, z0];
        if (edge === 1) return [x0 + step, z0 + interp(h1, h2) * step];
        if (edge === 2) return [x0 + (1 - interp(h2, h3)) * step, z0 + step];
        return [x0, z0 + (1 - interp(h3, h0)) * step];
      };

      for (let iz = 0; iz < rows - 1; iz++) {
        const z0 = minZ + iz * step;
        const r0 = iz * cols;
        const r1 = (iz + 1) * cols;
        for (let ix = 0; ix < cols - 1; ix++) {
          const h0 = grid[r0 + ix];
          const h1 = grid[r0 + ix + 1];
          const h2 = grid[r1 + ix + 1];
          const h3 = grid[r1 + ix];

          const mask =
            (h0 >= iso ? 1 : 0) |
            (h1 >= iso ? 2 : 0) |
            (h2 >= iso ? 4 : 0) |
            (h3 >= iso ? 8 : 0);
          if (mask === 0 || mask === 15) continue;

          const x0 = minX + ix * step;
          const segPairs = MS_TABLE[mask];
          for (const [eA, eB] of segPairs) {
            const [ax, az] = edgePoint(eA, x0, z0, h0, h1, h2, h3);
            const [bx, bz] = edgePoint(eB, x0, z0, h0, h1, h2, h3);
            const mx = (ax + bx) * 0.5;
            const mz = (az + bz) * 0.5;

            const zone = this.getCoastalZone(mx, mz);
            const targetArr =
              zone.kind === 'beach'
                ? greenPositions
                : zone.kind === 'reef'
                ? yellowPositions
                : redPositions;

            const y = 2.2;
            targetArr.push(ax, y, az, bx, y, bz);
            targetArr.push(ax, y + 1.6, az, bx, y + 1.6, bz);
          }
        }
      }
    }

    const addSegs = (arr: number[], hex: number) => {
      if (arr.length === 0) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      const mat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.94 });
      this.coastlineOverlayGroup.add(new THREE.LineSegments(geo, mat));
    };

    addSegs(greenPositions, 0x22c55e);
    addSegs(yellowPositions, 0xfacc15);
    addSegs(redPositions, 0xef4444);
    this.coastlineOverlayGroup.visible = this.coastlineOverlayVisible;
  }

  /**
   * Builds a fragment-shader-driven PBR terrain material (`MeshStandardMaterial` + `onBeforeCompile`)
   * with per-pixel slope-locked sand (<12° & h<8m), vegetation, and forced cliff rock (>22°) plus fBm noise boundary breakup!
   */
  private createTerrainMaterial(biome: IslandSpec['biome'], maxHeight: number): THREE.MeshStandardMaterial {
    const palette =
      biome === 'volcanic_black'
        ? {
            sand: 0x433d36,       // Volcanic black-ash beach sand
            wetSand: 0x282522,    // Wet black surf sand
            grassLow: 0x565042,   // Ash scrubland
            grassHigh: 0x494f3a,  // Scorched hillside scrub
            rock: 0x2b2928,       // Dark basalt cliff wall
            peakRock: 0x3a3736,   // Mt. Suribachi volcanic cone rock
          }
        : biome === 'tropical'
        ? {
            sand: 0xecdaaa,       // Warm coral white/golden sand beach
            wetSand: 0xa6946c,    // Wet tidal coral sand
            grassLow: 0x407537,   // Coastal palm & tropical meadow
            grassHigh: 0x2d5429,  // Dense highland jungle
            rock: 0x4b4e50,       // Steep volcanic grey cliff
            peakRock: 0x595d56,   // Upper ridge outcrop
          }
        : {
            sand: 0xa69c86,       // Light coastal pebble sand
            wetSand: 0x6b675c,    // Wet tidal gravel
            grassLow: 0x566249,   // Coastal heath grass
            grassHigh: 0x444f3d,  // Highland moss/scrub
            rock: 0x464b50,       // Fortress cliff granite
            peakRock: 0x5c6268,   // Granite summit crag
          };

    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0.04,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSandColor = { value: new THREE.Color(palette.sand) };
      shader.uniforms.uWetSandColor = { value: new THREE.Color(palette.wetSand) };
      shader.uniforms.uGrassLowColor = { value: new THREE.Color(palette.grassLow) };
      shader.uniforms.uGrassHighColor = { value: new THREE.Color(palette.grassHigh) };
      shader.uniforms.uRockColor = { value: new THREE.Color(palette.rock) };
      shader.uniforms.uPeakRockColor = { value: new THREE.Color(palette.peakRock) };
      shader.uniforms.uMaxHeight = { value: Math.max(25, maxHeight) };

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vTerrainWorldPos;
          varying vec3 vTerrainWorldNormal;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec4 wpTerrain = modelMatrix * vec4(transformed, 1.0);
          vTerrainWorldPos = wpTerrain.xyz;
          vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec3 uSandColor;
          uniform vec3 uWetSandColor;
          uniform vec3 uGrassLowColor;
          uniform vec3 uGrassHighColor;
          uniform vec3 uRockColor;
          uniform vec3 uPeakRockColor;
          uniform float uMaxHeight;
          varying vec3 vTerrainWorldPos;
          varying vec3 vTerrainWorldNormal;

          float tHash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float tNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            float a = tHash(i);
            float b = tHash(i + vec2(1.0, 0.0));
            float c = tHash(i + vec2(0.0, 1.0));
            float d = tHash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
          }
          float tFbm(vec2 p) {
            float v = 0.0;
            v += 0.60 * tNoise(p);
            v += 0.30 * tNoise(p * 2.13 + vec2(17.3, 9.1));
            v += 0.10 * tNoise(p * 4.57 + vec2(5.7, 23.4));
            return v * 2.0 - 1.0;
          }`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec3 wn = normalize(vTerrainWorldNormal);
          float slopeDeg = degrees(acos(clamp(wn.y, 0.0, 1.0)));
          float h = vTerrainWorldPos.y;
          float nMacro = tFbm(vTerrainWorldPos.xz * 0.018);
          float nFine = tFbm(vTerrainWorldPos.xz * 0.085);

          // 1. Base vegetation layer (elevation-varied grass / jungle / volcanic scrub)
          float elevT = smoothstep(7.0, max(32.0, uMaxHeight * 0.62), h + nMacro * 6.0);
          vec3 vegCol = mix(uGrassLowColor, uGrassHighColor, clamp(elevT, 0.0, 1.0));
          vegCol *= (0.94 + 0.10 * nFine);

          // 2. Hard slope-locked sand beach: ONLY h < 8m AND slope < 12° (rapidly fades to 0 over 12°..15°!)
          float sandHeightMask = 1.0 - smoothstep(6.2 + nMacro * 0.9, 8.0 + nMacro * 0.6, h);
          float sandSlopeMask = 1.0 - smoothstep(11.8 + nFine * 0.6, 15.0 + nFine * 0.6, slopeDeg);
          float sandWeight = clamp(sandHeightMask * sandSlopeMask, 0.0, 1.0);
          float wetBand = 1.0 - smoothstep(-0.3, 1.05 + nFine * 0.25, h);
          vec3 sandCol = mix(uSandColor, uWetSandColor, wetBand) * (0.96 + 0.06 * nFine);

          // 3. Hard rock/cliff override: ANY pixel with slope > 22° is forced 100% dark rock regardless of elevation!
          float cliffMask = smoothstep(18.5 + nMacro * 1.1 + nFine * 0.7, 22.0 + nMacro * 0.6, slopeDeg);
          float peakRockMask = smoothstep(max(26.0, uMaxHeight * 0.72), max(40.0, uMaxHeight * 0.96), h + nMacro * 8.0) * 0.72;
          float rockWeight = clamp(max(cliffMask, peakRockMask), 0.0, 1.0);
          float strata = sin(h * 0.75 + nMacro * 3.5) * 0.06;
          vec3 rockCol = mix(uRockColor, uPeakRockColor, smoothstep(15.0, max(45.0, uMaxHeight), h)) * (0.94 + strata + 0.08 * nFine);

          // Compose: vegetation -> slope-locked beach sand -> forced steep cliff rock
          vec3 finalCol = mix(vegCol, sandCol, sandWeight);
          finalCol = mix(finalCol, rockCol, rockWeight);
          diffuseColor.rgb = finalCol;`
        );
    };

    mat.customProgramCacheKey = () => `island-pbr-slope-v1-${biome}-${Math.round(maxHeight)}`;
    return mat;
  }

  private buildIslandMesh(isl: IslandSpec): void {
    const islandGroup = new THREE.Group();
    const size = isl.avoidRadius * 2.95;
    // High-resolution terrain grid (192x192 -> ~9m spacing) for crisp coastal transitions & smooth beaches
    const segs = 192;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    let peakMax = 40;
    for (let i = 0; i < pos.count; i++) {
      const wx = isl.x + pos.getX(i);
      const wz = isl.z + pos.getZ(i);
      const h = this.getTerrainHeight(wx, wz);
      pos.setY(i, h);
      if (h > peakMax) peakMax = h;
    }
    geo.computeVertexNormals();

    const mat = this.createTerrainMaterial(isl.biome, peakMax);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(isl.x, 0, isl.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    islandGroup.add(mesh);

    // Scatter 3D exposed jagged coral reef rocks & surf rings strictly inside outer reef shelves (never in beach channels!)
    if (isl.terrainGen && isl.terrainGen.reefCoverage >= 10) {
      const rockMat = new THREE.MeshStandardMaterial({
        color: isl.biome === 'tropical' ? 0x7e7966 : 0x3b3e42,
        roughness: 0.95,
      });
      const surfMat = new THREE.MeshBasicMaterial({
        color: 0xdcf7f5,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rockGeo = new THREE.DodecahedronGeometry(8.5, 0);
      const surfGeo = new THREE.RingGeometry(8.5, 13.5, 14);
      surfGeo.rotateX(-Math.PI / 2);

      const count = Math.round((isl.terrainGen.reefCoverage / 100) * 52);
      const seed = isl.terrainGen.seed | 0;
      const baseR = isl.avoidRadius * 1.1;
      for (let k = 0; k < count; k++) {
        const ang = (k / Math.max(1, count)) * Math.PI * 2 + hash2D(k, seed, 17) * 0.24;
        for (const rScale of [0.58, 0.88, 1.04, 1.18]) {
          const rad = baseR * rScale * (0.88 + (hash2D(seed, k, Math.round(rScale * 100)) + 1) * 0.14);
          const rx = isl.x + Math.sin(ang) * rad;
          const rz = isl.z + Math.cos(ang) * rad;
          const ev = this.evalProceduralIsland(isl, rx, rz);
          if (ev.dInlandMeters < -14 && ev.reefStrength > 0.26 && ev.height < -0.25 && ev.height > -4.2) {
            const rk = new THREE.Mesh(rockGeo, rockMat);
            const sc = 0.65 + (hash2D(k, Math.round(rScale * 10), seed) + 1) * 0.45;
            rk.scale.set(sc * 1.4, sc * 0.46, sc);
            rk.position.set(rx, 0.55, rz);
            rk.rotation.y = ang;
            rk.castShadow = true;
            rk.receiveShadow = true;
            islandGroup.add(rk);

            const ring = new THREE.Mesh(surfGeo, surfMat);
            ring.scale.setScalar(sc * 1.15);
            ring.position.set(rx, 1.32, rz);
            islandGroup.add(ring);
            break;
          }
        }
      }
    }

    // Build visual Airfield Runway, Hangars & Control Tower for all airfields on island
    const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
    for (const af of allAfs) {
      this.buildAirfieldVisual(af, islandGroup);
    }

    this.islandGroups.set(isl.id, islandGroup);
    this.root.add(islandGroup);
  }

  private buildAirfieldVisual(af: NonNullable<IslandSpec['airfield']>, parentGroup: THREE.Group): void {
    const g = new THREE.Group();
    const groundY = this.getTerrainHeight(af.x, af.z);
    g.position.set(af.x, groundY + 0.6, af.z);
    g.rotation.y = af.heading;

    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(36, 1.2, af.length),
      new THREE.MeshStandardMaterial({ color: 0x3f4348, roughness: 0.9 })
    );
    runway.receiveShadow = true;
    g.add(runway);

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let z = -af.length * 0.44; z <= af.length * 0.44; z += 24) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 12), stripeMat);
      dash.position.set(0, 0.68, z);
      g.add(dash);
    }

    const hangarMat = new THREE.MeshStandardMaterial({ color: 0x5c6358, roughness: 0.8 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.7 });
    for (const hz of [-45, 35]) {
      const hangar = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 32), hangarMat);
      hangar.position.set(34, 5, hz);
      hangar.castShadow = true;
      g.add(hangar);
    }
    const tower = new THREE.Mesh(new THREE.BoxGeometry(9, 18, 9), hangarMat);
    tower.position.set(32, 9, -5);
    tower.castShadow = true;
    g.add(tower);
    const towerCab = new THREE.Mesh(new THREE.BoxGeometry(11, 4, 11), darkMat);
    towerCab.position.set(32, 18.5, -5);
    g.add(towerCab);

    this.airfieldGroups.set(af.id, g);
    parentGroup.add(g);
  }
}
