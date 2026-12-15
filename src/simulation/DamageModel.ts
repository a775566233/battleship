import * as THREE from 'three';
import {
  BattleLogEntry,
  CompartmentSide,
  CompartmentState,
  CompartmentZone,
  ShipConfig,
  SinkMode,
  SubsystemState,
  SubsystemType,
  TurretRuntime,
} from '../types';
import { BattleConfig } from '../config/battleConfig';

export interface DerivedSystemMetrics {
  steamOutput: number;       // 0..1
  propulsionOutput: number;  // 0..1
  electricalPower: number;   // 0..1
  pumpPower: number;         // 0..1
  turretPowerFactor: number; // 0.22 (manual) .. 1.0 (electric)
  fcsMode: 'central_radar' | 'central_optical' | 'local_optical';
  fcsDispersionMult: number; // 1.0 .. 2.1
  steeringMode: 'normal' | 'differential_prop' | 'locked';
  steeringFactor: number;    // 0 .. 1
}

export interface StabilityMetrics {
  totalWaterM3: number;
  reserveBuoyancyRatio: number; // 1 = dry, 0 = foundered
  extraDraftM: number;
  listAngleDeg: number;         // + = starboard, - = port
  trimAngleDeg: number;         // + = bow down, - = stern down
  freeSurfacePenalty: number;   // 1.0 = no penalty, >1 = reduced GM
  activeFireCount: number;
  floodedCompartmentCount: number;
}

export interface DamageTickOutcome {
  sunkReason?: string;
  sinkMode?: SinkMode;
  missionKillReason?: string;
  detonatedAt?: THREE.Vector3;
  boilerExplosionAt?: THREE.Vector3;
}

const SECTION_DEFS: Array<{
  name: string;
  zone: CompartmentZone;
  widthScale: number;
}> = [
  { name: '舰首尖舱', zone: 'bow', widthScale: 0.34 },
  { name: '前非装甲舱', zone: 'bow', widthScale: 0.68 },
  { name: '前弹药库段', zone: 'citadel', widthScale: 0.92 },
  { name: '前锅炉舱段', zone: 'citadel', widthScale: 1.00 },
  { name: '后锅炉/中控段', zone: 'citadel', widthScale: 1.00 },
  { name: '轮机/发电舱段', zone: 'citadel', widthScale: 0.96 },
  { name: '后弹药库段', zone: 'citadel', widthScale: 0.88 },
  { name: '后非装甲舱', zone: 'stern', widthScale: 0.64 },
  { name: '舰尾舵机段', zone: 'stern', widthScale: 0.36 },
];

export class ShipDamageModel {
  public readonly shipConfig: ShipConfig;
  public readonly battleConfig: BattleConfig;

  public compartments: CompartmentState[] = [];
  public compartmentMap: Map<string, CompartmentState> = new Map();
  public subsystems: SubsystemState[] = [];
  public subsystemMap: Map<string, SubsystemState> = new Map();

  public crewAlive: number;
  public crewTotal: number;
  public activeDCTeams = 0;
  private effectiveReserveBuoyancyM3: number;

  public metrics: DerivedSystemMetrics = {
    steamOutput: 1,
    propulsionOutput: 1,
    electricalPower: 1,
    pumpPower: 1,
    turretPowerFactor: 1,
    fcsMode: 'central_radar',
    fcsDispersionMult: 1.0,
    steeringMode: 'normal',
    steeringFactor: 1.0,
  };

  public stability: StabilityMetrics = {
    totalWaterM3: 0,
    reserveBuoyancyRatio: 1,
    extraDraftM: 0,
    listAngleDeg: 0,
    trimAngleDeg: 0,
    freeSurfacePenalty: 1,
    activeFireCount: 0,
    floodedCompartmentCount: 0,
  };

  private counterFloodCooldown = 0;
  private loggedFcsDegrade = false;
  private loggedSteeringDegrade = false;
  private loggedBlackout = false;

  constructor(shipConfig: ShipConfig, battleConfig: BattleConfig, turrets: TurretRuntime[]) {
    this.shipConfig = shipConfig;
    this.battleConfig = battleConfig;
    this.crewTotal = shipConfig.crewTotal;
    this.crewAlive = shipConfig.crewTotal;
    this.effectiveReserveBuoyancyM3 = shipConfig.reserveBuoyancyM3;

    this.buildCompartments();
    this.buildSubsystems(turrets);
    this.recomputeDependencies();
  }

  private buildCompartments(): void {
    const len = this.shipConfig.length;
    const halfLen = len * 0.5;
    const secLen = len / SECTION_DEFS.length;
    const halfBeam = this.shipConfig.beam * 0.5;
    const yMin = -this.shipConfig.draft;
    const yMax = this.shipConfig.freeboard;

    const sides: Array<{ side: CompartmentSide; label: string; xFracMin: number; xFracMax: number }> = [
      { side: 'port', label: '左舷', xFracMin: -1.0, xFracMax: -0.36 },
      { side: 'center', label: '中舱', xFracMin: -0.36, xFracMax: 0.36 },
      { side: 'starboard', label: '右舷', xFracMin: 0.36, xFracMax: 1.0 },
    ];

    for (let s = 0; s < SECTION_DEFS.length; s++) {
      const def = SECTION_DEFS[s];
      // Section 0 is Bow (+Z), Section 8 is Stern (-Z)
      const maxZ = halfLen - s * secLen;
      const minZ = maxZ - secLen;
      const localHalfB = halfBeam * def.widthScale;

      for (const sd of sides) {
        const minX = localHalfB * sd.xFracMin;
        const maxX = localHalfB * sd.xFracMax;
        const id = `c_${s}_${sd.side}`;
        const width = maxX - minX;
        const height = yMax - yMin;
        // Realistic internal floodable volume scaled cleanly to ship size
        const minCompVol = Math.max(18, this.shipConfig.reserveBuoyancyM3 / 36);
        const volumeM3 = Math.max(minCompVol, width * height * secLen * 0.52);

        const comp: CompartmentState = {
          id,
          label: `${def.name}(${sd.label})`,
          sectionIdx: s,
          side: sd.side,
          zone: def.zone,
          localBox: { minX, maxX, minY: yMin, maxY: yMax, minZ, maxZ },
          center: new THREE.Vector3((minX + maxX) * 0.5, (yMin + yMax) * 0.5, (minZ + maxZ) * 0.5),
          volumeM3,
          waterM3: 0,
          breachAreaM2: 0,
          armorIntegrity: 1.0,
          fireIntensity: 0,
          temperatureC: 20,
          counterFlooded: false,
          doors: {},
          subsystemIds: [],
          dcTask: 'idle',
        };

        this.compartments.push(comp);
        this.compartmentMap.set(id, comp);
      }
    }

    // Wire up adjacent watertight doors (longitudinal + lateral)
    for (let s = 0; s < SECTION_DEFS.length; s++) {
      const port = this.compartmentMap.get(`c_${s}_port`)!;
      const center = this.compartmentMap.get(`c_${s}_center`)!;
      const stbd = this.compartmentMap.get(`c_${s}_starboard`)!;

      port.doors[center.id] = 'intact';
      center.doors[port.id] = 'intact';
      center.doors[stbd.id] = 'intact';
      stbd.doors[center.id] = 'intact';

      if (s < SECTION_DEFS.length - 1) {
        for (const side of ['port', 'center', 'starboard'] as const) {
          const a = this.compartmentMap.get(`c_${s}_${side}`)!;
          const b = this.compartmentMap.get(`c_${s + 1}_${side}`)!;
          a.doors[b.id] = 'intact';
          b.doors[a.id] = 'intact';
        }
      }
    }

    // Superstructure exposed compartments (non-floodable, house bridge/FCS/radar)
    const superFwd: CompartmentState = {
      id: 'super_fwd',
      label: '前舰桥/主火控室',
      sectionIdx: -1,
      side: 'super',
      zone: 'superstructure',
      localBox: {
        minX: -halfBeam * 0.52,
        maxX: halfBeam * 0.52,
        minY: yMax,
        maxY: yMax + 26,
        minZ: 2,
        maxZ: halfLen * 0.34,
      },
      center: new THREE.Vector3(0, yMax + 11, halfLen * 0.18),
      volumeM3: 900,
      waterM3: 0,
      breachAreaM2: 0,
      armorIntegrity: 1.0,
      fireIntensity: 0,
      temperatureC: 20,
      counterFlooded: false,
      doors: { super_aft: 'intact' },
      subsystemIds: [],
      dcTask: 'idle',
    };

    const superAft: CompartmentState = {
      id: 'super_aft',
      label: '后上层/测距仪',
      sectionIdx: -1,
      side: 'super',
      zone: 'superstructure',
      localBox: {
        minX: -halfBeam * 0.48,
        maxX: halfBeam * 0.48,
        minY: yMax,
        maxY: yMax + 22,
        minZ: -halfLen * 0.34,
        maxZ: 2,
      },
      center: new THREE.Vector3(0, yMax + 9, -halfLen * 0.16),
      volumeM3: 850,
      waterM3: 0,
      breachAreaM2: 0,
      armorIntegrity: 1.0,
      fireIntensity: 0,
      temperatureC: 20,
      counterFlooded: false,
      doors: { super_fwd: 'intact' },
      subsystemIds: [],
      dcTask: 'idle',
    };

    this.compartments.push(superFwd, superAft);
    this.compartmentMap.set(superFwd.id, superFwd);
    this.compartmentMap.set(superAft.id, superAft);

    // Guarantee reserve buoyancy never exceeds 56% of total floodable hull volume
    let totalHullVol = 0;
    for (const c of this.compartments) {
      if (c.side !== 'super') totalHullVol += c.volumeM3;
    }
    this.effectiveReserveBuoyancyM3 = Math.min(
      this.shipConfig.reserveBuoyancyM3,
      totalHullVol * 0.56
    );
  }

  private addSubsystem(
    id: string,
    label: string,
    type: SubsystemType,
    compartmentId: string,
    localOffset?: THREE.Vector3,
    linkedTurretId?: string
  ): void {
    const comp = this.compartmentMap.get(compartmentId);
    if (!comp) return;
    const pos = comp.center.clone();
    if (localOffset) pos.add(localOffset);

    const sub: SubsystemState = {
      id,
      label,
      type,
      compartmentId,
      integrity: 1.0,
      destroyed: false,
      floodedOut: false,
      linkedTurretId,
      localPos: pos,
    };
    this.subsystems.push(sub);
    this.subsystemMap.set(id, sub);
    comp.subsystemIds.push(id);
  }

  private buildSubsystems(turrets: TurretRuntime[]): void {
    const mainTurrets = turrets.filter((t) => t.spec.category === 'main');

    // Boilers (Steam source)
    this.addSubsystem('boiler_fwd', '前锅炉舱', 'boiler', 'c_3_center');
    this.addSubsystem('boiler_aft', '后锅炉舱', 'boiler', 'c_4_center');

    // Turbines (Propulsion, depend on steam)
    this.addSubsystem('turbine_port', '左舷轮机', 'turbine', 'c_5_port');
    this.addSubsystem('turbine_stbd', '右舷轮机', 'turbine', 'c_5_starboard');

    // Electrical Generators (Main steam turbo-gen + Aft backup diesel gen)
    this.addSubsystem('gen_fwd', '主汽轮发电机', 'generator', 'c_3_starboard');
    this.addSubsystem('gen_aft', '后备用发电机', 'generator', 'c_5_center');

    // Central Electric Drainage Pump Room
    this.addSubsystem('pump_main', '主电动排水泵', 'pump', 'c_4_port');

    // Steering Gear
    this.addSubsystem('steering', '舵机舱', 'steering', 'c_8_center');

    // Superstructure Command & Fire Control
    this.addSubsystem('bridge_fcs', '舰桥/主火控', 'bridge_fcs', 'super_fwd', new THREE.Vector3(0, 2, 4));
    this.addSubsystem(
      'radar_director',
      this.shipConfig.era === 'WWI' ? '主光学测距仪' : '主测距仪/雷达',
      'radar_director',
      'super_aft',
      new THREE.Vector3(0, 4, -4)
    );

    // Main Turret Magazines & Hoists (linked 1-to-1 to the 4 main turrets!)
    const magPlacements = [
      { id: 'mag_0', comp: 'c_2_center', off: new THREE.Vector3(0, -1, 7) },
      { id: 'mag_1', comp: 'c_2_center', off: new THREE.Vector3(0, -1, -7) },
      { id: 'mag_2', comp: 'c_6_center', off: new THREE.Vector3(0, -1, 7) },
      { id: 'mag_3', comp: 'c_6_center', off: new THREE.Vector3(0, -1, -7) },
    ];

    mainTurrets.forEach((turret, idx) => {
      const mp = magPlacements[idx];
      if (!mp) return;
      turret.magazineId = mp.id;
      this.addSubsystem(
        mp.id,
        `${turret.spec.label} 弹药库`,
        'magazine',
        mp.comp,
        mp.off,
        turret.spec.id
      );
    });
  }

  public findCompartmentAt(localPt: THREE.Vector3, preferSuperstructure: boolean): CompartmentState {
    if (preferSuperstructure) {
      return localPt.z >= 2
        ? this.compartmentMap.get('super_fwd')!
        : this.compartmentMap.get('super_aft')!;
    }

    // Exact box lookup first
    for (const c of this.compartments) {
      if (c.side === 'super') continue;
      const b = c.localBox;
      if (
        localPt.x >= b.minX &&
        localPt.x <= b.maxX &&
        localPt.z >= b.minZ &&
        localPt.z <= b.maxZ
      ) {
        return c;
      }
    }

    // Nearest hull compartment fallback
    let best = this.compartments[0];
    let bestDistSq = Infinity;
    for (const c of this.compartments) {
      if (c.side === 'super') continue;
      const dSq =
        (c.center.x - localPt.x) ** 2 + (c.center.z - localPt.z) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = c;
      }
    }
    return best;
  }

  public getSubsystem(id: string): SubsystemState | undefined {
    return this.subsystemMap.get(id);
  }

  public getCrewRatio(): number {
    return Math.max(0, this.crewAlive / Math.max(1, this.crewTotal));
  }

  /**
   * Historically realistic crew casualty calculation:
   * - Scales proportionally to the ship's complement (`crewTotal`)
   * - Accounts for compartment evacuation (already flooded/ruined rooms have far fewer sailors left!)
   * - Accounts for remaining crew retreating to armored battle stations as casualties mount
   */
  public inflictCrewCasualties(comp: CompartmentState | null, baseFractionOfCrew: number): void {
    if (this.crewAlive <= 0 || baseFractionOfCrew <= 0) return;
    const scale = this.battleConfig.damageRules.crewCasualtyScale ?? 1.0;

    // Evacuated / ruined compartment attenuation (sailors leave flooded or wrecked compartments!)
    let compOccupancy = 1.0;
    if (comp) {
      const floodRatio = comp.side === 'super' ? 0 : comp.waterM3 / comp.volumeM3;
      if (floodRatio > 0.55 || comp.armorIntegrity < 0.35) {
        compOccupancy = 0.25;
      } else if (floodRatio > 0.25 || comp.armorIntegrity < 0.65) {
        compOccupancy = 0.58;
      }
      // Superstructure stations get progressively evacuated under heavy bombardment
      if (comp.side === 'super' && comp.fireIntensity > 0.3) {
        compOccupancy *= 0.65;
      }
    }

    // Remaining crew concentration factor (0.35..1.0)
    const aliveFactor = 0.35 + 0.65 * this.getCrewRatio();
    const losses = this.crewTotal * baseFractionOfCrew * compOccupancy * aliveFactor * scale;
    this.crewAlive = Math.max(0, this.crewAlive - losses);
  }

  /**
   * Computes Subsystem Dependency Graph:
   * Boilers -> Turbines -> Max Speed
   * Boilers/Generators -> Electrical Power -> Turret Traverse, Bilge Pumps, Radar/FCS
   * Bridge/FCS + Power -> Fire Control accuracy (falls back to Local Optical)
   * Steering + Turbines -> Turning ability (falls back to Propeller Differential)
   */
  public recomputeDependencies(): void {
    const bFwd = this.subsystemMap.get('boiler_fwd')!;
    const bAft = this.subsystemMap.get('boiler_aft')!;
    const tPort = this.subsystemMap.get('turbine_port')!;
    const tStbd = this.subsystemMap.get('turbine_stbd')!;
    const gFwd = this.subsystemMap.get('gen_fwd')!;
    const gAft = this.subsystemMap.get('gen_aft')!;
    const pump = this.subsystemMap.get('pump_main')!;
    const steer = this.subsystemMap.get('steering')!;
    const bridge = this.subsystemMap.get('bridge_fcs')!;
    const radar = this.subsystemMap.get('radar_director')!;

    // Flooded machinery compartments lose operational effectiveness
    const compPenalty = (compId: string) => {
      const c = this.compartmentMap.get(compId);
      if (!c) return 1;
      const floodRatio = c.waterM3 / c.volumeM3;
      return floodRatio > 0.65 ? 0.15 : floodRatio > 0.35 ? 0.6 : 1.0;
    };

    const eff = (s: SubsystemState) => (s.destroyed ? 0 : s.integrity * compPenalty(s.compartmentId));

    const steamOutput = Math.min(1, (eff(bFwd) + eff(bAft)) * 0.58);
    const turbineAvg = (eff(tPort) + eff(tStbd)) * 0.5;
    const propulsionOutput = Math.min(1, turbineAvg * (0.2 + 0.8 * steamOutput));

    // Main generator uses steam; Aft backup generator is independent diesel!
    const mainGenPower = eff(gFwd) * (0.35 + 0.65 * steamOutput);
    const backupGenPower = eff(gAft) * 0.65;
    const electricalPower = Math.min(1, mainGenPower + backupGenPower);

    const pumpPower = electricalPower * (0.35 + 0.65 * eff(pump));
    // Electric traverse scales with power; manual backup hand-crank = 0.22
    const turretPowerFactor = 0.22 + 0.78 * electricalPower;

    // Fire control degradation hierarchy (WWI warships historically had NO fire-control radar!)
    let fcsMode: DerivedSystemMetrics['fcsMode'] = 'local_optical';
    let fcsDispersionMult = 1.95;
    if (!bridge.destroyed && electricalPower >= 0.35) {
      if (this.shipConfig.era === 'WWII' && !radar.destroyed && electricalPower >= 0.55) {
        fcsMode = 'central_radar';
        fcsDispersionMult = 1.0;
      } else {
        fcsMode = 'central_optical';
        fcsDispersionMult = this.shipConfig.era === 'WWI' ? 1.18 : 1.32;
      }
    }

    // Steering degradation hierarchy
    let steeringMode: DerivedSystemMetrics['steeringMode'] = 'normal';
    let steeringFactor = eff(steer);
    if (steer.destroyed || steeringFactor < 0.15) {
      if (propulsionOutput > 0.18 && (eff(tPort) > 0.1 || eff(tStbd) > 0.1)) {
        steeringMode = 'differential_prop';
        steeringFactor = 0.28;
      } else {
        steeringMode = 'locked';
        steeringFactor = 0.04;
      }
    }

    this.metrics = {
      steamOutput,
      propulsionOutput,
      electricalPower,
      pumpPower,
      turretPowerFactor,
      fcsMode,
      fcsDispersionMult,
      steeringMode,
      steeringFactor,
    };
  }

  /**
   * Advances physics of flooding, fire spread, magazine flash-fire risk,
   * finite-resource damage control (NO HP healing!), buoyancy/stability, and mission-kill checks.
   */
  public step(
    dt: number,
    battleTime: number,
    turrets: TurretRuntime[],
    onLog: (entry: BattleLogEntry) => void,
    remainingAircraft = 0
  ): DamageTickOutcome {
    const rules = this.battleConfig.damageRules;
    const outcome: DamageTickOutcome = {};

    if (this.counterFloodCooldown > 0) {
      this.counterFloodCooldown = Math.max(0, this.counterFloodCooldown - dt);
    }

    // 1. Inflow through hull breaches & spread across damaged watertight doors
    for (const c of this.compartments) {
      if (c.side === 'super') continue;

      if (c.breachAreaM2 > 0 && c.waterM3 < c.volumeM3) {
        // Deeper draft slightly increases hydrostatic pressure inflow
        const depthFactor = 1.0 + Math.min(0.6, this.stability.extraDraftM * 0.08);
        const inflow = c.breachAreaM2 * rules.floodRatePerM2 * depthFactor * dt;
        c.waterM3 = Math.min(c.volumeM3, c.waterM3 + inflow);
      }

      // Water suppresses fire inside the same compartment
      const floodRatio = c.waterM3 / c.volumeM3;
      if (floodRatio > 0.35 && c.fireIntensity > 0) {
        c.fireIntensity = Math.max(0, c.fireIntensity - dt * 0.35);
      }

      // ===== SEVERE BOILER FLOODING STEAM EXPLOSION! =====
      // Cold seawater rushing into a hot operating boiler compartment causes a catastrophic steam explosion!
      if (floodRatio >= 0.58) {
        for (const subId of c.subsystemIds) {
          const sub = this.subsystemMap.get(subId);
          if (sub && sub.type === 'boiler' && !sub.destroyed && !sub.boilerExploded && sub.integrity > 0.15) {
            sub.destroyed = true;
            sub.boilerExploded = true;
            sub.integrity = 0;
            c.breachAreaM2 += 2.2;
            c.armorIntegrity = Math.max(0.1, c.armorIntegrity - 0.35);
            this.inflictCrewCasualties(c, 0.038);
            // Blow open adjacent watertight doors!
            for (const nbId of Object.keys(c.doors)) {
              c.doors[nbId] = 'damaged';
              const nb = this.compartmentMap.get(nbId);
              if (nb && nb.doors[c.id]) nb.doors[c.id] = 'damaged';
            }
            outcome.boilerExplosionAt = sub.localPos.clone();
            onLog({
              time: battleTime,
              fleet: this.shipConfig.fleet,
              severity: 'citadel',
              text: `💥 ${this.shipConfig.nameCn} ${sub.label} 进水严重遇高温炉管发生剧烈蒸汽爆炸！破口扩大、水密门震毁！`,
            });
          }
        }
      }
    }

    // Progressive flooding across damaged (unsealed) watertight doors + hydrostatic bulkhead yielding
    for (const c of this.compartments) {
      if (c.side === 'super' || c.waterM3 <= 20) continue;
      const myRatio = c.waterM3 / c.volumeM3;
      for (const [neighborId, doorState] of Object.entries(c.doors)) {
        const nb = this.compartmentMap.get(neighborId);
        if (!nb || nb.side === 'super') continue;
        const nbRatio = nb.waterM3 / nb.volumeM3;

        // Under extreme flooding (buoyancy < 25%) and full head pressure (>88%), bulkheads can yield/leak!
        if (
          doorState !== 'damaged' &&
          myRatio > 0.88 &&
          nbRatio < 0.25 &&
          this.stability.reserveBuoyancyRatio < 0.25 &&
          Math.random() < 0.09 * dt
        ) {
          c.doors[neighborId] = 'damaged';
          if (nb.doors[c.id]) nb.doors[c.id] = 'damaged';
        }

        if (c.doors[neighborId] !== 'damaged') continue;
        if (myRatio > nbRatio + 0.05) {
          const transfer = Math.max(12, Math.min(c.waterM3 * 0.12, (myRatio - nbRatio) * 55)) * dt;
          nb.waterM3 = Math.min(nb.volumeM3, nb.waterM3 + transfer);
        }
      }
    }

    // ===== DECK OVER-TOPPING / DOWN-FLOODING (上甲板漫水倒灌) =====
    // Once reserve buoyancy drops below 20% (deck awash in waves) OR extreme list submerges the deck edge,
    // seawater pours down hatches/ventilators into remaining dry compartments — ship cannot hang forever at 3%!
    const buoy = this.stability.reserveBuoyancyRatio;
    const listEdgeSubmerged = Math.abs(this.stability.listAngleDeg) > this.shipConfig.capsizeAngleDeg * 0.72;
    if (buoy < 0.20 || listEdgeSubmerged) {
      const awashFactor = buoy < 0.20 ? Math.pow((0.20 - buoy) / 0.20, 1.35) : 0;
      const listSide = this.stability.listAngleDeg >= 0 ? 'starboard' : 'port';
      for (const c of this.compartments) {
        if (c.side === 'super' || c.waterM3 >= c.volumeM3) continue;
        let downFloodRate = 0;
        if (awashFactor > 0) {
          // Progressive down-flooding across the awash deck (accelerates sharply near 0% buoyancy)
          downFloodRate += (this.effectiveReserveBuoyancyM3 * 0.0085 * (0.25 + awashFactor * 2.4)) / 27;
        }
        if (listEdgeSubmerged && c.side === listSide) {
          downFloodRate += (this.effectiveReserveBuoyancyM3 * 0.006) / 9;
        }
        if (downFloodRate > 0) {
          c.waterM3 = Math.min(c.volumeM3, c.waterM3 + downFloodRate * dt);
        }
      }
    }

    // 2. Fire thermodynamics, crew casualties, internal subsystem damage, and thermal spread
    for (const c of this.compartments) {
      if (c.fireIntensity > 0.01) {
        c.temperatureC = Math.min(820, c.temperatureC + c.fireIntensity * rules.fireHeatRateCPerSec * dt);
        // Fire slowly grows if unattended
        if (c.dcTask !== 'firefighting') {
          c.fireIntensity = Math.min(1.0, c.fireIntensity + dt * 0.008);
        }
        // Slow, realistic smoke/heat casualties scaled to ship complement (sailors evacuate burning rooms!)
        const casScale = rules.crewCasualtyScale ?? 1.0;
        const fireLossPerSec = this.crewTotal * 0.00032 * c.fireIntensity * casScale;
        this.crewAlive = Math.max(0, this.crewAlive - fireLossPerSec * dt);

        // High heat slowly degrades exposed/internal subsystems (permanent!)
        if (c.temperatureC > 180) {
          for (const subId of c.subsystemIds) {
            const sub = this.subsystemMap.get(subId);
            if (sub && !sub.destroyed && sub.type !== 'magazine') {
              sub.integrity = Math.max(0, sub.integrity - c.fireIntensity * 0.012 * dt);
              if (sub.integrity <= 0.02) {
                sub.integrity = 0;
                sub.destroyed = true;
                onLog({
                  time: battleTime,
                  fleet: this.shipConfig.fleet,
                  severity: 'hit',
                  text: `🔥 ${this.shipConfig.nameCn} ${sub.label} 被大火彻底烧毁！`,
                });
              }
            }
          }
        }

        // Conduct heat to neighboring compartments -> secondary fire spread!
        if (c.temperatureC > rules.fireSpreadTempC) {
          for (const [nbId, doorState] of Object.entries(c.doors)) {
            const nb = this.compartmentMap.get(nbId);
            if (!nb) continue;
            const condFactor = doorState === 'sealed' ? 0.35 : 1.0;
            nb.temperatureC = Math.min(500, nb.temperatureC + (c.temperatureC - nb.temperatureC) * 0.018 * condFactor * dt);
            if (
              nb.fireIntensity <= 0 &&
              nb.temperatureC > rules.fireSpreadTempC &&
              nb.waterM3 / nb.volumeM3 < 0.25 &&
              Math.random() < 0.08 * dt
            ) {
              nb.fireIntensity = 0.35;
              onLog({
                time: battleTime,
                fleet: this.shipConfig.fleet,
                severity: 'fire',
                text: `🔥 ${this.shipConfig.nameCn} 火势蔓延至 ${nb.label}！`,
              });
            }
          }
        }
      } else {
        // Cool slowly toward ambient 20°C
        c.temperatureC = Math.max(20, c.temperatureC - 6.0 * dt);
      }

      // Check Magazine Flash-Fire / Thermal Detonation!
      for (const subId of c.subsystemIds) {
        const sub = this.subsystemMap.get(subId);
        if (
          sub &&
          sub.type === 'magazine' &&
          !sub.destroyed &&
          !sub.floodedOut &&
          c.temperatureC >= rules.magazineDetonationTempC
        ) {
          if (Math.random() < 0.22 * dt) {
            sub.destroyed = true;
            sub.integrity = 0;
            outcome.sunkReason = `${sub.label} 高温闪燃引发弹药库殉爆，舰体断裂沉没`;
            outcome.sinkMode = 'detonation';
            outcome.detonatedAt = sub.localPos.clone();
            onLog({
              time: battleTime,
              fleet: this.shipConfig.fleet,
              severity: 'citadel',
              text: `💥 ${this.shipConfig.nameCn} ${sub.label} 发生高温殉爆！舰体剧烈断裂！`,
            });
            return outcome;
          }
        }
      }
    }

    // 3. Recompute Subsystem Dependency Graph
    this.recomputeDependencies();

    // Log key dependency degradations once
    if (!this.loggedFcsDegrade && this.metrics.fcsMode === 'local_optical') {
      this.loggedFcsDegrade = true;
      onLog({
        time: battleTime,
        fleet: this.shipConfig.fleet,
        severity: 'hit',
        text: `📡 ${this.shipConfig.nameCn} 主火控失效，已切换为各炮塔本地光学测距（散布扩大）`,
      });
    }
    if (!this.loggedSteeringDegrade && this.metrics.steeringMode !== 'normal') {
      this.loggedSteeringDegrade = true;
      onLog({
        time: battleTime,
        fleet: this.shipConfig.fleet,
        severity: 'hit',
        text: `⚙ ${this.shipConfig.nameCn} 舵机损毁，已切换为螺旋桨差速微调转向`,
      });
    }
    if (!this.loggedBlackout && this.metrics.electricalPower < 0.15) {
      this.loggedBlackout = true;
      onLog({
        time: battleTime,
        fleet: this.shipConfig.fleet,
        severity: 'hit',
        text: `⚡ ${this.shipConfig.nameCn} 全舰失电！电动排水泵停机、炮塔降级为人力旋回`,
      });
    }

    // 4. Finite-Resource Realistic Damage Control (Mitigation & Redundancy ONLY, ZERO healing!)
    this.runDamageControl(dt, battleTime, turrets, onLog);

    // 5. Recompute Physical Buoyancy, List, Trim & Free-Surface Effect
    this.recomputeStability();

    // 6. Physical Sinking Checks
    if (this.stability.reserveBuoyancyRatio <= 0) {
      outcome.sunkReason = '进水总量超过储备浮力，干舷淹没沉没';
      outcome.sinkMode = 'founder';
      return outcome;
    }

    if (Math.abs(this.stability.listAngleDeg) >= this.shipConfig.capsizeAngleDeg) {
      const sideText = this.stability.listAngleDeg > 0 ? '右舷' : '左舷';
      outcome.sunkReason = `${sideText}横倾角达 ${Math.abs(this.stability.listAngleDeg).toFixed(1)}° 超过临界稳性角，侧翻倾覆沉没`;
      outcome.sinkMode = 'capsize';
      return outcome;
    }

    // 7. Mission Kill Checks (Combat Ineffective while still afloat!)
    const mainAndTorp = turrets.filter((t) => t.spec.category === 'main' || t.spec.category === 'torpedo');
    const usablePrimary = mainAndTorp.filter((t) => !t.destroyed && !t.ammoLost).length;
    const secTurrets = turrets.filter((t) => t.spec.category === 'secondary');
    const usableSec = secTurrets.filter((t) => !t.destroyed).length;

    if (this.getCrewRatio() < rules.abandonShipCrewRatio) {
      outcome.missionKillReason = `舰员伤亡惨重（存活不足 ${Math.round(rules.abandonShipCrewRatio * 100)}%），下令弃舰（丧失战斗力）`;
      return outcome;
    }

    if (this.shipConfig.category === 'CV') {
      // Carriers are Mission Killed when all aircraft are lost AND self-defense is crippled
      if (remainingAircraft <= 0 && (usableSec <= 2 || this.metrics.propulsionOutput < 0.15)) {
        outcome.missionKillReason = '舰载机联队消耗殆尽且舰体受创，丧失作战能力 (Mission Kill)';
        return outcome;
      }
    } else if (usablePrimary === 0 && (usableSec <= 2 || this.metrics.propulsionOutput < 0.15 || this.metrics.electricalPower < 0.15)) {
      outcome.missionKillReason = '全部主武器永久瘫痪/弹药库注水报废，丧失战斗力 (Mission Kill)';
      return outcome;
    }

    if (
      this.metrics.electricalPower < 0.08 &&
      this.metrics.propulsionOutput < 0.08 &&
      this.stability.activeFireCount >= 4
    ) {
      outcome.missionKillReason = '全舰失电失速且烈火失控，丧失战斗力 (Mission Kill)';
      return outcome;
    }

    return outcome;
  }

  private runDamageControl(
    dt: number,
    battleTime: number,
    turrets: TurretRuntime[],
    onLog: (entry: BattleLogEntry) => void
  ): void {
    const rules = this.battleConfig.damageRules;
    // Clear previous assignments
    for (const c of this.compartments) c.dcTask = 'idle';

    // No ghost DC teams when crew is wiped out or ship is abandoned!
    const crewRatio = this.getCrewRatio();
    if (this.crewAlive < 2 || crewRatio < 0.05) {
      this.activeDCTeams = 0;
      return;
    }

    const maxTeams = Math.max(
      crewRatio >= 0.08 ? 1 : 0,
      Math.round(this.shipConfig.dcTeamCapacity * crewRatio)
    );
    if (maxTeams <= 0) {
      this.activeDCTeams = 0;
      return;
    }

    let teamsLeft = maxTeams;

    // Priority 0 (Emergency Instant Action): Flood overheating magazine before detonation!
    for (const c of this.compartments) {
      if (c.temperatureC < rules.magazineEmergencyFloodTempC) continue;
      for (const subId of c.subsystemIds) {
        const sub = this.subsystemMap.get(subId);
        if (sub && sub.type === 'magazine' && !sub.destroyed && !sub.floodedOut) {
          sub.floodedOut = true;
          sub.integrity = 0;
          c.fireIntensity = 0;
          c.temperatureC = 45;
          c.waterM3 = Math.min(c.volumeM3, c.waterM3 + c.volumeM3 * 0.55);
          c.dcTask = 'flood_magazine';
          // Permanently disable linked main turret ammo!
          const linked = turrets.find((t) => t.spec.id === sub.linkedTurretId);
          if (linked) {
            linked.ammoLost = true;
          }
          onLog({
            time: battleTime,
            fleet: this.shipConfig.fleet,
            severity: 'dcp',
            text: `🛠 ${this.shipConfig.nameCn} 损管紧急对 ${sub.label} 注水防爆（该炮塔弹药永久报废）`,
          });
        }
      }
    }

    // Priority 1: Counter-flooding opposite wing compartment if dangerous list > 11°!
    if (
      teamsLeft > 0 &&
      this.counterFloodCooldown <= 0 &&
      Math.abs(this.stability.listAngleDeg) > 11.5 &&
      this.stability.reserveBuoyancyRatio > 0.28
    ) {
      const oppositeSide: CompartmentSide = this.stability.listAngleDeg > 0 ? 'port' : 'starboard';
      // Find an intact opposite wing compartment with room for counter-flooding
      const candidate = this.compartments.find(
        (c) =>
          c.side === oppositeSide &&
          !c.counterFlooded &&
          c.waterM3 < c.volumeM3 * 0.25 &&
          c.sectionIdx >= 2 &&
          c.sectionIdx <= 6
      );
      if (candidate) {
        candidate.counterFlooded = true;
        candidate.waterM3 = Math.min(candidate.volumeM3, candidate.waterM3 + candidate.volumeM3 * 0.62);
        candidate.dcTask = 'counterflood';
        this.counterFloodCooldown = 14;
        teamsLeft--;
        onLog({
          time: battleTime,
          fleet: this.shipConfig.fleet,
          severity: 'dcp',
          text: `⚖ ${this.shipConfig.nameCn} 损管对 ${candidate.label} 注水配平，抑制横倾防倾覆`,
        });
      }
    }

    // Build prioritized list of compartments needing DC teams
    type Candidate = { comp: CompartmentState; priority: number; task: CompartmentState['dcTask'] };
    const tasks: Candidate[] = [];

    for (const c of this.compartments) {
      if (c.dcTask !== 'idle') continue;

      // Seal damaged doors adjacent to flooded rooms
      const hasDamagedDoor = Object.values(c.doors).some((d) => d === 'damaged');
      if (hasDamagedDoor && c.waterM3 > 50) {
        tasks.push({ comp: c, priority: 95, task: 'sealing' });
        continue;
      }

      // Fight fires (highest priority near magazines/citadel)
      if (c.fireIntensity > 0.02) {
        const hasMag = c.subsystemIds.some((id) => this.subsystemMap.get(id)?.type === 'magazine');
        const prio = (hasMag ? 110 : 80) + c.temperatureC * 0.1;
        tasks.push({ comp: c, priority: prio, task: 'firefighting' });
        continue;
      }

      // Patch breaches (reduces inflow rate, NEVER heals armor!)
      if (c.breachAreaM2 > 0.08 && c.side !== 'super') {
        tasks.push({ comp: c, priority: 85 + c.breachAreaM2 * 10, task: 'patching' });
        continue;
      }

      // Pump water out if breach is mostly patched and we have electrical power
      if (
        c.side !== 'super' &&
        !c.counterFlooded &&
        c.waterM3 > 40 &&
        c.breachAreaM2 <= 0.25 &&
        this.metrics.pumpPower > 0.12
      ) {
        tasks.push({ comp: c, priority: 55 + (c.waterM3 / c.volumeM3) * 20, task: 'pumping' });
      }
    }

    tasks.sort((a, b) => b.priority - a.priority);
    const assigned = tasks.slice(0, teamsLeft);
    this.activeDCTeams = assigned.length + (this.counterFloodCooldown > 13 ? 1 : 0);

    for (const item of assigned) {
      const c = item.comp;
      c.dcTask = item.task;
      if (item.task === 'sealing') {
        // Seal damaged watertight doors
        for (const nbId of Object.keys(c.doors)) {
          if (c.doors[nbId] === 'damaged') {
            c.doors[nbId] = 'sealed';
            const nb = this.compartmentMap.get(nbId);
            if (nb && nb.doors[c.id] === 'damaged') nb.doors[c.id] = 'sealed';
          }
        }
      } else if (item.task === 'firefighting') {
        // Water pressure depends partly on pump/electrical power
        const powerBonus = 0.55 + 0.45 * this.metrics.pumpPower;
        c.fireIntensity = Math.max(0, c.fireIntensity - 0.12 * powerBonus * dt);
        c.temperatureC = Math.max(25, c.temperatureC - 26 * powerBonus * dt);
      } else if (item.task === 'patching') {
        // Patch small/medium breaches down to a residual leak floor (large battle scars stay leaky!)
        const minResidual = c.armorIntegrity < 0.4 ? 0.15 : 0.0;
        c.breachAreaM2 = Math.max(minResidual, c.breachAreaM2 - 0.16 * dt);
      } else if (item.task === 'pumping') {
        const pumpOut = (this.shipConfig.pumpRateM3PerSec / Math.max(1, assigned.length)) * this.metrics.pumpPower * dt;
        c.waterM3 = Math.max(0, c.waterM3 - pumpOut);
      }
    }
  }

  public recomputeStability(): void {
    let totalWaterM3 = 0;
    let lateralMoment = 0;      // waterM3 * x (m^4)
    let longitudinalMoment = 0; // waterM3 * z (m^4)
    let freeSurfaceCount = 0;
    let activeFireCount = 0;
    let floodedCount = 0;

    for (const c of this.compartments) {
      if (c.fireIntensity > 0.05) activeFireCount++;
      if (c.side === 'super') continue;
      if (c.waterM3 > 25) floodedCount++;

      totalWaterM3 += c.waterM3;
      lateralMoment += c.waterM3 * c.center.x;
      longitudinalMoment += c.waterM3 * c.center.z;

      const fill = c.waterM3 / c.volumeM3;
      // Partially flooded compartments create free-surface sloshing instability
      if (fill > 0.12 && fill < 0.88) {
        freeSurfaceCount++;
      }
    }

    const reserveBuoyancyRatio = THREE.MathUtils.clamp(
      1 - totalWaterM3 / this.effectiveReserveBuoyancyM3,
      0,
      1
    );
    const extraDraftM = (1 - reserveBuoyancyRatio) * (this.shipConfig.freeboard * 0.92);

    // Free-surface penalty reduces effective metacentric height GM
    const freeSurfacePenalty = 1.0 + freeSurfaceCount * 0.065;
    // Scale lateral moment to realistic list degrees
    const gmScale = this.shipConfig.beam * 165;
    const rawListDeg = (lateralMoment / gmScale) * freeSurfacePenalty;
    const listAngleDeg = THREE.MathUtils.clamp(rawListDeg, -55, 55);

    const trimScale = this.shipConfig.length * 420;
    const trimAngleDeg = THREE.MathUtils.clamp(longitudinalMoment / trimScale, -16, 16);

    this.stability = {
      totalWaterM3,
      reserveBuoyancyRatio,
      extraDraftM,
      listAngleDeg,
      trimAngleDeg,
      freeSurfacePenalty,
      activeFireCount,
      floodedCompartmentCount: floodedCount,
    };
  }
}
