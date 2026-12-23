import * as THREE from 'three';
import {
  AAEmplacement,
  AATierSummary,
  AircraftLoadoutEntry,
  AircraftModelId,
  AircraftRoleType,
  BattleLogEntry,
  FleetSide,
  HitOutcome,
  HitZone,
  ShipAABatteryState,
  ShipConfig,
  ShipStats,
  ShipStatusState,
  SinkMode,
  TurretRuntime,
  WeaponCategory,
} from '../types';
import { getAircraftModel } from '../config/aircraft';
import { buildHistoricalShipModel, BuiltShipModel } from '../models/ShipModelBuilder';
import { normalizeAngle, Projectile, solveBallisticSolution } from './Ballistics';
import { NeighborShipObstacle, ShipNavigationAI } from './ShipAI';
import { FleetFormationOrder } from './FleetCommander';
import { IslandObstacle } from '../scene/IslandTerrain';
import { CoastalThreatInfo, GroundTargetInfo } from './AmphibiousSystem';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import { ShipDamageModel } from './DamageModel';
import { UnitControlState } from './UnitControlState';

export interface HitResult {
  hit: boolean;
  worldPoint: THREE.Vector3;
  zone: HitZone;
  outcome: HitOutcome;
  compartmentLabel: string;
  startedFire: boolean;
  causedBreach: boolean;
  moduleDamaged?: string;
}

export interface FiredShellEvent {
  muzzlePos: THREE.Vector3;
  velocity: THREE.Vector3;
  turret: TurretRuntime;
}

export interface ShipUpdateEvents {
  firedShells: FiredShellEvent[];
  boilerExplosionPos?: THREE.Vector3;
  detonationPos?: THREE.Vector3;
  emitSinkingFx: boolean;
}

interface XRayVisuals {
  compartmentMeshes: Map<string, THREE.Mesh>;
  subsystemMeshes: Map<string, THREE.Mesh>;
  turretMeshes: Map<string, THREE.Mesh>;
}

export class Battleship {
  public readonly config: ShipConfig;
  public readonly battleConfig: BattleConfig;
  public readonly model: BuiltShipModel;
  public readonly ai: ShipNavigationAI;
  public readonly damage: ShipDamageModel;

  // Kinematics
  public position = new THREE.Vector3();
  public velocity = new THREE.Vector3();
  public heading = 0; // radians, 0 = +Z
  public speed = 0;
  public rudder = 0;  // -1..1
  public targetRudder = 0;
  public targetThrottle = 0.85;
  public tacticalState = '接敌机动';

  // Physical combat / sinking state (ZERO global HP!)
  public statusState: ShipStatusState = 'combat';
  public sinkMode: SinkMode = 'founder';
  public endReason = '';
  public sinkProgress = 0; // 0..1 when sinking
  public sinkRollDir = 1;
  public sinkPitchDir = 1;
  private sinkFxAccum = 0;

  // Carrier Air Wing runtime state (only used by CV; separate reserves per concrete aircraft role/model!)
  public aircraftReserve = 0;
  public diveBomberReserve = 0;
  public torpBomberReserve = 0;
  public fighterReserve = 0;
  public carrierStock: AircraftLoadoutEntry[] = [];
  private initialCarrierStock: AircraftLoadoutEntry[] = [];
  public hasCustomCarrierStock = false;
  private stockDrawCursor: Record<AircraftRoleType, number> = {
    fighter: 0,
    dive_bomber: 0,
    torp_bomber: 0,
  };
  public launchTimer = 0;
  public fighterLaunchTimer = 0;
  public nextWaveRole: 'dive_bomber' | 'torp_bomber' = 'dive_bomber';
  public flightDeckBlocked = false;

  // Anti-Aircraft Fire Suppression & Distributed 3-Tier AA Array (Heavy AA / Medium Autocannons / Close AA MGs)
  public aaSuppression = 0;
  private aaSuppressedLogCooldown = 0;
  public aaBattery: ShipAABatteryState;

  // Per-turret longitudinal aim offset along enemy hull axis so salvos naturally disperse bow-to-stern!
  private turretAimOffsetZ = new Map<string, number>();

  // Unified 3-state AI / Manual control state machine (AI_AUTO / MANUAL_TEMP / MANUAL_LOCKED)
  public readonly controlState = new UnitControlState('AI_AUTO');
  /** Pending player-issued carrier air strike target (via G hotkey or RTS bar) */
  public pendingAirStrikeOrder: {
    shipId?: string;
    groundPos?: THREE.Vector3;
    label?: string;
  } | null = null;

  public get rtsMoveTarget(): THREE.Vector3 | null {
    const wp = this.controlState.getCurrentWaypoint();
    return wp ? new THREE.Vector3(wp.x, 0, wp.z) : null;
  }

  public set rtsMoveTarget(val: THREE.Vector3 | null) {
    if (!val) {
      this.controlState.waypoints = [];
      this.controlState.desiredFinalHeading = null;
      if (!this.controlState.attackTargetId && this.controlState.mode === 'MANUAL_TEMP') {
        this.controlState.mode = 'AI_AUTO';
      }
    } else {
      this.controlState.issueMoveOrder({ x: val.x, z: val.z }, false);
    }
  }

  public get rtsAttackTargetId(): string | null {
    return this.controlState.attackTargetId;
  }

  public set rtsAttackTargetId(val: string | null) {
    if (!val) {
      this.controlState.onAttackTargetLost();
    } else {
      this.controlState.issueAttackOrder(val, false);
    }
  }

  // Gunnery ranging bonus (0..0.30)
  private rangingBonus = 0;

  // Stats
  public stats: ShipStats;

  // 3D X-Ray overlay visuals
  private xrayVisuals: XRayVisuals;
  private xrayEnabled = false;

  // Visual emission accumulators
  private wakeEmitAccum = 0;
  private smokeEmitAccum = 0;

  constructor(config: ShipConfig, battleConfig: BattleConfig = DEFAULT_BATTLE_CONFIG) {
    this.config = config;
    this.battleConfig = battleConfig;
    this.model = buildHistoricalShipModel(config);
    this.ai = new ShipNavigationAI(battleConfig.ai, config.category);
    this.damage = new ShipDamageModel(config, battleConfig, this.model.turrets);

    this.sinkRollDir = Math.random() < 0.5 ? 1 : -1;
    this.sinkPitchDir = Math.random() < 0.5 ? 1 : -1;
    this.aaBattery = this.buildDistributedAABattery();

    if (config.airWing) {
      this.diveBomberReserve =
        config.airWing.diveBomberReserve ?? Math.ceil(config.airWing.totalAircraft * 0.55);
      this.torpBomberReserve =
        config.airWing.torpBomberReserve ?? Math.max(0, config.airWing.totalAircraft - this.diveBomberReserve);
      this.aircraftReserve = this.diveBomberReserve + this.torpBomberReserve;
      this.fighterReserve = config.airWing.fighterReserve;
      this.launchTimer = 2.5 + Math.random() * 2.5;
      this.fighterLaunchTimer = 1.0 + Math.random() * 1.5; // CAP fighters scramble immediately!
      this.nextWaveRole = Math.random() < 0.5 ? 'dive_bomber' : 'torp_bomber';
    }

    this.stats = {
      shotsFired: 0,
      mainShots: 0,
      secondaryShots: 0,
      lightShots: 0,
      torpedoesFired: 0,
      hits: 0,
      citadels: 0,
      penetrations: 0,
      overpens: 0,
      ricochets: 0,
      torpedoHits: 0,
      firesStarted: 0,
      breachesCaused: 0,
      turretsDestroyed: 0,
      subsystemsDestroyed: 0,
      magazinesFloodedByDC: 0,
      counterFloodActions: 0,
      boilerExplosions: 0,
      planesLaunched: 0,
      planesShotDown: 0,
      airToAirKills: 0,
    };

    this.xrayVisuals = this.buildXRayMeshes();
  }

  private buildXRayMeshes(): XRayVisuals {
    const compartmentMeshes = new Map<string, THREE.Mesh>();
    const subsystemMeshes = new Map<string, THREE.Mesh>();
    const turretMeshes = new Map<string, THREE.Mesh>();

    // Build translucent 3D compartment boxes inside hull (War Thunder zone armor/flood/fire coloring)
    for (const c of this.damage.compartments) {
      const b = c.localBox;
      const sx = Math.max(1, (b.maxX - b.minX) * 0.92);
      const sy = Math.max(1, (b.maxY - b.minY) * 0.86);
      const sz = Math.max(1, (b.maxZ - b.minZ) * 0.92);

      const geo = new THREE.BoxGeometry(sx, sy, sz);
      const mat = new THREE.MeshBasicMaterial({
        color: c.zone === 'citadel' ? 0x3b82f6 : 0x64748b,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(c.center);
      this.model.xrayGroup.add(mesh);
      compartmentMeshes.set(c.id, mesh);
    }

    // Build solid glowing 3D subsystem blocks (War Thunder internal modules!)
    for (const sub of this.damage.subsystems) {
      const scale = THREE.MathUtils.clamp(this.config.beam / 34, 0.28, 1.15);
      let geo: THREE.BufferGeometry;
      if (sub.type === 'boiler' || sub.type === 'turbine') {
        geo = new THREE.BoxGeometry(8.5 * scale, 6.2 * scale, 13.0 * scale);
      } else if (sub.type === 'magazine') {
        geo = new THREE.BoxGeometry(9.0 * scale, 5.5 * scale, 9.5 * scale);
      } else if (sub.type === 'generator' || sub.type === 'pump') {
        geo = new THREE.BoxGeometry(6.0 * scale, 4.8 * scale, 7.5 * scale);
      } else if (sub.type === 'steering') {
        geo = new THREE.BoxGeometry(7.2 * scale, 5.0 * scale, 9.0 * scale);
      } else {
        geo = new THREE.BoxGeometry(8.2 * scale, 7.5 * scale, 9.5 * scale);
      }

      const mat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(sub.localPos);
      this.model.xrayGroup.add(mesh);
      subsystemMeshes.set(sub.id, mesh);
    }

    // Build 3D X-Ray Turret & Barbette highlights so damaged/destroyed turrets glow Yellow/Red/Black in 3D!
    for (const tur of this.model.turrets) {
      const s = tur.spec.turretScale;
      const r = tur.spec.category === 'main' ? 6.2 * s : tur.spec.category === 'secondary' ? 4.0 * s : 2.6 * s;
      const h = tur.spec.category === 'main' ? 5.2 * s : 3.2 * s;
      const geo = new THREE.CylinderGeometry(r, r * 1.05, h, 10);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(tur.spec.position[0], tur.spec.position[1] + h * 0.4, tur.spec.position[2]);
      this.model.xrayGroup.add(mesh);
      turretMeshes.set(tur.spec.id, mesh);
    }

    return { compartmentMeshes, subsystemMeshes, turretMeshes };
  }

  public setXRayMode(enabled: boolean): void {
    this.xrayEnabled = enabled;
    this.model.xrayGroup.visible = enabled;
    for (const mat of this.model.exteriorMaterials) {
      mat.transparent = enabled;
      mat.opacity = enabled ? 0.22 : 1.0;
      mat.depthWrite = !enabled;
      mat.needsUpdate = true;
    }
    if (enabled) {
      this.updateXRayVisuals();
    }
  }

  private updateXRayVisuals(): void {
    for (const c of this.damage.compartments) {
      const mesh = this.xrayVisuals.compartmentMeshes.get(c.id);
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const floodRatio = c.side === 'super' ? 0 : c.waterM3 / c.volumeM3;

      if (c.fireIntensity > 0.05) {
        mat.color.setHex(c.temperatureC > 220 ? 0xff2200 : 0xff7b00);
        mat.opacity = 0.36 + c.fireIntensity * 0.44;
      } else if (floodRatio > 0.05) {
        mat.color.setHex(c.counterFlooded ? 0x06b6d4 : 0x0ea5e9);
        mat.opacity = 0.28 + floodRatio * 0.52;
      } else if (c.armorIntegrity < 0.40) {
        mat.color.setHex(0xef4444); // Red: heavily breached/damaged section
        mat.opacity = 0.40;
      } else if (c.armorIntegrity < 0.78) {
        mat.color.setHex(0xfacc15); // Yellow: damaged section
        mat.opacity = 0.30;
      } else {
        mat.color.setHex(c.zone === 'citadel' ? 0x475569 : 0x334155);
        mat.opacity = 0.11;
      }
    }

    for (const sub of this.damage.subsystems) {
      const mesh = this.xrayVisuals.subsystemMeshes.get(sub.id);
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (sub.boilerExploded) {
        mat.color.setHex(0xff4500); // Scorched orange-red: exploded boiler
        mat.opacity = 0.95;
      } else if (sub.floodedOut) {
        mat.color.setHex(0x06b6d4); // Cyan: flooded by DC
        mat.opacity = 0.88;
      } else if (sub.destroyed || sub.integrity <= 0.05) {
        mat.color.setHex(0x18181f); // Black: permanently destroyed
        mat.opacity = 0.94;
      } else if (sub.integrity < 0.45) {
        mat.color.setHex(0xef4444); // Red: critical
        mat.opacity = 0.92;
      } else if (sub.integrity < 0.85) {
        mat.color.setHex(0xfacc15); // Yellow: damaged
        mat.opacity = 0.88;
      } else {
        mat.color.setHex(0x22c55e); // Green: intact
        mat.opacity = 0.78;
      }
    }

    for (const tur of this.model.turrets) {
      const mesh = this.xrayVisuals.turretMeshes.get(tur.spec.id);
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (tur.destroyed) {
        mat.color.setHex(0x18181f); // Black: destroyed turret
        mat.opacity = 0.94;
      } else if (tur.ammoLost) {
        mat.color.setHex(0x06b6d4); // Cyan: magazine flooded
        mat.opacity = 0.88;
      } else if (tur.jammedTimer > 0) {
        mat.color.setHex(0xf97316); // Orange: jammed
        mat.opacity = 0.90;
      } else if (tur.integrity < 0.5) {
        mat.color.setHex(0xef4444); // Red: critical
        mat.opacity = 0.90;
      } else if (tur.integrity < 0.85) {
        mat.color.setHex(0xfacc15); // Yellow: damaged
        mat.opacity = 0.85;
      } else {
        mat.color.setHex(0x22c55e); // Green: intact
        mat.opacity = 0.68;
      }
    }
  }

  public isOutOfAction(): boolean {
    return this.statusState !== 'combat';
  }

  public isSinking(): boolean {
    return this.statusState === 'sinking' || this.statusState === 'sunk';
  }

  public setInitialTransform(x: number, z: number, heading: number, initialSpeedRatio = 0.78): void {
    this.position.set(x, 0, z);
    this.heading = heading;
    this.speed = this.config.maxSpeedUnits * initialSpeedRatio;
    this.velocity.set(Math.sin(heading) * this.speed, 0, Math.cos(heading) * this.speed);
    this.model.root.position.copy(this.position);
    this.model.root.rotation.y = this.heading;
  }

  public setRangeRingsVisible(visible: boolean): void {
    this.model.rangeRingsGroup.visible = visible;
  }

  public getSpeedKnots(): number {
    return (this.speed / this.config.maxSpeedUnits) * this.config.maxSpeedKnots;
  }

  public getWeaponCategorySummary(cat: WeaponCategory): {
    total: number;
    operational: number;
    inRange: number;
    firingReady: number;
    maxRange: number;
    ammoLostCount: number;
  } {
    let total = 0;
    let operational = 0;
    let inRange = 0;
    let firingReady = 0;
    let maxRange = 0;
    let ammoLostCount = 0;

    for (const t of this.model.turrets) {
      if (t.spec.category !== cat) continue;
      total++;
      maxRange = Math.max(maxRange, t.spec.maxRange);
      if (t.ammoLost) ammoLostCount++;
      if (!t.destroyed && !t.ammoLost && t.jammedTimer <= 0) {
        operational++;
        if (t.inRange) {
          inRange++;
          if (t.inArc && t.aimed) firingReady++;
        }
      }
    }
    return { total, operational, inRange, firingReady, maxRange, ammoLostCount };
  }

  public getMainGunCapability(): { maxRange: number; maxCaliberMm: number } {
    let maxRange = 0;
    let maxCaliberMm = 0;
    for (const t of this.model.turrets) {
      if (t.destroyed || t.ammoLost || t.spec.shellType === 'TORP') continue;
      if (t.spec.maxRange > maxRange) maxRange = t.spec.maxRange;
      if (t.spec.caliberMm > maxCaliberMm) maxCaliberMm = t.spec.caliberMm;
    }
    if (maxRange === 0 && this.config.airWing) {
      maxRange = this.config.airWing.strikeRange;
    }
    return { maxRange, maxCaliberMm };
  }

  public setCustomAircraftLoadout(loadout: AircraftLoadoutEntry[]): void {
    const aw = this.config.airWing;
    if (!aw) return;
    const merged = new Map<AircraftModelId, number>();
    for (const item of loadout) {
      if (!item || item.count <= 0) continue;
      merged.set(item.modelId, (merged.get(item.modelId) ?? 0) + Math.floor(item.count));
    }
    this.carrierStock = Array.from(merged.entries()).map(([modelId, count]) => ({ modelId, count }));
    this.initialCarrierStock = this.carrierStock.map((e) => ({ ...e }));
    this.hasCustomCarrierStock = true;
    this.stockDrawCursor = { fighter: 0, dive_bomber: 0, torp_bomber: 0 };

    // Sync primary role display labels from stock models
    let firstF: AircraftModelId | undefined;
    let firstD: AircraftModelId | undefined;
    let firstT: AircraftModelId | undefined;
    for (const item of this.carrierStock) {
      const m = getAircraftModel(item.modelId);
      if (m.role === 'fighter' && !firstF) {
        firstF = m.id;
        aw.fighterModelId = m.id;
        aw.fighterName = m.nameCn;
      } else if (m.role === 'dive_bomber' && !firstD) {
        firstD = m.id;
        aw.diveBomberModelId = m.id;
        aw.diveBomberName = m.nameCn;
      } else if (m.role === 'torp_bomber' && !firstT) {
        firstT = m.id;
        aw.torpBomberModelId = m.id;
        aw.torpBomberName = m.nameCn;
      }
    }
    this.syncReservesFromCarrierStock();
    aw.fighterReserve = this.fighterReserve;
    aw.diveBomberReserve = this.diveBomberReserve;
    aw.torpBomberReserve = this.torpBomberReserve;
    aw.totalAircraft = this.aircraftReserve;
  }

  private syncReservesFromCarrierStock(): void {
    let f = 0;
    let d = 0;
    let t = 0;
    for (const item of this.carrierStock) {
      if (item.count <= 0) continue;
      const role = getAircraftModel(item.modelId).role;
      if (role === 'fighter') f += item.count;
      else if (role === 'dive_bomber') d += item.count;
      else t += item.count;
    }
    this.fighterReserve = f;
    this.diveBomberReserve = d;
    this.torpBomberReserve = t;
    this.aircraftReserve = d + t;
  }

  /**
   * Draws up to `count` concrete aircraft models of `role` from this carrier's configured hangar stock.
   * When custom stock is active, decrements exact per-model inventory and syncs role reserve counters.
   */
  public drawStockForRole(role: AircraftRoleType, count: number): AircraftModelId[] {
    if (!this.hasCustomCarrierStock || count <= 0) return [];
    const matching = this.carrierStock.filter(
      (e) => e.count > 0 && getAircraftModel(e.modelId).role === role
    );
    if (matching.length === 0) return [];
    const drawn: AircraftModelId[] = [];
    let cursor = this.stockDrawCursor[role] % matching.length;
    while (drawn.length < count) {
      let pickedAny = false;
      for (let step = 0; step < matching.length; step++) {
        const entry = matching[(cursor + step) % matching.length];
        if (entry.count > 0) {
          entry.count--;
          drawn.push(entry.modelId);
          cursor = (cursor + step + 1) % matching.length;
          pickedAny = true;
          break;
        }
      }
      if (!pickedAny) break;
    }
    this.stockDrawCursor[role] = cursor;
    this.syncReservesFromCarrierStock();
    return drawn;
  }

  public recoverAircraft(
    role: AircraftRoleType = 'dive_bomber',
    modelId?: AircraftModelId
  ): void {
    const aw = this.config.airWing;
    if (!aw || this.isSinking()) return;
    if (this.hasCustomCarrierStock) {
      const targetInit =
        (modelId ? this.initialCarrierStock.find((e) => e.modelId === modelId) : undefined) ??
        this.initialCarrierStock.find((e) => getAircraftModel(e.modelId).role === role);
      if (!targetInit) return;
      const cur = this.carrierStock.find((e) => e.modelId === targetInit.modelId);
      if (cur) {
        if (cur.count < targetInit.count) cur.count++;
      } else {
        this.carrierStock.push({ modelId: targetInit.modelId, count: 1 });
      }
      this.syncReservesFromCarrierStock();
      return;
    }
    if (role === 'fighter') {
      if (this.fighterReserve < aw.fighterReserve) {
        this.fighterReserve++;
      }
    } else if (role === 'dive_bomber') {
      const maxD = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
      if (this.diveBomberReserve < maxD) this.diveBomberReserve++;
      this.aircraftReserve = this.diveBomberReserve + this.torpBomberReserve;
    } else {
      const maxD = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
      const maxT = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - maxD);
      if (this.torpBomberReserve < maxT) this.torpBomberReserve++;
      this.aircraftReserve = this.diveBomberReserve + this.torpBomberReserve;
    }
  }

  public tryLaunchFighterCAP(
    dt: number,
    activeFighters: number
  ): { count: number; modelIds?: AircraftModelId[] } {
    const aw = this.config.airWing;
    if (!aw || this.statusState !== 'combat') return { count: 0 };
    if (this.flightDeckBlocked || this.fighterReserve <= 0) return { count: 0 };
    // Keep up to 6 CAP fighters aloft per carrier (Finger-Four + reinforcement pair)
    if (activeFighters >= 6) return { count: 0 };

    this.fighterLaunchTimer -= dt;
    if (this.fighterLaunchTimer > 0) return { count: 0 };

    const desired = Math.min(4, this.fighterReserve, 6 - activeFighters);
    if (desired <= 0) return { count: 0 };

    let count = desired;
    let modelIds: AircraftModelId[] | undefined;
    if (this.hasCustomCarrierStock) {
      modelIds = this.drawStockForRole('fighter', desired);
      count = modelIds.length;
      if (count <= 0) return { count: 0 };
    } else {
      this.fighterReserve -= count;
    }
    this.stats.planesLaunched += count;
    this.fighterLaunchTimer = 24.0;
    return { count, modelIds };
  }

  /**
   * Launches escort fighters directly alongside a carrier strike squadron.
   * Allows higher airborne fighter cap (up to 10) so fleet CAP + strike escort coexist!
   */
  public tryLaunchEscortFighters(
    activeFighters: number,
    desiredCount = 3
  ): { count: number; modelIds?: AircraftModelId[] } {
    const aw = this.config.airWing;
    if (!aw || this.statusState !== 'combat') return { count: 0 };
    if (this.flightDeckBlocked || this.fighterReserve <= 0) return { count: 0 };
    const maxTotalFighters = 10;
    if (activeFighters >= maxTotalFighters) return { count: 0 };

    const desired = Math.min(desiredCount, this.fighterReserve, maxTotalFighters - activeFighters);
    if (desired <= 0) return { count: 0 };

    let count = desired;
    let modelIds: AircraftModelId[] | undefined;
    if (this.hasCustomCarrierStock) {
      modelIds = this.drawStockForRole('fighter', desired);
      count = modelIds.length;
      if (count <= 0) return { count: 0 };
    } else {
      this.fighterReserve -= count;
    }
    this.stats.planesLaunched += count;
    return { count, modelIds };
  }

  private buildDistributedAABattery(): ShipAABatteryState {
    const isWWI = this.config.era === 'WWI';
    const cat = this.config.category;
    const tons = this.config.displacementTons;

    // Historically proportional distributed AA mounts by era, ship class & tonnage:
    // - WWII BBs/CVs carried dozens of dispersed 40mm/25mm/20mm/12.7mm positions from bow to stern
    // - DDs/TBs carried only a handful of exposed positions near thin hull plating
    let medCount = 2;
    let mgCount = 4;
    if (isWWI) {
      medCount = cat === 'BB' || cat === 'BC' ? 2 : 1;
      mgCount = cat === 'BB' || cat === 'BC' ? 4 : 2;
    } else if (cat === 'BB' || cat === 'BC') {
      medCount = tons >= 55000 ? 20 : tons >= 42000 ? 16 : 12;
      mgCount = tons >= 55000 ? 26 : tons >= 42000 ? 22 : 16;
    } else if (cat === 'CV') {
      medCount = tons >= 34000 ? 18 : 14;
      mgCount = tons >= 34000 ? 24 : 18;
    } else if (cat === 'CA' || cat === 'CL') {
      const isAACruiser = this.config.classId === 'atlanta';
      medCount = isAACruiser ? 14 : tons >= 13000 ? 11 : 8;
      mgCount = isAACruiser ? 18 : tons >= 13000 ? 14 : 10;
    } else if (cat === 'DD') {
      medCount = 4;
      mgCount = 6;
    } else {
      // TB (e.g. S-100)
      medCount = 2;
      mgCount = 3;
    }

    const scatterMounts = (tier: 'medium_aa' | 'close_mg', count: number): AAEmplacement[] => {
      const out: AAEmplacement[] = [];
      for (let i = 0; i < count; i++) {
        const frac = count <= 1 ? 0 : i / (count - 1);
        const zNorm = -0.82 + frac * 1.60; // spread evenly from stern (-0.82) through bridge (0) to bow (+0.78)
        const side: -1 | 0 | 1 = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
        out.push({ tier, zNorm, side, destroyed: false, disabledTimer: 0 });
      }
      return out;
    };

    return {
      mediumMounts: scatterMounts('medium_aa', medCount),
      closeMGMounts: scatterMounts('close_mg', mgCount),
      closeMGReloadTimer: 0.4 + Math.random() * 0.4,
    };
  }

  public getAABatterySummary(): {
    heavyAA: AATierSummary;
    mediumAA: AATierSummary;
    closeMG: AATierSummary;
    overallLightEfficiency: number;
  } {
    const sup = this.aaSuppression;
    const crewFactor = 0.45 + 0.55 * this.damage.getCrewRatio();
    const powerFactor = 0.65 + 0.35 * this.damage.metrics.electricalPower;

    // 1. Heavy AA (all dual-purpose / high-angle turrets with timed or VT proximity AA fuze)
    const heavyTurrets = this.model.turrets.filter(
      (t) => t.spec.aaFuze === 'timed' || t.spec.aaFuze === 'vt_proximity'
    );
    const hTotal = heavyTurrets.length;
    const hDestroyed = heavyTurrets.filter((t) => t.destroyed || t.ammoLost).length;
    const hIntact = hTotal - hDestroyed;
    const hTempDisabled = heavyTurrets.filter((t) => !t.destroyed && !t.ammoLost && t.jammedTimer > 0).length;
    const hActive = Math.max(0, hIntact - hTempDisabled);
    const heavyAA: AATierSummary = {
      total: hTotal,
      intact: hIntact,
      active: hActive,
      tempDisabled: hTempDisabled,
      destroyed: hDestroyed,
      efficiency: hTotal > 0 ? (hActive / hTotal) * (1 - sup * 0.38) * powerFactor : 0,
    };

    const summarizeList = (list: AAEmplacement[], supPenalty: number): AATierSummary => {
      const total = list.length;
      let destroyed = 0;
      let tempDisabled = 0;
      for (const m of list) {
        if (m.destroyed) destroyed++;
        else if (m.disabledTimer > 0) tempDisabled++;
      }
      const intact = total - destroyed;
      const active = Math.max(0, intact - tempDisabled);
      const eff = total > 0 ? (active / total) * (1 - sup * supPenalty) * crewFactor : 0;
      return { total, intact, active, tempDisabled, destroyed, efficiency: THREE.MathUtils.clamp(eff, 0, 1) };
    };

    // 2. Medium AA autocannons (40mm / 37mm / 25mm) + 3. Close AA MGs (20mm / 12.7mm)
    const mediumAA = summarizeList(this.aaBattery.mediumMounts, 0.52);
    const closeMG = summarizeList(this.aaBattery.closeMGMounts, 0.64);
    const overallLightEfficiency = THREE.MathUtils.clamp(
      mediumAA.efficiency * 0.6 + closeMG.efficiency * 0.4,
      0,
      1
    );

    return { heavyAA, mediumAA, closeMG, overallLightEfficiency };
  }

  /**
   * Historical Weapon- & Position-Aware Anti-Aircraft Suppression & Spatial Damage:
   * - Fighter MG/cannon strafing ('strafe'): forces exposed AA gunners to take cover & wounds crew -> heavy suppression
   *   and temporary outage ('tempDisabled', recoverable via crew re-manning), almost NEVER permanently destroys steel gun mounts!
   * - Light fighter bombs ('light_bomb'): small blast zone around impactLocal permanently wrecks 1-2 local close MGs / 0-1 medium mount.
   * - Heavy bombs / big HE blasts ('heavy_blast'): spatial blast radius around impactLocal permanently destroys nearby mounts
   *   and damages turrets physically within blast radius, while distant mounts across a large BB/CV stay operational!
   */
  public applyAASuppression(
    amount: number,
    battleTime: number,
    sourceLabel: string,
    onLog: (entry: BattleLogEntry) => void,
    strikeKind: 'strafe' | 'light_bomb' | 'heavy_blast' = 'strafe',
    attackerFleet?: FleetSide,
    impactLocal?: THREE.Vector3
  ): void {
    if (this.isSinking()) return;
    const prev = this.aaSuppression;
    this.aaSuppression = Math.min(1, this.aaSuppression + amount);

    const halfLen = Math.max(20, this.config.length * 0.5);
    const zNormHit = impactLocal
      ? THREE.MathUtils.clamp(impactLocal.z / halfLen, -1, 1)
      : (Math.random() - 0.5) * 1.5;

    const affectTier = (
      mounts: AAEmplacement[],
      radiusZ: number,
      maxTempDisable: number,
      disableSecMin: number,
      disableSecMax: number,
      maxPermanentDestroy: number,
      permanentChance: number
    ) => {
      const nearby = mounts.filter((m) => !m.destroyed && Math.abs(m.zNorm - zNormHit) <= radiusZ);
      // Shuffle nearby mounts so hits scatter naturally within the local zone
      for (let i = nearby.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = nearby[i];
        nearby[i] = nearby[j];
        nearby[j] = tmp;
      }
      let destroyedSoFar = 0;
      let disabledSoFar = 0;
      for (const m of nearby) {
        if (destroyedSoFar < maxPermanentDestroy && Math.random() < permanentChance) {
          m.destroyed = true;
          m.disabledTimer = 0;
          destroyedSoFar++;
          continue;
        }
        if (disabledSoFar < maxTempDisable && m.disabledTimer <= 1.0) {
          m.disabledTimer = disableSecMin + Math.random() * (disableSecMax - disableSecMin);
          disabledSoFar++;
        }
      }
    };

    if (strikeKind === 'strafe') {
      // MG/20mm strafing: wounds/pins exposed gunners -> temporary silence, almost never permanently destroys steel gun mounts!
      affectTier(this.aaBattery.closeMGMounts, 0.36, 2, 6.0, 12.5, 1, 0.04);
      affectTier(this.aaBattery.mediumMounts, 0.30, 1, 5.0, 10.0, 0, 0);
      // Minor exposed crew casualties on struck deck area
      const superComp =
        this.damage.compartmentMap.get(zNormHit >= 0 ? 'super_fwd' : 'super_aft') ??
        this.damage.compartments[0];
      if (superComp) {
        this.damage.inflictCrewCasualties(superComp, 0.0018 * Math.min(1.5, amount * 2.2));
      }
    } else if (strikeKind === 'light_bomb') {
      // Fighter light HE bomb (60kg-250lb): local splinter zone permanently wrecks 1-2 exposed MGs & 0-1 medium mount
      affectTier(this.aaBattery.closeMGMounts, 0.30, 3, 7.0, 14.0, 2, 0.65);
      affectTier(this.aaBattery.mediumMounts, 0.26, 2, 6.0, 12.0, 1, 0.42);
      if (impactLocal) {
        for (const t of this.model.turrets) {
          if (t.destroyed || !t.spec.aaFuze) continue;
          const d = Math.hypot(t.spec.position[0] - impactLocal.x, t.spec.position[2] - impactLocal.z);
          if (d <= 26 && t.spec.category === 'light') {
            t.jammedTimer = Math.max(t.jammedTimer, 5.0 + Math.random() * 4.0);
          }
        }
      }
      const superComp =
        this.damage.compartmentMap.get(zNormHit >= 0 ? 'super_fwd' : 'super_aft') ??
        this.damage.compartments[0];
      if (superComp) {
        this.damage.inflictCrewCasualties(superComp, 0.0035);
      }
    } else {
      // Heavy 500kg bomb / large HE blast: destroys local AA emplacements inside blast radius, shocks adjacent mounts
      affectTier(this.aaBattery.closeMGMounts, 0.38, 4, 8.0, 16.0, 4, 0.78);
      affectTier(this.aaBattery.mediumMounts, 0.34, 3, 7.0, 14.0, 3, 0.62);
      if (impactLocal) {
        for (const t of this.model.turrets) {
          if (t.destroyed || !t.spec.aaFuze) continue;
          const d = Math.hypot(t.spec.position[0] - impactLocal.x, t.spec.position[2] - impactLocal.z);
          if (d <= 28) {
            const isLight = t.spec.category === 'light';
            t.jammedTimer = Math.max(t.jammedTimer, isLight ? 7.0 + Math.random() * 5.0 : 4.0 + Math.random() * 4.0);
            const dmgAmt = (1 - d / 32) * (isLight ? 0.55 : 0.28);
            t.integrity = Math.max(0, t.integrity - dmgAmt);
            if (t.integrity <= 0.05) {
              t.integrity = 0;
              t.destroyed = true;
              this.stats.turretsDestroyed++;
            }
          }
        }
      }
    }

    if (this.aaSuppression >= 0.42 && (prev < 0.42 || this.aaSuppressedLogCooldown <= 0)) {
      this.aaSuppressedLogCooldown = 16.0;
      const aaSum = this.getAABatterySummary();
      const effPct = Math.round(aaSum.overallLightEfficiency * 100);
      onLog({
        time: battleTime,
        fleet: attackerFleet ?? (this.config.fleet === 'teamA' ? 'teamB' : 'teamA'),
        severity: 'hit',
        text: `⚡ ${sourceLabel} 压制 ${this.config.nameCn} 局部防空阵地（压制 ${Math.round(this.aaSuppression * 100)}% · 近防残余效能 ${effPct}%）！`,
      });
    }
  }

  /**
   * Carrier Flight Deck Launch Controller:
   * - Halts launches if flight deck is burning severely or list angle exceeds 16°!
   * - Respects strict air wing strike range!
   */
  public tryLaunchAirWave(
    dt: number,
    target: Battleship | null,
    activeAirborne: number
  ): { role: 'dive_bomber' | 'torp_bomber'; count: number; modelIds?: AircraftModelId[] } | null {
    const aw = this.config.airWing;
    if (!aw || this.statusState !== 'combat') return null;

    // Flight deck safety check: severe deck fires or heavy list halt air ops!
    const superFwd = this.damage.compartmentMap.get('super_fwd');
    const superAft = this.damage.compartmentMap.get('super_aft');
    const deckFire = Math.max(superFwd?.fireIntensity ?? 0, superAft?.fireIntensity ?? 0);
    this.flightDeckBlocked = deckFire > 0.35 || Math.abs(this.damage.stability.listAngleDeg) > 16;

    if (this.flightDeckBlocked || this.aircraftReserve <= 0 || !target || target.isSinking()) {
      return null;
    }

    // Strict air-wing range limit
    const dist = this.position.distanceTo(target.position);
    if (dist > aw.strikeRange) return null;

    // Max 2 active squadrons in the air per carrier at once
    if (activeAirborne >= aw.squadronSize * 2) return null;

    this.launchTimer -= dt;
    if (this.launchTimer > 0) return null;

    // Pick available concrete strike role (if preferred role is depleted, seamlessly launch the other!)
    let role: 'dive_bomber' | 'torp_bomber' = this.nextWaveRole;
    if (role === 'dive_bomber' && this.diveBomberReserve <= 0) role = 'torp_bomber';
    if (role === 'torp_bomber' && this.torpBomberReserve <= 0) role = 'dive_bomber';

    const avail = role === 'dive_bomber' ? this.diveBomberReserve : this.torpBomberReserve;
    const desired = Math.min(aw.squadronSize, avail);
    if (desired <= 0) return null;

    let count = desired;
    let modelIds: AircraftModelId[] | undefined;
    if (this.hasCustomCarrierStock) {
      modelIds = this.drawStockForRole(role, desired);
      count = modelIds.length;
      if (count <= 0) return null;
    } else {
      if (role === 'dive_bomber') this.diveBomberReserve -= count;
      else this.torpBomberReserve -= count;
      this.aircraftReserve = this.diveBomberReserve + this.torpBomberReserve;
    }

    this.stats.planesLaunched += count;
    this.launchTimer = aw.launchCooldownSec * (0.92 + Math.random() * 0.16);
    this.nextWaveRole = role === 'dive_bomber' ? 'torp_bomber' : 'dive_bomber';
    return { role, count, modelIds };
  }

  public update(
    dt: number,
    battleTime: number,
    enemy: Battleship | null,
    allShips: NeighborShipObstacle[],
    fleetOrder: FleetFormationOrder | undefined,
    getWaveHeight: (x: number, z: number, t: number) => number,
    onLog: (entry: BattleLogEntry) => void,
    activeAirborne = 0,
    islands: IslandObstacle[] = [],
    groundTarget: GroundTargetInfo | null = null,
    coastalThreat?: CoastalThreatInfo
  ): ShipUpdateEvents {
    const events: ShipUpdateEvents = {
      firedShells: [],
      emitSinkingFx: false,
    };

    if (this.isSinking()) {
      this.updateSinking(dt, battleTime, getWaveHeight);
      this.sinkFxAccum += dt;
      if (this.sinkProgress < 0.92 && this.sinkFxAccum >= 0.28) {
        this.sinkFxAccum = 0;
        events.emitSinkingFx = true;
      }
      if (this.xrayEnabled) this.updateXRayVisuals();
      return events;
    }

    // Tick down AA suppression & temporary AA mount outages (crew re-manning recovers pinned stations!)
    if (this.aaSuppressedLogCooldown > 0) {
      this.aaSuppressedLogCooldown = Math.max(0, this.aaSuppressedLogCooldown - dt);
    }
    const crewRemanRate = 0.45 + 0.55 * this.damage.getCrewRatio();
    for (const m of this.aaBattery.mediumMounts) {
      if (!m.destroyed && m.disabledTimer > 0) m.disabledTimer = Math.max(0, m.disabledTimer - dt * crewRemanRate);
    }
    for (const m of this.aaBattery.closeMGMounts) {
      if (!m.destroyed && m.disabledTimer > 0) m.disabledTimer = Math.max(0, m.disabledTimer - dt * crewRemanRate);
    }
    if (this.aaBattery.closeMGReloadTimer > 0) {
      this.aaBattery.closeMGReloadTimer = Math.max(0, this.aaBattery.closeMGReloadTimer - dt);
    }
    // Always tick down temporary turret jams even when no surface enemy is targeted
    for (const tur of this.model.turrets) {
      if (!tur.destroyed && tur.jammedTimer > 0) {
        tur.jammedTimer = Math.max(0, tur.jammedTimer - dt * crewRemanRate);
      }
    }
    const superFwdFire = this.damage.compartmentMap.get('super_fwd')?.fireIntensity ?? 0;
    const superAftFire = this.damage.compartmentMap.get('super_aft')?.fireIntensity ?? 0;
    const smokeFloor = Math.min(0.28, Math.max(superFwdFire, superAftFire) * 0.35);
    if (this.aaSuppression > smokeFloor) {
      this.aaSuppression = Math.max(smokeFloor, this.aaSuppression - dt * 0.068);
    } else if (smokeFloor > this.aaSuppression) {
      this.aaSuppression = Math.min(smokeFloor, this.aaSuppression + dt * 0.08);
    }

    // 1. Physical Damage, Flooding, Boiler Explosions, Fire Spread, Dependencies & DC tick
    const prevFloodedMags = this.damage.subsystems.filter((s) => s.floodedOut).length;
    const prevCounterFloods = this.damage.compartments.filter((c) => c.counterFlooded).length;

    const dmgOutcome = this.damage.step(
      dt,
      battleTime,
      this.model.turrets,
      onLog,
      this.aircraftReserve + this.fighterReserve + activeAirborne
    );

    if (dmgOutcome.boilerExplosionAt) {
      this.stats.boilerExplosions++;
      events.boilerExplosionPos = dmgOutcome.boilerExplosionAt
        .clone()
        .applyMatrix4(this.model.hullGroup.matrixWorld);
    }

    if (dmgOutcome.detonatedAt) {
      events.detonationPos = dmgOutcome.detonatedAt
        .clone()
        .applyMatrix4(this.model.hullGroup.matrixWorld);
    }

    const newFloodedMags = this.damage.subsystems.filter((s) => s.floodedOut).length;
    if (newFloodedMags > prevFloodedMags) {
      this.stats.magazinesFloodedByDC += newFloodedMags - prevFloodedMags;
    }
    const newCounterFloods = this.damage.compartments.filter((c) => c.counterFlooded).length;
    if (newCounterFloods > prevCounterFloods) {
      this.stats.counterFloodActions += newCounterFloods - prevCounterFloods;
    }

    if (dmgOutcome.sunkReason) {
      this.triggerSinking(dmgOutcome.sunkReason, dmgOutcome.sinkMode ?? 'founder', battleTime, onLog);
      return events;
    }

    if (dmgOutcome.missionKillReason && this.statusState === 'combat') {
      this.statusState = 'mission_kill';
      this.endReason = dmgOutcome.missionKillReason;
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'sink',
        text: `🏳 ${this.config.nameCn} ${dmgOutcome.missionKillReason}！`,
      });
    }

    // 2. Navigation AI & Kinematics driven by Subsystem Dependency Graph
    const buoyancyRatio = this.damage.stability.reserveBuoyancyRatio;
    const navTargetPos = enemy
      ? enemy.position
      : groundTarget
      ? groundTarget.position
      : coastalThreat?.islandCenter ?? null;
    const navTargetVel = enemy ? enemy.velocity : new THREE.Vector3();

    const activeWpNode = this.controlState.getCurrentWaypoint();
    if (
      this.statusState === 'combat' &&
      (navTargetPos || activeWpNode || this.controlState.mode === 'MANUAL_LOCKED')
    ) {
      // Advance waypoint queue automatically once within 95m; auto-return MANUAL_TEMP -> AI_AUTO when finished
      if (activeWpNode) {
        const wpDist = Math.hypot(
          activeWpNode.x - this.position.x,
          activeWpNode.z - this.position.z
        );
        if (wpDist < 95) {
          const returnedToAI = this.controlState.onWaypointReached();
          if (returnedToAI) {
            onLog({
              time: battleTime,
              fleet: this.config.fleet,
              severity: 'info',
              text: `📡 ${this.config.nameCn} 已抵达预定海域，转入自主作战`,
            });
          }
        }
      }
      const curWp = this.controlState.getCurrentWaypoint();
      const curWpVec = curWp ? new THREE.Vector3(curWp.x, 0, curWp.z) : null;
      const gunCap = this.getMainGunCapability();
      const shoreAssaultContext =
        !enemy && coastalThreat?.hasEnemyIsland
          ? {
              coastalThreat,
              mainGunMaxRange: gunCap.maxRange || 1800,
              mainGunCaliberMm: gunCap.maxCaliberMm,
            }
          : undefined;
      const helm = this.ai.update(
        dt,
        battleTime,
        this.config.id,
        this.config.length,
        this.position,
        this.velocity,
        this.heading,
        navTargetPos ?? curWpVec ?? this.position,
        navTargetVel,
        buoyancyRatio,
        allShips,
        shoreAssaultContext ? undefined : fleetOrder,
        islands,
        shoreAssaultContext,
        curWpVec,
        this.controlState.mode,
        this.controlState.desiredFinalHeading
      );
      this.targetRudder = helm.targetRudder;
      this.targetThrottle = helm.targetThrottle;
      this.tacticalState =
        this.controlState.attackTargetId && !curWpVec
          ? '集火炮击'
          : helm.tacticalState;
    } else {
      // Mission-killed ship loses helm control and drifts to a gradual halt via water drag
      this.targetRudder = 0;
      this.targetThrottle = 0;
      this.tacticalState = this.statusState === 'mission_kill' ? '丧失战斗力(失控漂航)' : '待命';
    }

    const steeringFactor = this.damage.metrics.steeringFactor;
    const rudderSpeed = (2.0 / this.config.rudderShiftTime) * Math.max(0.15, steeringFactor);
    const rudderDelta = this.targetRudder - this.rudder;
    this.rudder += THREE.MathUtils.clamp(rudderDelta, -rudderSpeed * dt, rudderSpeed * dt);

    // Propulsion output from Boilers -> Turbines; flooded hull adds hydrodynamic drag
    const floodDrag = 1.0 - (1.0 - buoyancyRatio) * 0.45;
    const turnDrag = 1.0 - Math.abs(this.rudder) * 0.14;
    const targetSpeed =
      this.config.maxSpeedUnits *
      this.targetThrottle *
      this.damage.metrics.propulsionOutput *
      floodDrag *
      turnDrag;

    const accel = this.config.acceleration;
    // Natural slower water-drag deceleration when mission-killed
    const decelRate = this.statusState === 'mission_kill' ? this.config.acceleration * 0.35 : this.config.acceleration * 1.15;
    if (this.speed < targetSpeed) {
      this.speed = Math.min(targetSpeed, this.speed + accel * dt);
    } else {
      this.speed = Math.max(targetSpeed, this.speed - decelRate * dt);
    }

    const speedFactor = THREE.MathUtils.clamp(this.speed / (this.config.maxSpeedUnits * 0.55), 0.2, 1.0);
    this.heading = normalizeAngle(
      this.heading + this.rudder * this.config.turnRateRad * speedFactor * steeringFactor * dt
    );

    this.velocity.set(Math.sin(this.heading) * this.speed, 0, Math.cos(this.heading) * this.speed);
    this.position.addScaledVector(this.velocity, dt);

    // 3. Wave motion + REAL physical Draft, List (横倾) & Trim (纵倾) from Stability Engine!
    const waveCenter = getWaveHeight(this.position.x, this.position.z, battleTime);
    const bowX = this.position.x + Math.sin(this.heading) * (this.config.length * 0.35);
    const bowZ = this.position.z + Math.cos(this.heading) * (this.config.length * 0.35);
    const sternX = this.position.x - Math.sin(this.heading) * (this.config.length * 0.35);
    const sternZ = this.position.z - Math.cos(this.heading) * (this.config.length * 0.35);
    const wavePitch = Math.atan2(
      getWaveHeight(sternX, sternZ, battleTime) - getWaveHeight(bowX, bowZ, battleTime),
      this.config.length * 0.7
    );

    const listRad = THREE.MathUtils.degToRad(this.damage.stability.listAngleDeg);
    const trimRad = THREE.MathUtils.degToRad(this.damage.stability.trimAngleDeg);
    const turnHeel = -this.rudder * 0.05 * speedFactor;
    const waveRoll = Math.sin(battleTime * 1.1 + this.position.x * 0.01) * 0.018;

    this.model.root.position.set(
      this.position.x,
      waveCenter * 0.52 - this.damage.stability.extraDraftM,
      this.position.z
    );
    this.model.root.rotation.y = this.heading;
    this.model.hullGroup.rotation.x = wavePitch * 0.6 + trimRad;
    this.model.hullGroup.rotation.z = turnHeel + listRad + waveRoll;
    this.model.root.updateMatrixWorld(true);

    if (this.xrayEnabled) {
      this.updateXRayVisuals();
    }

    // 4. Fire Control, Strict Range Check, Turret Traverse & Firing
    // Ships engage enemy warships, enemy amphibious landing ships/craft, OR coastal bunkers/airfields/troops!
    const canFireAtShip = enemy !== null && !enemy.isSinking();
    if (this.statusState === 'combat' && (canFireAtShip || groundTarget)) {
      const maxGunRange = this.getMainGunCapability().maxRange;
      const enemyDist = canFireAtShip ? this.position.distanceTo(enemy!.position) : Infinity;
      const groundDist = groundTarget ? this.position.distanceTo(groundTarget.position) : Infinity;
      const enemyInGunRange = canFireAtShip && maxGunRange > 0 && enemyDist <= maxGunRange * 1.02;
      const groundInGunRange = groundTarget !== null && maxGunRange > 0 && groundDist <= maxGunRange * 1.02;
      const manualLockedOnEnemy =
        canFireAtShip && this.controlState.attackTargetId === enemy!.config.id;
      const preferSurfaceAmphib =
        groundInGunRange &&
        !!groundTarget?.isNavalSurface &&
        !manualLockedOnEnemy &&
        (!enemyInGunRange || groundDist < enemyDist * 0.92);
      const fireAtGroundOrAmphib =
        groundTarget !== null &&
        (!canFireAtShip || (!enemyInGunRange && groundInGunRange) || preferSurfaceAmphib);

      if (fireAtGroundOrAmphib && groundTarget) {
        this.rangingBonus = Math.min(0.30, this.rangingBonus + dt * 0.0042);
        const isAmphibSurface = !!groundTarget.isNavalSurface;
        const aimHeight = isAmphibSurface ? (groundTarget.freeboard ?? 6) * 0.55 : 3.5;
        const elevatedAim = groundTarget.position.clone().add(new THREE.Vector3(0, aimHeight, 0));
        this.updateTurretsAndFire(
          dt,
          elevatedAim,
          groundTarget.velocity ?? new THREE.Vector3(),
          !isAmphibSurface,
          events.firedShells,
          groundTarget.heading ?? 0,
          groundTarget.length ?? 0,
          groundTarget.freeboard ?? 8
        );
      } else if (canFireAtShip && enemy) {
        this.rangingBonus = Math.min(0.30, this.rangingBonus + dt * 0.0042);
        const targetCenter = enemy.position.clone().add(new THREE.Vector3(0, enemy.config.freeboard * 0.55, 0));
        this.updateTurretsAndFire(
          dt,
          targetCenter,
          enemy.velocity,
          false,
          events.firedShells,
          enemy.heading,
          enemy.config.length,
          enemy.config.freeboard
        );
      }
    }

    return events;
  }

  private updateTurretsAndFire(
    dt: number,
    targetCenter: THREE.Vector3,
    targetVel: THREE.Vector3,
    isGroundTarget: boolean,
    firedShells: FiredShellEvent[],
    targetHeading = 0,
    targetLength = 0,
    targetFreeboard = 8
  ): void {
    const shipDist = Math.hypot(
      targetCenter.x - this.position.x,
      targetCenter.z - this.position.z
    );

    // Subsystem dependency effects:
    // - Electrical power governs turret traverse speed (falls back to slow hand-crank!)
    // - Bridge/FCS & Radar govern dispersion (falls back to local optical rangefinder!)
    // - Heavy list degrades elevation & fire control accuracy
    const powerFactor = this.damage.metrics.turretPowerFactor;
    const fcsMult = this.damage.metrics.fcsDispersionMult;
    const listPenalty = 1.0 + Math.abs(this.damage.stability.listAngleDeg) * 0.025;

    for (const turret of this.model.turrets) {
      if (turret.recoilOffset > 0) {
        turret.recoilOffset = Math.max(0, turret.recoilOffset - dt * 5.2);
        for (const b of turret.barrelMeshes) {
          b.position.z = -turret.recoilOffset;
        }
      }

      // Permanently destroyed or magazine flooded out -> dead forever!
      if (turret.destroyed || turret.ammoLost) {
        turret.inRange = false;
        turret.inArc = false;
        turret.aimed = false;
        continue;
      }

      if (turret.jammedTimer > 0) {
        turret.inRange = false;
        turret.aimed = false;
        continue;
      }

      if (turret.reloadTimer > 0) {
        // Reload slows down when electrical power is lost (manual shell hoisting!)
        const hoistFactor = 0.55 + 0.45 * this.damage.metrics.electricalPower;
        turret.reloadTimer = Math.max(0, turret.reloadTimer - dt * hoistFactor);
      }

      // Do not launch underwater torpedoes at inland ground targets!
      if (isGroundTarget && turret.spec.shellType === 'TORP') {
        turret.inRange = false;
        turret.aimed = false;
        continue;
      }

      // STRICT RANGE GATE
      const inRange = shipDist >= turret.spec.minRange && shipDist <= turret.spec.maxRange;
      turret.inRange = inRange;

      if (!inRange) {
        turret.inArc = false;
        turret.aimed = false;
        const diffRest = normalizeAngle(turret.spec.restYaw - turret.currentYaw);
        const step = turret.spec.traverseSpeed * 0.45 * powerFactor * dt;
        turret.currentYaw = normalizeAngle(
          turret.currentYaw + THREE.MathUtils.clamp(diffRest, -step, step)
        );
        turret.currentPitch = THREE.MathUtils.lerp(turret.currentPitch, 0.05, dt * 0.6);
        turret.yawGroup.rotation.y = turret.currentYaw;
        turret.pitchGroup.rotation.x = -turret.currentPitch;
        continue;
      }

      const muzzleWorld = new THREE.Vector3();
      turret.yawGroup.getWorldPosition(muzzleWorld);
      muzzleWorld.y += 2.2 * turret.spec.turretScale;

      // Distribute naval salvo aimpoints naturally along the enemy ship's hull (bow, turrets, bridge, boilers, turbines, stern!)
      let aimPoint = targetCenter;
      if (!isGroundTarget && targetLength > 20) {
        let zFrac = this.turretAimOffsetZ.get(turret.spec.id);
        if (zFrac === undefined) {
          zFrac = (Math.random() - 0.5) * 0.78;
          this.turretAimOffsetZ.set(turret.spec.id, zFrac);
        }
        const zOff = zFrac * targetLength;
        const yOff = (Math.random() - 0.35) * targetFreeboard * 0.55;
        aimPoint = new THREE.Vector3(
          targetCenter.x + Math.sin(targetHeading) * zOff,
          Math.max(1.0, targetCenter.y + yOff),
          targetCenter.z + Math.cos(targetHeading) * zOff
        );
      }

      const sol = solveBallisticSolution(muzzleWorld, aimPoint, targetVel, turret.spec);
      if (!sol.valid) {
        turret.inRange = false;
        turret.aimed = false;
        continue;
      }

      const desiredLocalYaw = normalizeAngle(sol.worldYaw - this.heading);
      const offsetFromRest = normalizeAngle(desiredLocalYaw - turret.spec.restYaw);
      const inArc = Math.abs(offsetFromRest) <= turret.spec.arcHalfWidth;
      turret.inArc = inArc;

      if (!inArc) {
        turret.aimed = false;
        const clampedYaw = normalizeAngle(
          turret.spec.restYaw + Math.sign(offsetFromRest) * turret.spec.arcHalfWidth
        );
        const step = normalizeAngle(clampedYaw - turret.currentYaw);
        const maxYaw = turret.spec.traverseSpeed * powerFactor * dt;
        turret.currentYaw = normalizeAngle(
          turret.currentYaw + THREE.MathUtils.clamp(step, -maxYaw, maxYaw)
        );
        turret.yawGroup.rotation.y = turret.currentYaw;
        continue;
      }

      const yawErr = normalizeAngle(desiredLocalYaw - turret.currentYaw);
      const maxYawStep = turret.spec.traverseSpeed * powerFactor * dt;
      turret.currentYaw = normalizeAngle(
        turret.currentYaw + THREE.MathUtils.clamp(yawErr, -maxYawStep, maxYawStep)
      );
      turret.yawGroup.rotation.y = turret.currentYaw;

      const desiredPitch = THREE.MathUtils.clamp(sol.pitch, 0.005, turret.spec.maxElevation);
      const pitchErr = desiredPitch - turret.currentPitch;
      const maxPitchStep = turret.spec.elevationSpeed * powerFactor * dt;
      turret.currentPitch += THREE.MathUtils.clamp(pitchErr, -maxPitchStep, maxPitchStep);
      turret.pitchGroup.rotation.x = -turret.currentPitch;

      const aimed = Math.abs(yawErr) < 0.045 && Math.abs(pitchErr) < 0.04;
      turret.aimed = aimed;

      if (aimed && turret.reloadTimer <= 0) {
        turret.reloadTimer = turret.spec.reloadTime * (0.94 + Math.random() * 0.12);
        turret.recoilOffset = turret.spec.category === 'main' ? 2.1 : turret.spec.category === 'secondary' ? 0.9 : 0.4;
        // Shift longitudinal aimpoint across target hull on next salvo so impacts spread realistically bow-to-stern!
        this.turretAimOffsetZ.set(turret.spec.id, (Math.random() - 0.5) * 0.80);

        const shoreDispMult = isGroundTarget ? 1.45 : 1.0;
        const effectiveDisp =
          turret.spec.dispersionRad * shoreDispMult * (1.0 - this.rangingBonus) * fcsMult * listPenalty;

        for (const tip of turret.barrelTips) {
          const spawnPos = new THREE.Vector3();
          tip.getWorldPosition(spawnPos);

          const randYaw = (Math.random() + Math.random() - 1) * effectiveDisp;
          const randPitch = (Math.random() + Math.random() - 1) * effectiveDisp * 0.65;
          const fireYaw = sol.worldYaw + randYaw;
          const firePitch = Math.max(0.004, desiredPitch + randPitch);

          const speedVar = turret.spec.muzzleVelocity * (0.985 + Math.random() * 0.03);
          const horiz = Math.cos(firePitch) * speedVar;

          firedShells.push({
            muzzlePos: spawnPos,
            velocity: new THREE.Vector3(
              Math.sin(fireYaw) * horiz,
              Math.sin(firePitch) * speedVar,
              Math.cos(fireYaw) * horiz
            ),
            turret,
          });

          this.stats.shotsFired++;
          if (turret.spec.category === 'main') this.stats.mainShots++;
          else if (turret.spec.category === 'secondary') this.stats.secondaryShots++;
          else if (turret.spec.category === 'torpedo') this.stats.torpedoesFired++;
          else this.stats.lightShots++;
        }
      }
    }
  }

  /**
   * Physical AP/HE Projectile Hit & Watertight Compartment Damage Pipeline (ZERO Global HP!)
   */
  public checkProjectileHit(
    proj: Projectile,
    battleTime: number,
    attacker: Battleship,
    onLog: (entry: BattleLogEntry) => void
  ): HitResult | null {
    if (this.isSinking()) return null;

    const dx = proj.position.x - this.position.x;
    const dz = proj.position.z - this.position.z;
    const maxR = this.config.length * 0.58;
    if (dx * dx + dz * dz > maxR * maxR) return null;

    const invQuat = this.model.root.quaternion.clone().invert();
    const p0 = proj.prevPosition.clone().sub(this.model.root.position).applyQuaternion(invQuat);
    const p1 = proj.position.clone().sub(this.model.root.position).applyQuaternion(invQuat);

    const halfL = this.config.length * 0.5;
    const halfB = this.config.beam * 0.5;
    const freeboard = this.config.freeboard;

    let hitLocal: THREE.Vector3 | null = null;
    let zone: HitZone | null = null;
    let hitTurret: TurretRuntime | null = null;

    for (let i = 1; i <= 4; i++) {
      const t = i / 4;
      const pt = new THREE.Vector3().lerpVectors(p0, p1, t);

      // 1. Check main & secondary turrets
      for (const tur of this.model.turrets) {
        if (tur.destroyed || tur.spec.category === 'light') continue;
        const r = tur.spec.category === 'main' ? 7.2 : 3.6;
        if (
          Math.abs(pt.x - tur.spec.position[0]) <= r &&
          Math.abs(pt.y - (tur.spec.position[1] + 2.0)) <= r * 0.65 &&
          Math.abs(pt.z - tur.spec.position[2]) <= r
        ) {
          hitLocal = pt;
          zone = 'turret';
          hitTurret = tur;
          break;
        }
      }
      if (hitLocal) break;

      // 2. Superstructure
      if (
        pt.y > freeboard &&
        pt.y <= freeboard + 22 &&
        Math.abs(pt.x) <= halfB * 0.58 &&
        Math.abs(pt.z) <= halfL * 0.34
      ) {
        hitLocal = pt;
        zone = 'superstructure';
        break;
      }

      // 3. Hull
      if (pt.y >= -this.config.draft * 0.7 && pt.y <= freeboard + 1.0 && Math.abs(pt.z) <= halfL) {
        const zNorm = Math.abs(pt.z) / halfL;
        const localHalfWidth = halfB * (zNorm > 0.55 ? Math.max(0.12, 1.0 - (zNorm - 0.55) * 1.9) : 1.0);
        if (Math.abs(pt.x) <= localHalfWidth) {
          hitLocal = pt;
          if (pt.z > halfL * 0.46) zone = 'bow';
          else if (pt.z < -halfL * 0.46) zone = 'stern';
          else {
            const localVel = proj.velocity.clone().applyQuaternion(invQuat).normalize();
            zone = pt.y > freeboard - 2.2 && Math.abs(localVel.y) > 0.33 ? 'deck' : 'belt';
          }
          break;
        }
      }
    }

    if (!hitLocal || !zone) return null;

    const worldPoint = hitLocal.clone().applyQuaternion(this.model.root.quaternion).add(this.model.root.position);
    const localVelDir = proj.velocity.clone().applyQuaternion(invQuat).normalize();
    const speedRatio = proj.velocity.length() / Math.max(proj.initialSpeed, 1);
    const effectivePen = proj.spec.penetrationMm * (0.45 + 0.55 * speedRatio);
    const power = proj.spec.damage; // Normalized destructive energy (1.0 = 380mm main shell)
    const rules = this.battleConfig.damageRules;

    // Locate the exact watertight compartment struck!
    const comp = this.damage.findCompartmentAt(hitLocal, zone === 'superstructure');
    // Damaged armor plate loses effective thickness permanently!
    const armorHealthMult = 0.55 + 0.45 * comp.armorIntegrity;

    let outcome: HitOutcome = 'penetration';
    let startedFire = false;
    let causedBreach = false;
    let moduleDamaged: string | undefined;

    if (proj.isTorpedo) {
      // ===== 533mm UNDERWATER TORPEDO STRIKE =====
      outcome = 'torpedo';
      causedBreach = true;
      comp.armorIntegrity = Math.max(0.05, comp.armorIntegrity - 0.45);
      comp.breachAreaM2 += 2.65 * power;
      comp.waterM3 = Math.min(comp.volumeM3, comp.waterM3 + comp.volumeM3 * 0.42);
      this.damage.inflictCrewCasualties(comp, 0.042 * Math.min(1.6, power));

      for (const nbId of Object.keys(comp.doors)) {
        comp.doors[nbId] = 'damaged';
        const nb = this.damage.compartmentMap.get(nbId);
        if (nb && nb.doors[comp.id]) nb.doors[comp.id] = 'damaged';
      }

      for (const subId of comp.subsystemIds) {
        const sub = this.damage.getSubsystem(subId);
        if (!sub || sub.destroyed) continue;
        sub.integrity = Math.max(0, sub.integrity - 0.65);
        if (sub.integrity <= 0.05) {
          sub.integrity = 0;
          sub.destroyed = true;
          this.stats.subsystemsDestroyed++;
          moduleDamaged = `${sub.label} 被鱼雷炸毁`;
        }
      }

      // Check if torpedo exploded directly underneath an active magazine (c_2 or c_6)!
      const magComp = this.damage.compartmentMap.get(`c_${comp.sectionIdx}_center`);
      if (magComp) {
        for (const subId of magComp.subsystemIds) {
          const sub = this.damage.getSubsystem(subId);
          if (sub && sub.type === 'magazine' && !sub.destroyed && !sub.floodedOut) {
            if (Math.random() < 0.22) {
              outcome = 'detonation';
              sub.destroyed = true;
              sub.integrity = 0;
              this.triggerSinking(`水下鱼雷在 ${sub.label} 正下方引爆引发殉爆，舰体断裂沉没`, 'detonation', battleTime, onLog);
              attacker.stats.hits++;
              attacker.stats.torpedoHits++;
              onLog({
                time: battleTime,
                fleet: attacker.config.fleet,
                severity: 'citadel',
                text: `💥 ${attacker.config.nameCn} 533mm 鱼雷直击 ${this.config.nameCn} ${sub.label} 下方水线，引发灾难性弹药库殉爆！`,
              });
              return {
                hit: true,
                worldPoint,
                zone,
                outcome: 'detonation',
                compartmentLabel: comp.label,
                startedFire: true,
                causedBreach: true,
                moduleDamaged: `${sub.label} 殉爆`,
              };
            }
          }
        }
      }

      attacker.stats.hits++;
      attacker.stats.torpedoHits++;
      attacker.stats.breachesCaused++;
      onLog({
        time: battleTime,
        fleet: attacker.config.fleet,
        severity: 'citadel',
        text: `💥 ${attacker.config.nameCn} 533mm 鱼雷命中 ${this.config.nameCn} ${comp.label}，水线以下撕开巨大破口！`,
      });

      this.damage.recomputeDependencies();
      this.damage.recomputeStability();
      return {
        hit: true,
        worldPoint,
        zone,
        outcome,
        compartmentLabel: comp.label,
        startedFire: false,
        causedBreach: true,
        moduleDamaged,
      };
    }

    // ===== CALIBER-VS-DISPLACEMENT OVERMATCH (Realistic Light-Hull Lethality!) =====
    // Tiny torpedo boats & lightly armored destroyers CANNOT tank heavy cruiser / battleship shells!
    const cal = proj.spec.caliberMm;
    const disp = this.config.displacementTons;

    if (this.config.category === 'TB' && cal >= 203) {
      // A single 203mm-460mm shell (120kg - 1460kg) hitting a 115-ton torpedo boat shatters the hull instantly!
      this.damage.crewAlive = 0;
      comp.breachAreaM2 += 8.0;
      comp.waterM3 = comp.volumeM3;
      this.triggerSinking(`遭 ${cal}mm 大口径重炮直接命中，轻型艇体瞬间碎裂沉没`, 'detonation', battleTime, onLog);
      attacker.stats.hits++;
      attacker.stats.citadels++;
      onLog({
        time: battleTime,
        fleet: attacker.config.fleet,
        severity: 'citadel',
        text: `💥 ${attacker.config.nameCn} ${cal}mm 重炮直接命中 ${this.config.nameCn}，艇体被彻底轰碎！`,
      });
      return {
        hit: true,
        worldPoint,
        zone,
        outcome: 'citadel',
        compartmentLabel: comp.label,
        startedFire: true,
        causedBreach: true,
        moduleDamaged: '艇体结构彻底碎裂',
      };
    }

    // Compute realistic hull-scale lethality multiplier based on displacement vs shell caliber
    let hullScaleMult = 1.0;
    if (this.config.category === 'TB') {
      hullScaleMult = cal >= 100 ? 3.2 : 1.6;
    } else if (this.config.category === 'DD') {
      hullScaleMult = cal >= 305 ? 3.4 : cal >= 150 ? 2.1 : 1.35;
    } else if (this.config.category === 'CA') {
      hullScaleMult = cal >= 380 ? 1.55 : cal >= 203 ? 1.2 : 1.0;
    } else if (this.config.category === 'CL') {
      hullScaleMult = cal >= 305 ? 2.4 : cal >= 203 ? 1.65 : 1.2;
    } else if (disp < 52000 && cal >= 406) {
      hullScaleMult = 1.2;
    }
    // Weakened armor plates suffer progressively worse structural tearing on repeated hits
    const fatigueMult = comp.armorIntegrity < 0.55 ? 1.35 : 1.0;
    const effPower = power * hullScaleMult * fatigueMult;

    if (proj.spec.shellType === 'AP') {
      // ===== AP SHELL PHYSICAL PIPELINE =====
      if (zone === 'superstructure') {
        outcome = 'overpen';
        this.damage.inflictCrewCasualties(comp, 0.0035 * Math.min(1.5, power));
        comp.armorIntegrity = Math.max(0.1, comp.armorIntegrity - 0.06 * effPower);
        // Heavy shell overpenning a DD/TB superstructure still blasts open deck & kills crew/FCS!
        if (this.config.category === 'DD' || this.config.category === 'TB') {
          comp.fireIntensity = Math.min(1, comp.fireIntensity + 0.35 * power);
          comp.temperatureC += 55 * power;
          startedFire = true;
          for (const subId of comp.subsystemIds) {
            const sub = this.damage.getSubsystem(subId);
            if (sub && !sub.destroyed) {
              sub.integrity = Math.max(0, sub.integrity - 0.45 * power);
              if (sub.integrity <= 0.05) { sub.integrity = 0; sub.destroyed = true; }
            }
          }
        }
      } else if (zone === 'bow' || zone === 'stern') {
        const alongAxis = Math.abs(localVelDir.z);
        // On thin DD/TB hulls, heavy AP shells still rip massive structural holes even on overpen!
        if (alongAxis > 0.46 || ((this.config.category === 'DD' || this.config.category === 'TB') && cal >= 203)) {
          outcome = 'penetration';
        } else {
          outcome = 'overpen';
          if (hitLocal.y <= 3.0) {
            comp.breachAreaM2 += 0.32 * effPower;
            causedBreach = true;
          }
          this.damage.inflictCrewCasualties(comp, 0.004 * Math.min(1.5, power));
        }
      } else if (zone === 'turret' && hitTurret) {
        const faceArmor = (hitTurret.spec.category === 'main' ? this.config.armor.turretFaceMm : 80) * (0.6 + 0.4 * hitTurret.integrity);
        if (effectivePen > faceArmor * 0.90) {
          outcome = 'penetration';
          hitTurret.integrity = Math.max(0, hitTurret.integrity - 0.42 * power);
          this.damage.inflictCrewCasualties(comp, 0.016 * Math.min(1.5, power));
          if (hitTurret.integrity <= 0.05) {
            hitTurret.destroyed = true;
            this.stats.turretsDestroyed++;
            moduleDamaged = `${hitTurret.spec.label} 炮塔/炮管永久损毁`;
          } else {
            hitTurret.jammedTimer = Math.max(hitTurret.jammedTimer, 12);
            moduleDamaged = `${hitTurret.spec.label} 遭击穿卡死`;
          }
          // Flash fire down barbette/hoist into magazine risk on heavy turret penetration!
          if (hitTurret.magazineId && power >= 0.8 && Math.random() < 0.25) {
            const mag = this.damage.getSubsystem(hitTurret.magazineId);
            const magComp = mag ? this.damage.compartmentMap.get(mag.compartmentId) : undefined;
            if (magComp && mag && !mag.floodedOut && !mag.destroyed) {
              magComp.fireIntensity = Math.min(1, magComp.fireIntensity + 0.55);
              magComp.temperatureC += 130;
              startedFire = true;
              onLog({
                time: battleTime,
                fleet: this.config.fleet,
                severity: 'fire',
                text: `🔥 ${this.config.nameCn} ${hitTurret.spec.label} 提弹井闪燃，火焰窜入弹药库！`,
              });
            }
          }
        } else {
          outcome = 'ricochet';
          // Low-probability shock jam on heavy shell bounce
          if (power >= 0.8 && Math.random() < 0.14) {
            hitTurret.jammedTimer = 6;
            moduleDamaged = `${hitTurret.spec.label} 震荡暂时卡滞`;
          }
        }
      } else if (zone === 'deck') {
        const impactFromVertical = Math.acos(THREE.MathUtils.clamp(Math.abs(localVelDir.y), 0.05, 1));
        if (impactFromVertical > 1.24) {
          outcome = 'ricochet';
        } else {
          const effDeck = (this.config.armor.deckMm * armorHealthMult) / Math.max(0.28, Math.abs(localVelDir.y));
          if (effectivePen > effDeck * 1.12) {
            outcome = 'citadel';
          } else if (effectivePen > effDeck * 0.72) {
            outcome = 'penetration';
          } else {
            outcome = 'ricochet';
          }
        }
      } else {
        // Belt / Waterline vertical armor
        const cosNormal = Math.abs(localVelDir.x);
        const obliquity = Math.acos(THREE.MathUtils.clamp(cosNormal, 0, 1));
        const autobounceRad = THREE.MathUtils.degToRad(rules.autobounceAngleDeg);
        if (obliquity > autobounceRad) {
          outcome = 'ricochet';
        } else {
          const effBelt = (this.config.armor.beltMm * armorHealthMult) / Math.max(0.32, cosNormal);
          const effCit = (this.config.armor.citadelBeltMm * armorHealthMult) / Math.max(0.32, cosNormal);
          if (effectivePen > effCit * 1.02) {
            outcome = 'citadel';
          } else if (effectivePen > effBelt * 0.72) {
            outcome = 'penetration';
          } else {
            outcome = 'ricochet';
          }
        }
      }

      // Apply internal compartment explosion for AP Penetration / Citadel!
      if (outcome === 'penetration' || outcome === 'citadel') {
        const blastMult = outcome === 'citadel' ? 1.55 : 1.0;
        comp.armorIntegrity = Math.max(0.08, comp.armorIntegrity - 0.18 * effPower * blastMult);
        // Realistic historical crew losses (e.g. ~1.1% on normal pen, ~2.8% on citadel pen, scaled modestly for smaller ships)
        const baseCas = outcome === 'citadel' ? 0.028 : 0.011;
        const sizeBump = this.config.category === 'DD' || this.config.category === 'TB' ? 1.8 : 1.0;
        this.damage.inflictCrewCasualties(comp, baseCas * Math.min(1.5, power) * sizeBump);

        // Waterline, underwater, or heavy-overmatch hit tears hull breach -> real physical flooding!
        if (comp.side !== 'super' && (hitLocal.y <= 4.0 || outcome === 'citadel' || hullScaleMult >= 2.0)) {
          const breachGain = (outcome === 'citadel' ? 1.25 : 0.85) * effPower * (0.75 + Math.random() * 0.55);
          comp.breachAreaM2 += breachGain;
          // Immediate initial water inrush on large structural breaches (especially devastating to DD/TB!)
          if (hullScaleMult >= 2.0) {
            comp.waterM3 = Math.min(comp.volumeM3, comp.waterM3 + comp.volumeM3 * 0.34);
          }
          causedBreach = true;
        }

        // Blast-radius spillover on DD/TB: heavy shell blast tears adjacent watertight compartments too!
        if ((this.config.category === 'DD' || this.config.category === 'TB') && cal >= 203) {
          for (const nbId of Object.keys(comp.doors)) {
            const nb = this.damage.compartmentMap.get(nbId);
            if (nb && nb.side !== 'super') {
              nb.breachAreaM2 += 0.9 * power;
              nb.waterM3 = Math.min(nb.volumeM3, nb.waterM3 + nb.volumeM3 * 0.22);
              comp.doors[nbId] = 'damaged';
              if (nb.doors[comp.id]) nb.doors[comp.id] = 'damaged';
            }
          }
        } else {
          // Shock damages adjacent watertight doors -> progressive flooding risk!
          for (const nbId of Object.keys(comp.doors)) {
            if (Math.random() < 0.40 * blastMult) {
              comp.doors[nbId] = 'damaged';
              const nb = this.damage.compartmentMap.get(nbId);
              if (nb && nb.doors[comp.id]) nb.doors[comp.id] = 'damaged';
            }
          }
        }

        // Fire ignition inside struck compartment
        if (Math.random() < proj.spec.fireChance * blastMult) {
          comp.fireIntensity = Math.min(1.0, comp.fireIntensity + 0.48 * power);
          comp.temperatureC += 80 * power;
          startedFire = true;
        }

        // Damage internal subsystems inside this compartment (and center citadel on citadel pen!)
        const targetSubIds = [...comp.subsystemIds];
        if (outcome === 'citadel' && comp.side !== 'center') {
          const centerComp = this.damage.compartmentMap.get(`c_${comp.sectionIdx}_center`);
          if (centerComp) targetSubIds.push(...centerComp.subsystemIds);
        }

        for (const subId of targetSubIds) {
          const sub = this.damage.getSubsystem(subId);
          if (!sub || sub.destroyed || sub.floodedOut) continue;

          // Realistic Magazine Detonation check:
          // Higher risk on deck plunging citadel hits (like HMS Hood!) or when magazine bulkhead is already weakened
          if (sub.type === 'magazine' && outcome === 'citadel' && power >= 0.75) {
            const deckBonus = zone === 'deck' ? 1.55 : 1.0;
            const damageBonus = comp.armorIntegrity < 0.65 ? 1.4 : 1.0;
            const detChance = Math.min(0.45, rules.directMagazineDetonationChance * deckBonus * damageBonus);
            if (Math.random() < detChance) {
              outcome = 'detonation';
              sub.destroyed = true;
              sub.integrity = 0;
              this.triggerSinking(`${sub.label} 遭 ${proj.spec.caliberMm}mm 穿甲弹击穿引爆，发生剧烈弹药库殉爆沉没`, 'detonation', battleTime, onLog);
              break;
            } else {
              // Propellant flash fire in magazine! Must be flooded by DC before cook-off!
              comp.fireIntensity = Math.min(1, comp.fireIntensity + 0.68);
              comp.temperatureC += 135;
              startedFire = true;
            }
          } else {
            sub.integrity = Math.max(0, sub.integrity - (0.38 + Math.random() * 0.35) * effPower * blastMult);
            if (sub.integrity <= 0.05) {
              sub.integrity = 0;
              sub.destroyed = true;
              this.stats.subsystemsDestroyed++;
              moduleDamaged = `${sub.label} 永久损毁`;
            } else {
              moduleDamaged = `${sub.label} 受损 (${Math.round(sub.integrity * 100)}%)`;
            }
          }
        }
      }
    } else {
      // ===== HE SHELL PHYSICAL PIPELINE =====
      const plateArmor =
        zone === 'superstructure'
          ? this.config.armor.superstructureMm
          : zone === 'bow' || zone === 'stern'
          ? this.config.armor.bowSternMm
          : this.config.armor.beltMm;

      if (effectivePen >= plateArmor * 0.85) {
        outcome = 'penetration';
        comp.armorIntegrity = Math.max(0.1, comp.armorIntegrity - 0.14 * effPower);
        const heSizeBump = this.config.category === 'DD' || this.config.category === 'TB' ? 1.7 : 1.0;
        this.damage.inflictCrewCasualties(comp, 0.0085 * Math.min(1.4, Math.max(0.25, power)) * heSizeBump);

        if (comp.side !== 'super' && (hitLocal.y <= 3.2 || hullScaleMult >= 1.6) && Math.random() < Math.min(0.95, proj.spec.floodChance * hullScaleMult)) {
          comp.breachAreaM2 += 0.52 * effPower;
          if (hullScaleMult >= 2.0) {
            comp.waterM3 = Math.min(comp.volumeM3, comp.waterM3 + comp.volumeM3 * 0.25);
          }
          causedBreach = true;
        }

        // HE penetrating thin DD/TB hull also wrecks internal machinery!
        if (this.config.category === 'DD' || this.config.category === 'TB') {
          for (const subId of comp.subsystemIds) {
            const sub = this.damage.getSubsystem(subId);
            if (sub && !sub.destroyed && sub.type !== 'magazine') {
              sub.integrity = Math.max(0, sub.integrity - 0.35 * effPower);
              if (sub.integrity <= 0.05) {
                sub.integrity = 0;
                sub.destroyed = true;
                this.stats.subsystemsDestroyed++;
                moduleDamaged = `${sub.label} 被高爆弹炸毁`;
              }
            }
          }
        }
      } else {
        outcome = 'shatter';
        // HE shattering on thick armor belt causes minimal splinter casualties only on exposed stations
        this.damage.inflictCrewCasualties(comp, 0.0008 * Math.min(1.2, Math.max(0.2, power)));
      }

      // HE excels at starting widespread fires & wrecking superstructure观瞄/火控!
      const fireBoost = zone === 'superstructure' ? 1.55 : 1.0;
      if (Math.random() < proj.spec.fireChance * fireBoost) {
        comp.fireIntensity = Math.min(1.0, comp.fireIntensity + 0.55 * Math.max(0.35, power));
        comp.temperatureC += 65 * Math.max(0.4, power);
        startedFire = true;
      }

      // Shock loosens nearby watertight doors
      if (Math.random() < 0.25 * Math.max(0.4, power)) {
        for (const nbId of Object.keys(comp.doors)) {
          if (comp.doors[nbId] === 'intact' && Math.random() < 0.4) {
            comp.doors[nbId] = 'damaged';
          }
        }
      }

      // Superstructure HE hits damage Bridge/FCS & Radar directors!
      if (zone === 'superstructure') {
        for (const subId of comp.subsystemIds) {
          const sub = this.damage.getSubsystem(subId);
          if (!sub || sub.destroyed) continue;
          sub.integrity = Math.max(0, sub.integrity - 0.32 * Math.max(0.35, power));
          if (sub.integrity <= 0.05) {
            sub.integrity = 0;
            sub.destroyed = true;
            this.stats.subsystemsDestroyed++;
            moduleDamaged = `${sub.label} 被高爆弹摧毁`;
          }
        }
      }
    }

    // Aerial bombs & heavy HE deck/superstructure blasts inflict spatial AA damage & shock suppression!
    if (proj.spec.id.startsWith('lbomb-') || proj.spec.id.startsWith('bomb-')) {
      const isLightBomb = proj.spec.id.startsWith('lbomb-');
      this.applyAASuppression(
        isLightBomb ? 0.28 : 0.22,
        battleTime,
        `${proj.spec.label} 爆轰`,
        onLog,
        isLightBomb ? 'light_bomb' : 'heavy_blast',
        proj.ownerFleet,
        hitLocal
      );
    } else if (proj.spec.shellType === 'HE' && proj.spec.caliberMm >= 150 && (zone === 'superstructure' || zone === 'deck')) {
      this.applyAASuppression(
        0.16,
        battleTime,
        `${attacker.config.nameCn} ${proj.spec.caliberMm}mm 高爆弹`,
        onLog,
        'heavy_blast',
        proj.ownerFleet,
        hitLocal
      );
    }

    // Update attacker stats
    attacker.stats.hits++;
    if (outcome === 'citadel' || outcome === 'detonation') attacker.stats.citadels++;
    else if (outcome === 'penetration') attacker.stats.penetrations++;
    else if (outcome === 'overpen') attacker.stats.overpens++;
    else if (outcome === 'ricochet') attacker.stats.ricochets++;
    if (startedFire) attacker.stats.firesStarted++;
    if (causedBreach) attacker.stats.breachesCaused++;

    // Log key combat events
    if (outcome === 'detonation') {
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'citadel',
        text: `💥 ${attacker.config.nameCn} ${proj.spec.caliberMm}mm 穿甲弹直接引爆 ${this.config.nameCn} 弹药库！`,
      });
    } else if (outcome === 'citadel') {
      onLog({
        time: battleTime,
        fleet: attacker.config.fleet,
        severity: 'citadel',
        text: `🎯 ${attacker.config.nameCn} ${proj.spec.caliberMm}mm 击穿 ${this.config.nameCn} ${comp.label}${moduleDamaged ? `（${moduleDamaged}）` : ''}！`,
      });
    } else if (moduleDamaged) {
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'hit',
        text: `⚠ ${this.config.nameCn} ${moduleDamaged}`,
      });
    }

    if (causedBreach && outcome !== 'detonation') {
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'flood',
        text: `🌊 ${this.config.nameCn} ${comp.label} 产生破口进水！`,
      });
    }
    if (startedFire && outcome !== 'detonation') {
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'fire',
        text: `🔥 ${this.config.nameCn} ${comp.label} 中弹起火！`,
      });
    }

    this.damage.recomputeDependencies();
    this.damage.recomputeStability();

    return {
      hit: true,
      worldPoint,
      zone,
      outcome,
      compartmentLabel: comp.label,
      startedFire,
      causedBreach,
      moduleDamaged,
    };
  }

  /**
   * Realistic Ship-to-Ship Collision & Ramming Damage:
   * Uses real displacement tons (mass ratio), relative impact speed, and armor ratio.
   * Heavy capital ships (BB/BC/CA) ramming light craft (DD/TB) crush/split them catastrophically
   * while suffering only minor bow paint/forepeak damage themselves!
   */
  public applyCollisionImpact(
    other: Battleship,
    contactWorld: THREE.Vector3,
    relativeSpeed: number,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    if (this.isSinking()) return;

    const myMass = this.config.displacementTons;
    const otherMass = other.config.displacementTons;
    const massShare = otherMass / (myMass + otherMass); // 0..1 (tiny ship gets ~0.998 vs battleship!)
    const armorRatio = THREE.MathUtils.clamp(
      other.config.armor.beltMm / Math.max(8, this.config.armor.beltMm),
      0.12,
      6.0
    );

    const invQuat = this.model.root.quaternion.clone().invert();
    const localContact = contactWorld.clone().sub(this.model.root.position).applyQuaternion(invQuat);
    const comp = this.damage.findCompartmentAt(localContact, false);

    // 1. Catastrophic Crushing / Cut-in-Half: Heavy ship (5x+ mass) hitting light ship at speed!
    if (otherMass >= myMass * 5 && relativeSpeed >= 6.5) {
      for (const c of this.damage.compartments) {
        if (c.side !== 'super' && Math.abs(c.sectionIdx - comp.sectionIdx) <= 2) {
          c.breachAreaM2 += 5.5;
          c.waterM3 = c.volumeM3;
        }
      }
      this.damage.crewAlive = Math.max(0, this.damage.crewAlive * 0.25);
      this.triggerSinking(
        `遭大吨位主力舰 ${other.config.nameCn}(${otherMass.toLocaleString()}t) 撞击碾压，龙骨断裂迅速倾覆沉没`,
        'capsize',
        battleTime,
        onLog
      );
      onLog({
        time: battleTime,
        fleet: this.config.fleet,
        severity: 'citadel',
        text: `💥 撞击碾压！${other.config.nameCn}(${otherMass.toLocaleString()}t) 将 ${this.config.nameCn}(${myMass.toLocaleString()}t) 拦腰撞断！`,
      });
      return;
    }

    // 2. General Physical Collision Damage (proportional to relative speed * massShare * sqrt(armorRatio))
    const impactSeverity = (relativeSpeed / 18) * massShare * Math.sqrt(armorRatio);

    // If a 50,000t battleship crushes a 115t torpedo boat, impactSeverity on the BB is ~0.002 -> negligible!
    if (impactSeverity < 0.04) {
      if (otherMass >= 2000) {
        onLog({
          time: battleTime,
          fleet: this.config.fleet,
          severity: 'info',
          text: `⚓ ${this.config.nameCn} 与 ${other.config.nameCn} 发生轻微刮擦，厚重装甲未受实质损伤`,
        });
      }
      return;
    }

    const breachGain = THREE.MathUtils.clamp(impactSeverity * 2.8, 0.15, 4.5);
    comp.breachAreaM2 += breachGain;
    comp.armorIntegrity = Math.max(0.1, comp.armorIntegrity - impactSeverity * 0.4);
    comp.waterM3 = Math.min(comp.volumeM3, comp.waterM3 + comp.volumeM3 * Math.min(0.45, impactSeverity * 0.35));
    this.damage.inflictCrewCasualties(comp, Math.min(0.08, impactSeverity * 0.025));

    // Shock loosens nearby watertight doors
    for (const nbId of Object.keys(comp.doors)) {
      if (Math.random() < Math.min(0.85, impactSeverity)) {
        comp.doors[nbId] = 'damaged';
        const nb = this.damage.compartmentMap.get(nbId);
        if (nb && nb.doors[comp.id]) nb.doors[comp.id] = 'damaged';
      }
    }

    // Momentum loss from collision
    this.speed *= Math.max(0.35, 1 - massShare * 0.6);

    this.damage.recomputeDependencies();
    this.damage.recomputeStability();

    onLog({
      time: battleTime,
      fleet: this.config.fleet,
      severity: 'flood',
      text: `💥 舰船相撞！${this.config.nameCn} ${comp.label} 与 ${other.config.nameCn} 猛烈碰撞，撕开 ${breachGain.toFixed(1)}m² 破口进水！`,
    });
  }

  public triggerSinking(reason: string, mode: SinkMode, battleTime: number, onLog: (entry: BattleLogEntry) => void): void {
    if (this.isSinking()) return;
    this.statusState = 'sinking';
    this.sinkMode = mode;
    this.endReason = reason;
    this.sinkProgress = 0;
    if (Math.abs(this.damage.stability.listAngleDeg) > 3) {
      this.sinkRollDir = Math.sign(this.damage.stability.listAngleDeg);
    }
    if (Math.abs(this.damage.stability.trimAngleDeg) > 1.5) {
      this.sinkPitchDir = Math.sign(this.damage.stability.trimAngleDeg);
    }
    onLog({
      time: battleTime,
      fleet: this.config.fleet,
      severity: 'sink',
      text: `⚓ ${this.config.nameCn} 沉没：${reason}`,
    });
  }

  private updateSinking(
    dt: number,
    battleTime: number,
    getWaveHeight: (x: number, z: number, t: number) => number
  ): void {
    const sinkRate = this.sinkMode === 'detonation' ? 0.13 : this.sinkMode === 'capsize' ? 0.08 : 0.075;
    this.sinkProgress = Math.min(1, this.sinkProgress + dt * sinkRate);
    if (this.sinkProgress >= 1) this.statusState = 'sunk';

    this.speed = Math.max(0, this.speed - dt * 5.0);
    this.velocity.set(Math.sin(this.heading) * this.speed, 0, Math.cos(this.heading) * this.speed);
    this.position.addScaledVector(this.velocity, dt);

    const waveY = getWaveHeight(this.position.x, this.position.z, battleTime);
    const baseDraft = this.damage.stability.extraDraftM;
    const baseList = THREE.MathUtils.degToRad(this.damage.stability.listAngleDeg);
    const baseTrim = THREE.MathUtils.degToRad(this.damage.stability.trimAngleDeg);

    let sinkDepth = baseDraft + Math.pow(this.sinkProgress, 1.5) * 48;
    let roll = baseList;
    let pitch = baseTrim;

    if (this.sinkMode === 'capsize') {
      // Dramatic Capsizing: ship rolls 120°–165° onto its side / keel-up before sliding under!
      const rollEase = 1 - Math.pow(1 - this.sinkProgress, 2.2);
      roll = baseList + this.sinkRollDir * rollEase * 2.45;
      pitch = baseTrim + this.sinkPitchDir * this.sinkProgress * 0.22;
      sinkDepth = baseDraft + Math.pow(Math.max(0, this.sinkProgress - 0.18) / 0.82, 1.6) * 44;
    } else if (this.sinkMode === 'detonation') {
      roll = baseList + this.sinkRollDir * this.sinkProgress * 1.65;
      pitch = baseTrim + this.sinkPitchDir * this.sinkProgress * 0.58;
      sinkDepth = baseDraft + Math.pow(this.sinkProgress, 1.25) * 52;
    } else {
      // Foundering: steep bow or stern plunge!
      roll = baseList + this.sinkRollDir * this.sinkProgress * 0.55;
      pitch = baseTrim + this.sinkPitchDir * Math.pow(this.sinkProgress, 1.2) * 0.68;
    }

    this.model.root.position.set(this.position.x, waveY * 0.35 - sinkDepth, this.position.z);
    this.model.hullGroup.rotation.z = roll;
    this.model.hullGroup.rotation.x = pitch;
    this.model.root.updateMatrixWorld(true);
  }

  public consumeWakeInterval(dt: number): boolean {
    if (this.speed < 4) return false;
    this.wakeEmitAccum += dt;
    if (this.wakeEmitAccum >= 0.14) {
      this.wakeEmitAccum = 0;
      return true;
    }
    return false;
  }

  public consumeSmokeInterval(dt: number): boolean {
    this.smokeEmitAccum += dt;
    if (this.smokeEmitAccum >= 0.16) {
      this.smokeEmitAccum = 0;
      return true;
    }
    return false;
  }
}
