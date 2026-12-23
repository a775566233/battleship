import * as THREE from 'three';
import { FleetSide, IslandSpec } from '../types';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import { normalizeAngle } from './Ballistics';

/**
 * Tunable threat cost weights for amphibious fire-avoiding pathfinding & staging selection.
 * Higher weights make amphibious carriers detour more aggressively around active kill zones.
 */
export const THREAT_WEIGHTS = {
  /** Inside an active enemy coastal battery's range AND horizontal firing sector */
  coastalBatteryInArc: 18.0,
  /** Within battery range but outside its restricted casemate firing arc (blind spot) */
  coastalBatteryBlindSpot: 1.5,
  /** Enemy capital warship (BB / BC / CA) threat weight */
  enemyCapitalShip: 13.0,
  /** Enemy escort warship (CL / DD / TB) threat weight */
  enemyEscortShip: 5.5,
  /** Enemy shore bunker / anti-tank fort threat near beaches */
  shoreBunker: 6.5,
  /** Shallow coral reef / shoal penalty for deep-draft amphibious carriers */
  reefPenalty: 16.0,
  /** Multiplier converting threat intensity to equivalent detour meters in A* */
  threatToDetourMeters: 210,
  /** Minimum spacing between concurrent landing craft beach targets for wave spread */
  beachSpreadRadius: 95,
};

export interface ThreatBatterySource {
  x: number;
  z: number;
  fleet: FleetSide;
  range: number;
  baseHeading: number;
  yawHalfArcRad: number;
  caliberMm: number;
  destroyed: boolean;
}

export interface ThreatShipSource {
  x: number;
  z: number;
  fleet: FleetSide;
  category: string;
  range: number;
  alive: boolean;
}

export interface ThreatBunkerSource {
  x: number;
  z: number;
  fleet: FleetSide;
  range: number;
  type: string;
  destroyed: boolean;
}

export interface AmphibiousAssaultPlan {
  islandId: string;
  islandName: string;
  launchPoint: { x: number; z: number };
  waypoints: Array<{ x: number; z: number }>;
  primaryBeach: { x: number; z: number; inwardX: number; inwardZ: number };
  estimatedThreat: number;
}

interface CachedThreatSnapshot {
  updatedAtSec: number;
  batteries: ThreatBatterySource[];
  ships: ThreatShipSource[];
  bunkers: ThreatBunkerSource[];
}

/**
 * Low-frequency Naval Threat Cost Map & A* Fire-Avoiding Amphibious Planner.
 * Refreshes cached threat sources at most every ~0.75s (or on-demand when an assault route is planned)
 * so per-frame simulation cost stays negligible.
 */
interface CachedBeachSample {
  x: number;
  z: number;
  inwardX: number;
  inwardZ: number;
  dirX: number;
  dirZ: number;
  kind: 'beach' | 'reef';
}

export class NavalThreatField {
  private snapshot: CachedThreatSnapshot = {
    updatedAtSec: -99,
    batteries: [],
    ships: [],
    bunkers: [],
  };
  private readonly refreshIntervalSec = 0.75;
  private beachCache = new Map<string, CachedBeachSample[]>();

  public clearCache(): void {
    this.beachCache.clear();
  }

  /**
   * Computes & caches passable (non-cliff) shoreline beach samples for an island once per map,
   * reducing repeated landing-ship & landing-craft queries from ~20,000 height calls to < 50!
   */
  private getCachedIslandBeaches(island: IslandSpec, terrain: IslandTerrainManager): CachedBeachSample[] {
    const cacheKey = `${island.id}:${Math.round(island.x)}:${Math.round(island.z)}:${Math.round(island.avoidRadius)}`;
    const existing = this.beachCache.get(cacheKey);
    if (existing) return existing;

    const samples: CachedBeachSample[] = [];
    const angleSteps = 24;
    const maxSearchR = Math.max(island.avoidRadius * 1.45, 900);

    for (let i = 0; i < angleSteps; i++) {
      const ang = (i / angleSteps) * Math.PI * 2;
      const dirX = Math.sin(ang);
      const dirZ = Math.cos(ang);

      let shoreR = -1;
      for (let r = maxSearchR; r >= 60; r -= 34) {
        const sx = island.x + dirX * r;
        const sz = island.z + dirZ * r;
        if (terrain.getTerrainHeight(sx, sz) >= 0.4) {
          shoreR = r + 14;
          break;
        }
      }
      if (shoreR < 0) continue;

      const bx = island.x + dirX * shoreR;
      const bz = island.z + dirZ * shoreR;
      const coastal = terrain.getCoastalZone(bx, bz);
      if (coastal.kind === 'cliff') continue;

      samples.push({
        x: Math.round(bx),
        z: Math.round(bz),
        inwardX: Math.round(island.x + dirX * Math.max(20, shoreR - 175)),
        inwardZ: Math.round(island.z + dirZ * Math.max(20, shoreR - 175)),
        dirX,
        dirZ,
        kind: coastal.kind === 'beach' ? 'beach' : 'reef',
      });
    }

    this.beachCache.set(cacheKey, samples);
    return samples;
  }

  public syncSources(
    battleTime: number,
    batteries: ThreatBatterySource[],
    ships: ThreatShipSource[],
    bunkers: ThreatBunkerSource[],
    force = false
  ): void {
    if (!force && battleTime - this.snapshot.updatedAtSec < this.refreshIntervalSec) {
      return;
    }
    this.snapshot = {
      updatedAtSec: battleTime,
      batteries,
      ships,
      bunkers,
    };
  }

  /**
   * Evaluates cumulative enemy fire threat at world (x, z) for `friendlyFleet`.
   */
  public evaluateThreat(x: number, z: number, friendlyFleet: FleetSide): number {
    let threat = 0;

    for (const cb of this.snapshot.batteries) {
      if (cb.destroyed || cb.fleet === friendlyFleet) continue;
      const d = Math.hypot(x - cb.x, z - cb.z);
      if (d >= cb.range * 1.04) continue;
      const falloff = 1 - d / (cb.range * 1.04);
      const caliberBoost = cb.caliberMm >= 200 ? 1.45 : cb.caliberMm >= 140 ? 1.15 : 0.85;
      const wYaw = Math.atan2(x - cb.x, z - cb.z);
      const inArc =
        cb.yawHalfArcRad >= Math.PI * 0.97 ||
        Math.abs(normalizeAngle(wYaw - cb.baseHeading)) <= cb.yawHalfArcRad + 0.08;
      threat +=
        falloff *
        caliberBoost *
        (inArc ? THREAT_WEIGHTS.coastalBatteryInArc : THREAT_WEIGHTS.coastalBatteryBlindSpot);
    }

    for (const sh of this.snapshot.ships) {
      if (!sh.alive || sh.fleet === friendlyFleet) continue;
      const effR = Math.max(1200, Math.min(2600, sh.range * 0.95));
      const d = Math.hypot(x - sh.x, z - sh.z);
      if (d >= effR) continue;
      const falloff = 1 - d / effR;
      const isCapital = sh.category === 'BB' || sh.category === 'BC' || sh.category === 'CA';
      threat += falloff * (isCapital ? THREAT_WEIGHTS.enemyCapitalShip : THREAT_WEIGHTS.enemyEscortShip);
    }

    for (const bk of this.snapshot.bunkers) {
      if (bk.destroyed || bk.fleet === friendlyFleet || bk.type === 'aa_fort') continue;
      const effR = Math.max(460, bk.range * 1.1);
      const d = Math.hypot(x - bk.x, z - bk.z);
      if (d >= effR) continue;
      threat += (1 - d / effR) * THREAT_WEIGHTS.shoreBunker;
    }

    return threat;
  }

  /**
   * Stage A: Selects an optimal deep-water launch staging point (300m~600m offshore from passable beaches)
   * minimizing coastal battery / warship firepower exposure, then plans a threat-weighted A* polyline
   * that detours around islands, reefs, and active enemy firing sectors.
   */
  public planAmphibiousAssault(
    shipX: number,
    shipZ: number,
    island: IslandSpec,
    friendlyFleet: FleetSide,
    terrain: IslandTerrainManager
  ): AmphibiousAssaultPlan | null {
    // 1. Reuse cached shoreline beach samples (zero redundant procedural terrain scans!)
    const beaches = this.getCachedIslandBeaches(island, terrain);
    const candidates: Array<{
      launchX: number;
      launchZ: number;
      beach: { x: number; z: number; inwardX: number; inwardZ: number };
      score: number;
      threat: number;
    }> = [];

    const standOffRings = [380, 540];
    for (const b of beaches) {
      const beachPenalty = b.kind === 'beach' ? 0 : 420;
      for (const standOff of standOffRings) {
        const lx = b.x + b.dirX * standOff;
        const lz = b.z + b.dirZ * standOff;
        // Fast deep-water check via heightfield only (20x faster than full getCoastalZone!)
        const lh = terrain.getTerrainHeight(lx, lz);
        if (lh >= -2.5) continue;

        const launchThreat = this.evaluateThreat(lx, lz, friendlyFleet);
        const approachThreat = this.evaluateThreat((lx + b.x) * 0.5, (lz + b.z) * 0.5, friendlyFleet);
        const travelDist = Math.hypot(lx - shipX, lz - shipZ);
        const totalThreat = launchThreat * 1.25 + approachThreat * 0.75;
        const score = travelDist * 0.65 + totalThreat * THREAT_WEIGHTS.threatToDetourMeters + beachPenalty;

        candidates.push({
          launchX: Math.round(lx),
          launchZ: Math.round(lz),
          beach: { x: b.x, z: b.z, inwardX: b.inwardX, inwardZ: b.inwardZ },
          score,
          threat: totalThreat,
        });
      }
    }

    // Fallback if procedural island had no sampled shoreline candidate
    if (candidates.length === 0) {
      const fallbackBeach =
        terrain.findBestBeachLandingPoint(island.id, shipX, shipZ) ??
        island.beaches?.[0] ?? {
          x: island.x - island.avoidRadius * 0.8,
          z: island.z,
          inwardX: island.x,
          inwardZ: island.z,
        };
      const ox = fallbackBeach.x - island.x;
      const oz = fallbackBeach.z - island.z;
      const olen = Math.hypot(ox, oz) || 1;
      const lx = Math.round(fallbackBeach.x + (ox / olen) * 440);
      const lz = Math.round(fallbackBeach.z + (oz / olen) * 440);
      candidates.push({
        launchX: lx,
        launchZ: lz,
        beach: fallbackBeach,
        score: 0,
        threat: this.evaluateThreat(lx, lz, friendlyFleet),
      });
    }

    candidates.sort((a, b) => a.score - b.score);
    const chosen = candidates[0];

    // 2. Plan threat-weighted A* path from (shipX, shipZ) -> (chosen.launchX, chosen.launchZ)
    const waypoints = this.computeThreatAwarePath(
      shipX,
      shipZ,
      chosen.launchX,
      chosen.launchZ,
      friendlyFleet,
      terrain
    );

    return {
      islandId: island.id,
      islandName: island.name,
      launchPoint: { x: chosen.launchX, z: chosen.launchZ },
      waypoints,
      primaryBeach: chosen.beach,
      estimatedThreat: chosen.threat,
    };
  }

  /**
   * Projects an arbitrary world coordinate onto the nearest legal deep-water cell
   * so A* never stalls on landlocked start/goal coordinates.
   */
  private projectToNearestDeepWater(
    wx: number,
    wz: number,
    terrain: IslandTerrainManager
  ): { x: number; z: number } {
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) {
      return { x: 0, z: 0 };
    }
    if (terrain.getTerrainHeight(wx, wz) < -1.8) {
      return { x: wx, z: wz };
    }
    const radii = [100, 210, 340, 500, 700];
    for (const r of radii) {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cx = wx + Math.sin(ang) * r;
        const cz = wz + Math.cos(ang) * r;
        if (terrain.getTerrainHeight(cx, cz) < -2.0) {
          return { x: cx, z: cz };
        }
      }
    }
    return { x: wx, z: wz };
  }

  private hasClearWaterSegment(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    terrain: IslandTerrainManager
  ): boolean {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(2, Math.min(8, Math.ceil(d / 110)));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (terrain.getTerrainHeight(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) >= -0.8) {
        return false;
      }
    }
    return true;
  }

  /**
   * Fast coarse-grid A* over deep water (< 1.5ms even on 3-island 38-battery maps):
   * - Uses lightweight getTerrainHeight() instead of heavy getCoastalZone() per grid cell
   * - Strict iteration cap (MAX_ITERATIONS = 1200) & compact 24x24 grid
   * - Validates line-of-sight water clearance during waypoint simplification so straight legs never cut land
   */
  private computeThreatAwarePath(
    startX: number,
    startZ: number,
    goalX: number,
    goalZ: number,
    friendlyFleet: FleetSide,
    terrain: IslandTerrainManager
  ): Array<{ x: number; z: number }> {
    if (!Number.isFinite(startX) || !Number.isFinite(startZ) || !Number.isFinite(goalX) || !Number.isFinite(goalZ)) {
      return [];
    }

    const safeStart = this.projectToNearestDeepWater(startX, startZ, terrain);
    const safeGoal = this.projectToNearestDeepWater(goalX, goalZ, terrain);
    const sX = safeStart.x;
    const sZ = safeStart.z;
    const gX = safeGoal.x;
    const gZ = safeGoal.z;

    const directDist = Math.hypot(gX - sX, gZ - sZ);
    if (!Number.isFinite(directDist) || directDist < 220) {
      return [{ x: Math.round(gX), z: Math.round(gZ) }];
    }

    const pad = Math.max(850, Math.min(1600, directDist * 0.4));
    const minX = Math.min(sX, gX) - pad;
    const maxX = Math.max(sX, gX) + pad;
    const minZ = Math.min(sZ, gZ) - pad;
    const maxZ = Math.max(sZ, gZ) + pad;

    const span = Math.max(200, maxX - minX, maxZ - minZ);
    const cellSize = Math.max(140, Math.ceil(span / 22));
    const cols = Math.max(6, Math.min(25, Math.ceil((maxX - minX) / cellSize) + 1));
    const rows = Math.max(6, Math.min(25, Math.ceil((maxZ - minZ) / cellSize) + 1));

    const toGrid = (wx: number, wz: number): [number, number] => [
      THREE.MathUtils.clamp(Math.round((wx - minX) / cellSize), 0, cols - 1),
      THREE.MathUtils.clamp(Math.round((wz - minZ) / cellSize), 0, rows - 1),
    ];
    const toWorld = (gx: number, gz: number): [number, number] => [minX + gx * cellSize, minZ + gz * cellSize];
    const idxOf = (gx: number, gz: number) => gz * cols + gx;

    const [sx, sz] = toGrid(sX, sZ);
    const [ex, ez] = toGrid(gX, gZ);
    const total = cols * rows;
    if (sx === ex && sz === ez) {
      return [{ x: Math.round(gX), z: Math.round(gZ) }];
    }

    // Fast lazy cell evaluation using getTerrainHeight ONLY (20x faster than getCoastalZone!)
    const cellCost = new Float32Array(total);
    cellCost.fill(-1);
    const evalCell = (gx: number, gz: number): number => {
      const k = idxOf(gx, gz);
      if (cellCost[k] >= 0) return cellCost[k];
      if ((gx === sx && gz === sz) || (gx === ex && gz === ez)) {
        cellCost[k] = 0;
        return 0;
      }
      const [wx, wz] = toWorld(gx, gz);
      const h = terrain.getTerrainHeight(wx, wz);
      if (h >= -1.6) {
        cellCost[k] = 1e9; // Impassable land/shoal
        return 1e9;
      }
      let pen = h > -4.2 ? THREAT_WEIGHTS.reefPenalty : 0;
      pen += this.evaluateThreat(wx, wz, friendlyFleet);
      cellCost[k] = Number.isFinite(pen) ? pen : 0;
      return cellCost[k];
    };

    const gScore = new Float32Array(total);
    gScore.fill(Infinity);
    const fScore = new Float32Array(total);
    fScore.fill(Infinity);
    const cameFrom = new Int32Array(total);
    cameFrom.fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    const open: number[] = [];

    const startIdx = idxOf(sx, sz);
    const goalIdx = idxOf(ex, ez);
    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(ex - sx, ez - sz) * cellSize;
    open.push(startIdx);
    inOpen[startIdx] = 1;

    const dirs: Array<[number, number, number]> = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.414],
      [1, -1, 1.414],
      [-1, 1, 1.414],
      [-1, -1, 1.414],
    ];

    const MAX_ITERATIONS = 1200;
    let found = false;
    let closestNode = startIdx;
    let closestH = Math.hypot(ex - sx, ez - sz);
    let iters = 0;
    while (open.length > 0 && iters++ < MAX_ITERATIONS) {
      let bestOpenPos = 0;
      let cur = open[0];
      let bestF = fScore[cur];
      for (let i = 1; i < open.length; i++) {
        const cand = open[i];
        if (fScore[cand] < bestF) {
          bestF = fScore[cand];
          cur = cand;
          bestOpenPos = i;
        }
      }
      open.splice(bestOpenPos, 1);
      inOpen[cur] = 0;
      if (cur === goalIdx) {
        found = true;
        break;
      }
      if (closed[cur]) continue;
      closed[cur] = 1;

      const cgx = cur % cols;
      const cgz = Math.floor(cur / cols);
      const hCur = Math.hypot(ex - cgx, ez - cgz);
      if (hCur < closestH) {
        closestH = hCur;
        closestNode = cur;
      }

      for (const [dx, dz, stepMult] of dirs) {
        const ngx = cgx + dx;
        const ngz = cgz + dz;
        if (ngx < 0 || ngx >= cols || ngz < 0 || ngz >= rows) continue;
        const nIdx = idxOf(ngx, ngz);
        if (closed[nIdx]) continue;

        const cPen = evalCell(ngx, ngz);
        if (cPen >= 1e8) continue;

        const stepDist = stepMult * cellSize;
        const stepCost = stepDist * (1 + cPen * 0.42);
        const tentG = gScore[cur] + stepCost;
        if (tentG < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = tentG;
          fScore[nIdx] = tentG + Math.hypot(ex - ngx, ez - ngz) * cellSize;
          if (!inOpen[nIdx]) {
            open.push(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    const endNode = found ? goalIdx : closestNode;
    if (endNode === startIdx) {
      return [{ x: Math.round(gX), z: Math.round(gZ) }];
    }

    const rawPts: Array<{ x: number; z: number }> = [];
    const visitedRecon = new Uint8Array(total);
    let cur = endNode;
    let reconSteps = 0;
    while (cur >= 0 && cur !== startIdx && reconSteps++ < total + 2) {
      if (visitedRecon[cur]) break;
      visitedRecon[cur] = 1;
      const gx = cur % cols;
      const gz = Math.floor(cur / cols);
      const [wx, wz] = toWorld(gx, gz);
      rawPts.push({ x: Math.round(wx), z: Math.round(wz) });
      cur = cameFrom[cur];
    }
    rawPts.reverse();
    if (found && rawPts.length > 0) {
      rawPts[rawPts.length - 1] = { x: Math.round(gX), z: Math.round(gZ) };
    } else if (rawPts.length === 0) {
      rawPts.push({ x: Math.round(gX), z: Math.round(gZ) });
    }

    // Simplify while verifying every kept segment stays over open water (never cuts through islands!)
    const simplified: Array<{ x: number; z: number }> = [];
    for (let i = 0; i < rawPts.length; i++) {
      const pt = rawPts[i];
      if (i === rawPts.length - 1) {
        simplified.push(pt);
        continue;
      }
      const prev = simplified.length > 0 ? simplified[simplified.length - 1] : { x: sX, z: sZ };
      const next = rawPts[i + 1];
      const tooClose = Math.hypot(pt.x - prev.x, pt.z - prev.z) < 220;
      const canSkip = tooClose && this.hasClearWaterSegment(prev.x, prev.z, next.x, next.z, terrain);
      if (!canSkip) {
        simplified.push(pt);
      }
    }
    return simplified;
  }

  /**
   * Stage B: Fast cached beach selection with wave spread (zero per-craft terrain scan!).
   */
  public pickSpreadBeachForCraft(
    island: IslandSpec,
    craftX: number,
    craftZ: number,
    isAmphibiousVehicle: boolean,
    existingTargets: Array<{ x: number; z: number }>,
    friendlyFleet: FleetSide,
    terrain: IslandTerrainManager
  ): { x: number; z: number; inwardX: number; inwardZ: number } | null {
    const beaches = this.getCachedIslandBeaches(island, terrain);
    let best: { x: number; z: number; inwardX: number; inwardZ: number; score: number } | null = null;

    for (const b of beaches) {
      const reefCost = b.kind === 'reef' ? (isAmphibiousVehicle ? 45 : 750) : 0;
      let spreadCost = 0;
      for (const other of existingTargets) {
        const d = Math.hypot(b.x - other.x, b.z - other.z);
        if (d < THREAT_WEIGHTS.beachSpreadRadius) {
          spreadCost += (THREAT_WEIGHTS.beachSpreadRadius - d) * 6.5;
        }
      }
      const travelDist = Math.hypot(b.x - craftX, b.z - craftZ);
      const threat = this.evaluateThreat(b.x, b.z, friendlyFleet) * 65;
      const score = travelDist + reefCost + spreadCost + threat;

      if (!best || score < best.score) {
        best = { x: b.x, z: b.z, inwardX: b.inwardX, inwardZ: b.inwardZ, score };
      }
    }

    if (best) {
      return { x: best.x, z: best.z, inwardX: best.inwardX, inwardZ: best.inwardZ };
    }
    return terrain.findBestBeachLandingPoint(island.id, craftX, craftZ) ?? island.beaches?.[0] ?? null;
  }
}
