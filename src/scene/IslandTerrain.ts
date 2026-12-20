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

export const BIOME_DEFAULT_TERRAIN_GEN: Record<
  IslandSpec['biome'],
  Omit<IslandTerrainGenConfig, 'seed' | 'beachHeadingDeg'>
> = {
  volcanic_black: {
    shape: 'porkchop',
    beachCount: 2,
    beachWidthDeg: 30,
    cliffRatio: 76,
    reefCoverage: 16,
  },
  tropical: {
    shape: 'crescent_atoll',
    beachCount: 2,
    beachWidthDeg: 34,
    cliffRatio: 32,
    reefCoverage: 72,
  },
  rocky: {
    shape: 'bay_peninsula',
    beachCount: 1,
    beachWidthDeg: 26,
    cliffRatio: 86,
    reefCoverage: 24,
  },
};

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

  return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uz;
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
 * Computes angular beach-sector directions (radians, atan2(x, z)) for an island's terrainGen.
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

/**
 * Generates realistic 3D WWII Pacific islands (irregular coastlines, volcanic cones,
 * crescent atolls, coastal cliffs, gentle landing beaches, outer coral reef bands,
 * and flattened airfield plateaus) with fast analytical `getTerrainHeight(x, z)`
 * and `getCoastalZone(x, z)` passability queries.
 */
export class IslandTerrainManager {
  private scene: THREE.Scene;
  private root = new THREE.Group();
  private coastlineOverlayGroup = new THREE.Group();
  private coastlineOverlayVisible = false;
  private islands: IslandSpec[] = [];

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
      this.buildIslandMesh(isl);
    }
    this.rebuildCoastlineOverlay();
  }

  public clear(): void {
    while (this.root.children.length > 0) {
      const child = this.root.children.pop()!;
      this.root.remove(child);
    }
    while (this.coastlineOverlayGroup.children.length > 0) {
      const child = this.coastlineOverlayGroup.children.pop()!;
      this.coastlineOverlayGroup.remove(child);
    }
    this.islands = [];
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
   */
  private getBeachFactorForAngle(theta: number, gen: IslandTerrainGenConfig): number {
    const angles = getBeachAnglesRad(gen);
    const halfRad = THREE.MathUtils.degToRad(Math.max(12, Math.min(55, gen.beachWidthDeg)));
    let best = 0;
    for (const ang of angles) {
      const d = Math.abs(normalizeAngleRad(theta - ang));
      if (d < halfRad * 1.45) {
        const f = 1 - smoothstep(halfRad * 0.55, halfRad * 1.4, d);
        if (f > best) best = f;
      }
    }
    return best;
  }

  /**
   * Evaluates procedural Pacific island height & reef mask for a single island with `terrainGen`.
   */
  private evalProceduralIsland(
    isl: IslandSpec,
    x: number,
    z: number
  ): { height: number; beachFactor: number; reefStrength: number; cliffStrength: number } {
    const gen = isl.terrainGen!;
    const basePeak = isl.peaks[0] ?? { dx: 0, dz: 0, radiusX: isl.avoidRadius * 0.8, radiusZ: isl.avoidRadius * 0.72, height: 95 };
    const R = Math.max(240, (basePeak.radiusX + basePeak.radiusZ) * 0.52);
    const maxH = Math.max(28, basePeak.height);

    // Local coordinates rotated so +Z points along `beachHeadingDeg`
    const dx = x - isl.x;
    const dz = z - isl.z;
    const rotRad = THREE.MathUtils.degToRad(gen.beachHeadingDeg);
    const cosR = Math.cos(rotRad);
    const sinR = Math.sin(rotRad);
    // In rotated frame: fwd = projection toward primary beach, side = perpendicular
    const fwd = (dx * sinR + dz * cosR) / R;
    const side = (dx * cosR - dz * sinR) / R;

    const theta = Math.atan2(dx, dz);
    const seed = gen.seed | 0;

    // Multi-octave organic coastline warp
    const coastWarp = fbm2D(dx / (R * 0.58), dz / (R * 0.58), seed, 3) * 0.24;
    const ridgeNoise = fbm2D(dx / (R * 0.34), dz / (R * 0.34), seed + 311, 3);
    const fineNoise = fbm2D(dx / (R * 0.14), dz / (R * 0.14), seed + 733, 2);

    // Shape-specific signed-like normalized distance `distNorm` (<= 1.0 = inside island coast)
    // and interior peak profile `peakElev` (0..1)
    let distNorm = 1.5;
    let peakElev = 0;

    switch (gen.shape as IslandShapePreset) {
      case 'porkchop': {
        // Iwo Jima style: broad northern plateau (side > 0), narrow southern neck + steep Mt. Suribachi cone (side < -0.55)
        const taper = THREE.MathUtils.lerp(0.52, 1.06, smoothstep(-0.85, 0.55, side));
        const nx = side / 1.18;
        const nz = (fwd + side * 0.12) / (0.76 * taper);
        distNorm = Math.hypot(nx, nz) + coastWarp;
        // Steep volcanic cone at southern tip + broad northern ash plateau
        const suribachi = Math.exp(-(((side + 0.78) * (side + 0.78)) / 0.10 + (fwd * fwd) / 0.11));
        const northPlateau = 0.44 * Math.exp(-(((side - 0.32) * (side - 0.32)) / 0.48 + (fwd * fwd) / 0.34));
        peakElev = Math.max(suribachi, northPlateau + 0.22 * suribachi);
        break;
      }
      case 'crescent_atoll': {
        // C-shaped coral atoll enclosing a sheltered lagoon opening toward primary beach (+fwd)
        const r = Math.hypot(side, fwd) + coastWarp * 0.65;
        const angFromBay = Math.abs(Math.atan2(side, fwd)); // 0 = lagoon entrance
        const ringRadius = 0.76;
        const ringThickness = 0.30;
        const bayMouthCut = 1 - smoothstep(0.32, 0.72, angFromBay); // opens mouth facing beachHeadingDeg
        const ringDist = Math.abs(r - ringRadius) / ringThickness;
        distNorm = ringDist + bayMouthCut * 1.15;
        // Low sandy ridge along the coral crescent
        peakElev = Math.max(0, 1 - ringDist) * (0.42 + 0.25 * Math.abs(ridgeNoise));
        break;
      }
      case 'elongated_ridge': {
        // Elongated Pacific mountain ridge (Guadalcanal / Saipan) with undulating spine & 3 peaks
        const bend = Math.sin(side * 1.9 + (seed % 7)) * 0.18;
        const nx = side / 1.38;
        const nz = (fwd - bend) / 0.66;
        distNorm = Math.hypot(nx, nz) + coastWarp;
        const p1 = 0.95 * Math.exp(-(((side + 0.55) * (side + 0.55)) / 0.22 + ((fwd - bend) * (fwd - bend)) / 0.16));
        const p2 = 0.78 * Math.exp(-(((side - 0.15) * (side - 0.15)) / 0.24 + ((fwd - bend) * (fwd - bend)) / 0.18));
        const p3 = 0.62 * Math.exp(-(((side - 0.72) * (side - 0.72)) / 0.20 + ((fwd - bend) * (fwd - bend)) / 0.15));
        peakElev = Math.max(p1, p2, p3);
        break;
      }
      case 'bay_peninsula':
      default: {
        // Horseshoe bay with two rocky headlands flanking a recessed landing cove facing +fwd
        const baseR = Math.hypot(side / 1.05, (fwd + 0.12) / 0.95) + coastWarp;
        // Carve recessed cove into +fwd side
        const coveDist = Math.hypot(side / 0.46, (fwd - 0.55) / 0.52);
        const coveCarve = (1 - smoothstep(0.45, 1.05, coveDist)) * 0.55;
        distNorm = baseR + coveCarve;
        const headlandL = 0.85 * Math.exp(-(((side + 0.62) * (side + 0.62)) / 0.20 + ((fwd - 0.15) * (fwd - 0.15)) / 0.22));
        const headlandR = 0.78 * Math.exp(-(((side - 0.62) * (side - 0.62)) / 0.20 + ((fwd - 0.15) * (fwd - 0.15)) / 0.22));
        const backRidge = 0.96 * Math.exp(-((side * side) / 0.52 + ((fwd + 0.48) * (fwd + 0.48)) / 0.22));
        peakElev = Math.max(headlandL, headlandR, backRidge);
        break;
      }
    }

    const beachFactor = this.getBeachFactorForAngle(theta, gen);
    const cliffProb = THREE.MathUtils.clamp(gen.cliffRatio / 100, 0, 1);
    const cliffNoiseGate = smoothstep(1 - cliffProb - 0.18, 1 - cliffProb + 0.18, (ridgeNoise + 1) * 0.5 + cliffProb * 0.25);
    const cliffStrength = (1 - beachFactor) * cliffProb * cliffNoiseGate;

    // Land mask (0 underwater -> 1 interior)
    let h = -20;
    if (distNorm < 1.15) {
      // Beach sectors get a long, gentle 5°~12° coastal ramp; cliff sectors get an abrupt steep step (>30°)
      const beachEdge = 1 - smoothstep(0.62, 1.04, distNorm);
      const cliffEdge = 1 - smoothstep(0.88, 1.0, distNorm);
      const landAlpha = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(1 - smoothstep(0.72, 1.02, distNorm), cliffEdge, cliffStrength),
        beachEdge,
        beachFactor
      );

      // Base shoreline height: gentle beach apron (~14m) vs sheer coastal cliff bluff (~26..42m)
      const coastShelf = THREE.MathUtils.lerp(
        18 + cliffStrength * Math.min(34, maxH * 0.32),
        12,
        beachFactor
      );

      // Mountain interior height (suppressed slightly near beach corridors so tanks can drive inland smoothly)
      const inlandOpen = smoothstep(0.95, 0.35, distNorm);
      const beachCorridorSoften = 1 - beachFactor * 0.55 * smoothstep(0.35, 0.92, distNorm);
      const interiorH = peakElev * maxH * beachCorridorSoften + ridgeNoise * maxH * 0.08 * inlandOpen + fineNoise * 3.0;

      h = -18 + landAlpha * (18 + Math.max(coastShelf, interiorH * 0.88 + coastShelf * 0.28));

      // Extra sculpted peaks added manually by user via SandboxEditor island tool (index >= 1)
      for (let i = 1; i < isl.peaks.length; i++) {
        const pk = isl.peaks[i];
        const px = x - (isl.x + pk.dx);
        const pz = z - (isl.z + pk.dz);
        const normSq = (px * px) / (pk.radiusX * pk.radiusX) + (pz * pz) / (pk.radiusZ * pk.radiusZ);
        if (normSq < 2.6) {
          const contrib = pk.height * Math.exp(-normSq * 1.45);
          h = Math.max(h, -18 + contrib + (h > -16 ? Math.min(contrib, h + 18) * 0.22 : 0));
        }
      }
    }

    // Outer coral reef / shoal belt outside waterline, with automatic navigable channel gaps at beaches
    let reefStrength = 0;
    const reefRatio = THREE.MathUtils.clamp(gen.reefCoverage / 100, 0, 1);
    if (reefRatio > 0.02 && distNorm >= 0.96 && distNorm <= 1.38 && h < 0.8) {
      // Leave clean navigable approach channel directly in front of each beach sector
      const channelClear = 1 - beachFactor;
      const bandProfile = Math.sin(THREE.MathUtils.clamp((distNorm - 0.96) / 0.42, 0, 1) * Math.PI);
      const reefNoise = (fbm2D(dx / (R * 0.19), dz / (R * 0.19), seed + 919, 2) + 1) * 0.5;
      const gate = smoothstep(1 - reefRatio * 0.95, 1.05 - reefRatio * 0.45, reefNoise);
      reefStrength = bandProfile * channelClear * gate;
      if (reefStrength > 0.15) {
        // Shallow turquoise coral shelf (-1.5m .. +0.3m) with occasional exposed jagged reef rock tips
        const reefTip = fineNoise > 0.42 ? (fineNoise - 0.42) * 3.8 * reefStrength : 0;
        const reefH = THREE.MathUtils.lerp(-5.5, -0.55, reefStrength) + reefTip;
        if (reefH > h) h = reefH;
      }
    }

    return { height: h, beachFactor, reefStrength, cliffStrength };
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
      const maxCheck = isl.avoidRadius * 1.6;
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

      // Flatten plateaus smoothly around ALL island airfields so concrete runways lie flat!
      const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
      for (const af of allAfs) {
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
      }

      if (h > bestH) bestH = h;
    }

    return bestH;
  }

  public isLand(x: number, z: number): boolean {
    return this.getTerrainHeight(x, z) >= 0.2;
  }

  /**
   * Computes terrain slope angle in degrees at (x, z) using central difference.
   */
  public getTerrainSlopeDeg(x: number, z: number, eps = 6): number {
    const gx = (this.getTerrainHeight(x + eps, z) - this.getTerrainHeight(x - eps, z)) / (2 * eps);
    const gz = (this.getTerrainHeight(x, z + eps) - this.getTerrainHeight(x, z - eps)) / (2 * eps);
    return THREE.MathUtils.radToDeg(Math.atan(Math.hypot(gx, gz)));
  }

  /**
   * Queries coastal geological zone & passability at world (x, z).
   * Used by landing craft navigation, beach placement validation, vehicle speed modifiers, and coastline heatband.
   */
  public getCoastalZone(x: number, z: number): CoastalZoneInfo {
    const h = this.getTerrainHeight(x, z);
    const slopeDeg = this.getTerrainSlopeDeg(x, z, 7);

    // Find closest relevant island
    let host: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < isl.avoidRadius * 1.65 && d < bestD) {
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

    // Procedural island reef & beach classification
    if (host.terrainGen) {
      const ev = this.evalProceduralIsland(host, x, z);
      if (ev.reefStrength > 0.22 && h < 1.2) {
        return {
          kind: 'reef',
          elevation: h,
          slopeDeg,
          passable: true,
          speedMultiplier: 0.45,
          biome: host.biome,
          islandId: host.id,
          reason: '浅水暗礁带，普通登陆艇航速大幅降低',
        };
      }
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

    // Coastal strip & steep terrain check
    const isNearCoast = h >= -2.2 && h <= 16;
    if (slopeDeg >= 26 && (isNearCoast || h <= 38)) {
      return {
        kind: 'cliff',
        elevation: h,
        slopeDeg,
        passable: false,
        speedMultiplier: 0,
        biome: host.biome,
        islandId: host.id,
        reason: `陡峭悬崖区（坡度 ${Math.round(slopeDeg)}°），禁止登陆`,
      };
    }

    if (h <= 11.5) {
      const softVolcanic = host.biome === 'volcanic_black';
      return {
        kind: 'beach',
        elevation: h,
        slopeDeg,
        passable: true,
        speedMultiplier: softVolcanic ? 0.82 : 1.0,
        biome: host.biome,
        islandId: host.id,
        reason: softVolcanic ? '松软火山黑沙滩（载具轻度减速）' : '平缓可登陆沙滩',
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
      msg: zone.kind === 'reef' ? '浅水暗礁区（登陆艇航速降低）' : '平缓沙滩，允许登陆',
    };
  }

  /**
   * Finds the best passable green beach waterline coordinate on an island (preferring the side facing `fromX, fromZ`).
   */
  public findBestBeachLandingPoint(
    islandId: string,
    fromX: number,
    fromZ: number
  ): { x: number; z: number; inwardX: number; inwardZ: number } | null {
    const isl = this.islands.find((i) => i.id === islandId);
    if (!isl) return null;

    let best: { x: number; z: number; inwardX: number; inwardZ: number; score: number } | null = null;
    const rays = 48;
    const maxR = isl.avoidRadius * 1.35;

    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2;
      const sx = Math.sin(ang);
      const cz = Math.cos(ang);
      // March inward from sea to locate waterline
      for (let r = maxR; r >= 60; r -= 20) {
        const px = isl.x + sx * r;
        const pz = isl.z + cz * r;
        const h = this.getTerrainHeight(px, pz);
        if (h >= 0.4) {
          const zone = this.getCoastalZone(px, pz);
          if (zone.kind === 'beach') {
            const distFromShip = Math.hypot(px - fromX, pz - fromZ);
            // Prefer low slope & closer to attacking ship
            const score = distFromShip + zone.slopeDeg * 25;
            if (!best || score < best.score) {
              const inR = Math.max(40, r - 120);
              best = {
                x: Math.round(px),
                z: Math.round(pz),
                inwardX: Math.round(isl.x + sx * inR),
                inwardZ: Math.round(isl.z + cz * inR),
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
   * Builds color-coded coastline passability ribbons around every island:
   * - Green: gentle landing beach
   * - Yellow: outer coral reef / shoal / soft sand warning
   * - Red: steep impassable cliff
   */
  public rebuildCoastlineOverlay(): void {
    while (this.coastlineOverlayGroup.children.length > 0) {
      const child = this.coastlineOverlayGroup.children.pop()!;
      this.coastlineOverlayGroup.remove(child);
    }

    const greenPositions: number[] = [];
    const yellowPositions: number[] = [];
    const redPositions: number[] = [];

    for (const isl of this.islands) {
      const rays = 96;
      const maxR = isl.avoidRadius * 1.42;
      const ringPts: Array<{ x: number; y: number; z: number; color: 'green' | 'yellow' | 'red' } | null> = [];

      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2;
        const sx = Math.sin(ang);
        const cz = Math.cos(ang);

        let foundCoast: { x: number; z: number; h: number; r: number } | null = null;
        let hasOuterReef = false;

        for (let r = maxR; r >= 30; r -= 12) {
          const px = isl.x + sx * r;
          const pz = isl.z + cz * r;
          const h = this.getTerrainHeight(px, pz);
          if (isl.terrainGen && h < 0.3 && h > -3.5) {
            const ev = this.evalProceduralIsland(isl, px, pz);
            if (ev.reefStrength > 0.25) hasOuterReef = true;
          }
          if (h >= 0.35) {
            foundCoast = { x: px, z: pz, h, r };
            break;
          }
        }

        if (!foundCoast) {
          ringPts.push(null);
          continue;
        }

        const zone = this.getCoastalZone(foundCoast.x, foundCoast.z);
        // Also check slightly inland (+18m) so cliffs right behind waterline show red
        const inZone = this.getCoastalZone(
          isl.x + sx * Math.max(20, foundCoast.r - 18),
          isl.z + cz * Math.max(20, foundCoast.r - 18)
        );

        let color: 'green' | 'yellow' | 'red' = 'green';
        if (zone.kind === 'cliff' || inZone.kind === 'cliff' || Math.max(zone.slopeDeg, inZone.slopeDeg) >= 26) {
          color = 'red';
        } else if (hasOuterReef || zone.kind === 'reef' || Math.max(zone.slopeDeg, inZone.slopeDeg) >= 16) {
          color = 'yellow';
        } else {
          color = 'green';
        }

        ringPts.push({
          x: foundCoast.x,
          y: Math.max(1.8, foundCoast.h + 2.6),
          z: foundCoast.z,
          color,
        });
      }

      // Connect consecutive coastline samples into thick double-pass ribbon segments
      for (let i = 0; i < rays; i++) {
        const a = ringPts[i];
        const b = ringPts[(i + 1) % rays];
        if (!a || !b) continue;
        if (Math.hypot(b.x - a.x, b.z - a.z) > 220) continue;

        const targetArr =
          a.color === 'red' || b.color === 'red'
            ? redPositions
            : a.color === 'yellow' || b.color === 'yellow'
            ? yellowPositions
            : greenPositions;

        targetArr.push(a.x, a.y, a.z, b.x, b.y, b.z);
        // Second slightly higher line for better visibility from high RTS camera
        targetArr.push(a.x, a.y + 2.2, a.z, b.x, b.y + 2.2, b.z);
      }
    }

    const addSegs = (arr: number[], hex: number) => {
      if (arr.length === 0) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      const mat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.92 });
      this.coastlineOverlayGroup.add(new THREE.LineSegments(geo, mat));
    };

    addSegs(greenPositions, 0x22c55e);
    addSegs(yellowPositions, 0xfacc15);
    addSegs(redPositions, 0xef4444);
    this.coastlineOverlayGroup.visible = this.coastlineOverlayVisible;
  }

  private buildIslandMesh(isl: IslandSpec): void {
    const size = isl.avoidRadius * 2.85;
    const segs = 128;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();
    const cliffCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = isl.x + lx;
      const wz = isl.z + lz;
      const h = this.getTerrainHeight(wx, wz);
      pos.setY(i, h);

      const slopeDeg = h > -2.5 ? this.getTerrainSlopeDeg(wx, wz, 8) : 0;
      const ev = isl.terrainGen ? this.evalProceduralIsland(isl, wx, wz) : null;

      // Biome-authentic vertex coloring by elevation, reef shelf & cliff slope
      if (ev && ev.reefStrength > 0.2 && h < 0.7) {
        // Turquoise coral reef shelf & pale submerged coral shoal
        if (h > 0.1) {
          col.setHex(0x6c7065); // Exposed jagged coral/rock tip
        } else {
          col.setHex(isl.biome === 'tropical' ? 0x2dd4bf : 0x387a7d);
        }
      } else if (isl.biome === 'volcanic_black') {
        if (h < 0.6) {
          col.setHex(0x1f2428);
        } else if (h < 8.5) {
          col.setHex(0x3a3733); // Volcanic black-sand beach
        } else if (h < 34) {
          col.setHex(0x524c42); // Ash plateau & sparse scrub
        } else if (h < 82) {
          col.setHex(0x4c523b); // Scorched volcanic slopes
        } else {
          col.setHex(0x383635); // Mount Suribachi basalt peak
        }
      } else if (isl.biome === 'tropical') {
        if (h < 0.6) {
          col.setHex(0x28858b); // Shallow turquoise lagoon
        } else if (h < 7.5) {
          col.setHex(0xe2d2aa); // Bright coral white/golden sand beach
        } else if (h < 42) {
          col.setHex(0x3b6e35); // Lush tropical jungle
        } else {
          col.setHex(0x525d48); // Volcanic ridge rock
        }
      } else {
        // Rocky strait fortress
        if (h < 1.0) {
          col.setHex(0x3f474d);
        } else if (h < 9.5) {
          col.setHex(0x888070); // Pebble cove beach
        } else if (h < 48) {
          col.setHex(0x525d46);
        } else {
          col.setHex(0x5a5f64);
        }
      }

      // Steep cliff rock shading (visually distinguishes red impassable cliffs from gentle beaches!)
      if (h > 0.4 && slopeDeg > 23) {
        const rockBlend = smoothstep(23, 35, slopeDeg);
        cliffCol.setHex(isl.biome === 'volcanic_black' ? 0x2b2928 : 0x4b4e50);
        col.lerp(cliffCol, rockBlend * 0.85);
      }

      const jitter = Math.sin(wx * 0.13) * Math.cos(wz * 0.11) * 0.038;
      colors[i * 3] = THREE.MathUtils.clamp(col.r + jitter, 0, 1);
      colors[i * 3 + 1] = THREE.MathUtils.clamp(col.g + jitter, 0, 1);
      colors[i * 3 + 2] = THREE.MathUtils.clamp(col.b + jitter, 0, 1);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.04,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(isl.x, 0, isl.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    this.root.add(mesh);

    // Scatter visual exposed coral reef rocks in high-reef bands for unmistakable tactical readability
    if (isl.terrainGen && isl.terrainGen.reefCoverage >= 15) {
      const rockMat = new THREE.MeshStandardMaterial({
        color: isl.biome === 'tropical' ? 0x7b786a : 0x3b3d3e,
        roughness: 0.95,
      });
      const rockGeo = new THREE.DodecahedronGeometry(9, 0);
      const count = Math.round((isl.terrainGen.reefCoverage / 100) * 28);
      const seed = isl.terrainGen.seed | 0;
      const baseR = isl.avoidRadius * 0.95;
      for (let k = 0; k < count; k++) {
        const ang = ((k / Math.max(1, count)) * Math.PI * 2) + hash2D(k, seed, 17) * 0.25;
        const rad = baseR * (0.85 + (hash2D(seed, k, 53) + 1) * 0.22);
        const rx = isl.x + Math.sin(ang) * rad;
        const rz = isl.z + Math.cos(ang) * rad;
        const ev = this.evalProceduralIsland(isl, rx, rz);
        if (ev.reefStrength > 0.3 && ev.height < 0.8 && ev.height > -4.5) {
          const rk = new THREE.Mesh(rockGeo, rockMat);
          const sc = 0.65 + ((hash2D(k, k, seed) + 1) * 0.45);
          rk.scale.set(sc * 1.3, sc * 0.48, sc);
          rk.position.set(rx, 0.35, rz);
          rk.rotation.y = ang;
          rk.castShadow = true;
          rk.receiveShadow = true;
          this.root.add(rk);
        }
      }
    }

    // Build visual Airfield Runway, Hangars & Control Tower for all airfields on island
    const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
    for (const af of allAfs) {
      this.buildAirfieldVisual(af);
    }
  }

  private buildAirfieldVisual(af: NonNullable<IslandSpec['airfield']>): void {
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

    this.root.add(g);
  }
}
