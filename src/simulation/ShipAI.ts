import * as THREE from 'three';
import { normalizeAngle } from './Ballistics';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import { ShipCategory } from '../types';
import { FleetFormationOrder } from './FleetCommander';
import { IslandObstacle } from '../scene/IslandTerrain';
import { CoastalThreatInfo } from './AmphibiousSystem';
import { UnitControlMode } from './UnitControlState';

export interface HelmCommand {
  targetRudder: number;
  targetThrottle: number;
  tacticalState: string;
}

export interface NeighborShipObstacle {
  id: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  length: number;
  isDisabled: boolean;
}

/**
 * Multi-Ship Fleet Tactical AI:
 * - Follows FleetCommander's Line-of-Battle & Crossing-the-T orders when part of a fleet
 * - Predictive CPA (Closest Point of Approach) anti-collision against ALL floating ships (including stationary mission-killed ships!)
 * - Never flees from combat, never collides, never drifts to infinity
 */
export class ShipNavigationAI {
  private aiConfig: BattleConfig['ai'];
  private category: ShipCategory;
  private preferredSide: 1 | -1;
  private preferredRange: number;
  private basePreferredRange: number;
  private phaseTimer = 0;
  private weavePhase: number;

  constructor(
    aiConfig: BattleConfig['ai'] = DEFAULT_BATTLE_CONFIG.ai,
    category: ShipCategory = 'BB'
  ) {
    this.aiConfig = aiConfig;
    this.category = category;
    this.preferredSide = Math.random() < 0.5 ? 1 : -1;
    this.weavePhase = Math.random() * Math.PI * 2;

    if (category === 'TB') {
      this.basePreferredRange = 300 + Math.random() * 240;
      this.preferredRange = 500;
    } else if (category === 'DD') {
      this.basePreferredRange = 420 + Math.random() * 320;
      this.preferredRange = 740;
    } else if (category === 'CA' || category === 'CL') {
      this.basePreferredRange = 520 + Math.random() * 380;
      this.preferredRange = 940;
    } else {
      const minR = aiConfig.preferredRangeMin;
      const maxR = Math.max(minR + 200, aiConfig.preferredRangeMax);
      this.basePreferredRange = minR + 140 + Math.random() * Math.min(480, maxR - minR - 140);
      this.preferredRange = Math.min(maxR, 1250 + Math.random() * 200);
    }
  }

  public update(
    dt: number,
    battleTime: number,
    selfId: string,
    selfLength: number,
    selfPos: THREE.Vector3,
    selfVel: THREE.Vector3,
    selfHeading: number,
    enemyPos: THREE.Vector3,
    enemyVel: THREE.Vector3,
    buoyancyRatio: number,
    allShips: NeighborShipObstacle[],
    fleetOrder?: FleetFormationOrder,
    islands: IslandObstacle[] = [],
    shoreAssaultContext?: {
      coastalThreat: CoastalThreatInfo;
      mainGunMaxRange: number;
      mainGunCaliberMm: number;
    },
    manualWaypoint?: THREE.Vector3 | null,
    controlMode: UnitControlMode = 'AI_AUTO',
    desiredFinalHeading: number | null = null
  ): HelmCommand {
    this.phaseTimer += dt;
    this.weavePhase += dt * (this.category === 'DD' || this.category === 'TB' ? 0.25 : 0.14);

    const toEnemy = new THREE.Vector3().subVectors(enemyPos, selfPos);
    toEnemy.y = 0;
    const dist = toEnemy.length();
    const bearingToEnemy = Math.atan2(toEnemy.x, toEnemy.z);

    let desiredHeading: number;
    let tacticalState = '舷侧齐射机动';
    let targetThrottle = 0.88;

    const minSafeDist = this.category === 'TB' ? 210 : this.category === 'DD' ? 260 : this.aiConfig.minSafeDistance;
    const maxCombatDist = this.aiConfig.maxCombatDistance;
    const arenaRadius = this.aiConfig.arenaRadius;

    // 1. Base tactical heading: RTS Manual Waypoint (highest priority!) OR Locked Manual Station-Keeping OR Shore Support OR Naval Fleet Battle
    if (manualWaypoint && Number.isFinite(manualWaypoint.x) && Number.isFinite(manualWaypoint.z)) {
      const dx = manualWaypoint.x - selfPos.x;
      const dz = manualWaypoint.z - selfPos.z;
      const wpDist = Math.hypot(dx, dz);
      desiredHeading = wpDist > 1e-4 ? Math.atan2(dx, dz) : selfHeading;
      targetThrottle = wpDist > 260 ? 1.0 : wpDist > 120 ? 0.65 : 0.28;
      tacticalState = desiredFinalHeading !== null ? '列阵航行' : '全速机动';
    } else if (controlMode === 'MANUAL_LOCKED') {
      // Strictly manual station-keeping: hold position, gently turn to desired battle-line heading if specified
      if (desiredFinalHeading !== null && Number.isFinite(desiredFinalHeading)) {
        desiredHeading = desiredFinalHeading;
        const alignErr = Math.abs(normalizeAngle(desiredFinalHeading - selfHeading));
        targetThrottle = alignErr > 0.14 ? 0.16 : 0;
        tacticalState = alignErr > 0.14 ? '列阵航行' : '坚守阵位';
      } else {
        desiredHeading = selfHeading;
        targetThrottle = 0;
        tacticalState = '坚守阵位';
      }
      const headingError = normalizeAngle(desiredHeading - selfHeading);
      const targetRudder = THREE.MathUtils.clamp(headingError * 1.8, -1, 1);
      return {
        targetRudder,
        targetThrottle,
        tacticalState,
      };
    } else if (shoreAssaultContext && shoreAssaultContext.coastalThreat.hasEnemyIsland && shoreAssaultContext.coastalThreat.islandCenter) {
      const ct = shoreAssaultContext.coastalThreat;
      const gunRange = Math.max(600, shoreAssaultContext.mainGunMaxRange);
      const caliberMm = shoreAssaultContext.mainGunCaliberMm;
      const isCarrier = this.category === 'CV';
      const isHeavyOrMediumGunship =
        caliberMm >= 150 || this.category === 'BB' || this.category === 'BC' || this.category === 'CA' || this.category === 'CL';
      const isTorpedoBoat = this.category === 'TB' || gunRange < 1100;

      // Measure directly against the active shore target (enemyPos) so ships ALWAYS bring their guns onto the beach/batteries!
      let desiredTargetDist: number;
      let weaveAmp = 0.12;

      if (isCarrier) {
        desiredTargetDist = ct.activeBatteries > 0
          ? Math.max(ct.maxCoastalRange + 420, 3100)
          : Math.min(gunRange * 0.72, 2650);
        tacticalState = ct.activeBatteries > 0 ? '航母远距起降·航空掩护' : '航母近海航空支援';
      } else if (ct.activeBatteries > 0) {
        if (isHeavyOrMediumGunship) {
          // Ships with 150mm+ guns (BB/BC/CA/CL) actively close inside their gun range to hammer coastal batteries & cover landing!
          const dmgCaution = buoyancyRatio < 0.55 ? 0.80 : 0.68;
          desiredTargetDist = Math.min(gunRange * dmgCaution, 2150);
          tacticalState = buoyancyRatio < 0.55 ? '受损外围压制岸防' : '舰炮压制岸防·掩护登陆';
        } else if (isTorpedoBoat) {
          // Tiny torpedo boats (37mm/torps) stay outside coastal kill zone until shore batteries are knocked out
          desiredTargetDist = Math.max(ct.maxCoastalRange + 350, 2900);
          tacticalState = '确认岸炮火力·外围警戒';
        } else {
          // Destroyers (120-127mm guns): if healthy, weave rapidly at outer ~76% of their OWN gun range to cover beachhead & suppress shore batteries;
          // if damaged by accurate shore fire, fall back cautiously to avoid being sunk!
          if (buoyancyRatio < 0.72) {
            desiredTargetDist = Math.max(ct.maxCoastalRange + 260, 2750);
            tacticalState = '受损规避岸炮·外围损管';
          } else {
            desiredTargetDist = Math.min(gunRange * 0.76, 1650);
            weaveAmp = 0.24;
            tacticalState = '高速机动·护滩压制岸防';
          }
        }
      } else {
        // Coastal batteries confirmed silenced! All surface combatants close in cleanly to support landing troops!
        desiredTargetDist = isHeavyOrMediumGunship
          ? Math.min(gunRange * 0.56, 1650)
          : Math.min(gunRange * 0.64, 1300);
        tacticalState = isHeavyOrMediumGunship ? '岸炮肃清·近岸炮火支援' : '岸炮肃清·抵近掩护登陆';
      }

      const rangeError = THREE.MathUtils.clamp((dist - desiredTargetDist) / 480, -0.72, 0.76);
      const orbitOffset = this.preferredSide * (Math.PI * 0.5 - rangeError * 0.80);
      desiredHeading = normalizeAngle(bearingToEnemy - orbitOffset + Math.sin(this.weavePhase * 1.7) * weaveAmp);
      targetThrottle = Math.abs(dist - desiredTargetDist) > 380 || weaveAmp > 0.2 ? 0.94 : 0.72;
    } else if (fleetOrder) {
      desiredHeading = fleetOrder.desiredHeading;
      targetThrottle = fleetOrder.recommendedThrottle;
      tacticalState = fleetOrder.tacticLabel;

      // Hard anti-separation leash for surface gunships ONLY — NEVER force an Aircraft Carrier to charge into enemy guns!
      const isCarrierStandoff = fleetOrder.role === 'carrier_standoff' || this.category === 'CV';
      if (!isCarrierStandoff && dist > maxCombatDist) {
        const interceptPoint = enemyPos.clone().addScaledVector(enemyVel, 6.0);
        desiredHeading = Math.atan2(interceptPoint.x - selfPos.x, interceptPoint.z - selfPos.z);
        targetThrottle = 1.0;
        tacticalState = '全速追击接敌';
      } else if (dist < minSafeDist) {
        const awayOffset = this.preferredSide * (Math.PI * 0.72);
        desiredHeading = normalizeAngle(bearingToEnemy + awayOffset);
        targetThrottle = 0.96;
        tacticalState = isCarrierStandoff ? '航母近距紧急脱离' : '近距防碰撞转向';
      }
    } else {
      const closeProgress = Math.min(1, battleTime / Math.max(10, this.aiConfig.closeInDurationSec));
      const dynamicRange =
        THREE.MathUtils.lerp(1280, this.basePreferredRange, closeProgress) +
        Math.sin(this.weavePhase) * 120;
      this.preferredRange = THREE.MathUtils.clamp(dynamicRange, this.aiConfig.preferredRangeMin, this.aiConfig.preferredRangeMax);

      const relBearing = normalizeAngle(bearingToEnemy - selfHeading);
      if (Math.abs(relBearing) > 0.35 && this.phaseTimer > 16) {
        this.preferredSide = relBearing >= 0 ? 1 : -1;
        this.phaseTimer = 0;
      }

      if (dist < minSafeDist) {
        desiredHeading = normalizeAngle(bearingToEnemy + this.preferredSide * (Math.PI * 0.72));
        tacticalState = '防碰撞脱离转向';
        targetThrottle = 0.95;
      } else if (dist > maxCombatDist) {
        const interceptPoint = enemyPos.clone().addScaledVector(enemyVel, 6.0);
        desiredHeading = Math.atan2(interceptPoint.x - selfPos.x, interceptPoint.z - selfPos.z);
        tacticalState = '全速追击接敌';
        targetThrottle = 1.0;
      } else {
        const rangeError = THREE.MathUtils.clamp((dist - this.preferredRange) / 420, -0.58, 0.65);
        const broadsideOffset = this.preferredSide * (Math.PI * 0.5 - rangeError * 0.72);
        desiredHeading = normalizeAngle(bearingToEnemy - broadsideOffset + Math.sin(this.weavePhase * 1.7) * 0.14);
        tacticalState = buoyancyRatio < 0.4 ? '背水舷侧对轰' : '标准舷侧对轰';
      }
    }

    // 2. Soft arena boundary leash (keeps fleets inside ocean arena; carriers get an outer operating buffer & steer tangentially!)
    const distFromOrigin = Math.hypot(selfPos.x, selfPos.z);
    const effectiveLimit = this.category === 'CV' ? arenaRadius * 1.15 : arenaRadius;
    if (distFromOrigin > effectiveLimit) {
      const toCenter = Math.atan2(-selfPos.x, -selfPos.z);
      if (this.category === 'CV') {
        const tangentA = normalizeAngle(toCenter + Math.PI * 0.42);
        const tangentB = normalizeAngle(toCenter - Math.PI * 0.42);
        const bearingAwayFromEnemy = normalizeAngle(bearingToEnemy + Math.PI);
        const pickTangent =
          Math.abs(normalizeAngle(tangentA - bearingAwayFromEnemy)) <=
          Math.abs(normalizeAngle(tangentB - bearingAwayFromEnemy))
            ? tangentA
            : tangentB;
        const pull = THREE.MathUtils.clamp((distFromOrigin - effectiveLimit) / 600, 0, 0.88);
        const delta = normalizeAngle(pickTangent - desiredHeading);
        desiredHeading = normalizeAngle(desiredHeading + delta * pull);
      } else {
        const pull = THREE.MathUtils.clamp((distFromOrigin - effectiveLimit) / 550, 0, 0.82);
        const deltaCenter = normalizeAngle(toCenter - desiredHeading);
        desiredHeading = normalizeAngle(desiredHeading + deltaCenter * pull);
      }
    }

    // 2b. Authoritative Island / Coastline Grounding Avoidance (ships orbit offshore & never sail through land!)
    for (const isl of islands) {
      const dx = selfPos.x - isl.x;
      const dz = selfPos.z - isl.z;
      const d = Math.hypot(dx, dz);
      const safeCoast = isl.radius + selfLength * 0.52 + 85;
      if (d < safeCoast) {
        const bearingAway = Math.atan2(dx, dz);
        const tangentA = normalizeAngle(bearingAway + Math.PI * 0.48);
        const tangentB = normalizeAngle(bearingAway - Math.PI * 0.48);
        const diffA = Math.abs(normalizeAngle(tangentA - selfHeading));
        const diffB = Math.abs(normalizeAngle(tangentB - selfHeading));
        desiredHeading = d < safeCoast * 0.82 ? bearingAway : diffA <= diffB ? tangentA : tangentB;
        tacticalState = '沿岸巡航/规避浅滩';
      }
    }

    // 3. AUTHORITATIVE PREDICTIVE ANTI-COLLISION (CPA Lookahead against ALL floating ships including stationary mission-kill ships!)
    let urgentThreat: {
      other: NeighborShipObstacle;
      urgency: number;
      relBearing: number;
      currentDist: number;
      safeSep: number;
    } | null = null;

    for (const other of allShips) {
      if (other.id === selfId) continue;

      const rx = other.position.x - selfPos.x;
      const rz = other.position.z - selfPos.z;
      const currentDist = Math.hypot(rx, rz);
      const safeSep = (selfLength + other.length) * 0.62 + (other.isDisabled ? 130 : 105);

      // Compute Closest Point of Approach (CPA) over the next 9 seconds
      const rvx = other.velocity.x - selfVel.x;
      const rvz = other.velocity.z - selfVel.z;
      const rvSq = rvx * rvx + rvz * rvz;
      let tCpa = 0;
      if (rvSq > 1) {
        tCpa = THREE.MathUtils.clamp(-(rx * rvx + rz * rvz) / rvSq, 0, 9.0);
      }
      const cpaX = rx + rvx * tCpa;
      const cpaZ = rz + rvz * tCpa;
      const cpaDist = Math.hypot(cpaX, cpaZ);

      const minD = Math.min(currentDist, cpaDist);
      if (minD < safeSep) {
        const bearingToOther = Math.atan2(rx, rz);
        const relBearing = normalizeAngle(bearingToOther - selfHeading);
        // Only treat as urgent collision hazard if ahead/abeam OR already dangerously close
        if (Math.abs(relBearing) < Math.PI * 0.68 || currentDist < safeSep * 0.85) {
          const urgency = (safeSep - minD) / safeSep + (currentDist < safeSep * 0.75 ? 0.5 : 0);
          if (!urgentThreat || urgency > urgentThreat.urgency) {
            urgentThreat = { other, urgency, relBearing, currentDist, safeSep };
          }
        }
      }
    }

    if (urgentThreat) {
      const { other, urgency, relBearing, currentDist, safeSep } = urgentThreat;
      // Steer strongly away from the obstacle's side (port if obstacle is to starboard, starboard if to port)
      const evadeTurnDir = relBearing >= 0 ? -1 : 1;
      const bearingAway = Math.atan2(selfPos.x - other.position.x, selfPos.z - other.position.z);

      if (currentDist < safeSep * 0.78) {
        // Immediate hard evasive turn away from hull
        desiredHeading = bearingAway;
      } else {
        // Smooth predictive bypass around the obstacle (especially stationary disabled ships!)
        const evadeHeading = normalizeAngle(selfHeading + evadeTurnDir * Math.min(1.45, 0.65 + urgency * 0.8));
        desiredHeading = evadeHeading;
      }

      // Slow down slightly if obstacle is directly dead ahead to tighten turning radius
      if (Math.abs(relBearing) < 0.45 && currentDist < safeSep * 0.9) {
        targetThrottle = Math.min(targetThrottle, 0.55);
      }
      tacticalState = other.isDisabled ? '规避失能残骸' : '紧急防撞规避';
    }

    const headingError = normalizeAngle(desiredHeading - selfHeading);
    const targetRudder = THREE.MathUtils.clamp(headingError * 2.1, -1, 1);

    return {
      targetRudder,
      targetThrottle,
      tacticalState,
    };
  }
}
