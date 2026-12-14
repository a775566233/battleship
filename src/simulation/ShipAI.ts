import * as THREE from 'three';
import { normalizeAngle } from './Ballistics';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import { ShipCategory } from '../types';
import { FleetFormationOrder } from './FleetCommander';
import { IslandObstacle } from '../scene/IslandTerrain';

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
    islands: IslandObstacle[] = []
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

    // 1. Base tactical heading: Fleet Line-of-Battle / Crossing-the-T order OR solo broadside duel
    if (fleetOrder) {
      desiredHeading = fleetOrder.desiredHeading;
      targetThrottle = fleetOrder.recommendedThrottle;
      tacticalState = fleetOrder.tacticLabel;

      // Hard anti-separation leash even in formation
      if (dist > maxCombatDist) {
        const interceptPoint = enemyPos.clone().addScaledVector(enemyVel, 6.0);
        desiredHeading = Math.atan2(interceptPoint.x - selfPos.x, interceptPoint.z - selfPos.z);
        targetThrottle = 1.0;
        tacticalState = '全速追击接敌';
      } else if (dist < minSafeDist) {
        const awayOffset = this.preferredSide * (Math.PI * 0.72);
        desiredHeading = normalizeAngle(bearingToEnemy + awayOffset);
        targetThrottle = 0.94;
        tacticalState = '近距防碰撞转向';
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

    // 2. Soft arena boundary leash (keeps fleets inside ocean arena)
    const distFromOrigin = Math.hypot(selfPos.x, selfPos.z);
    if (distFromOrigin > arenaRadius) {
      const toCenter = Math.atan2(-selfPos.x, -selfPos.z);
      const pull = THREE.MathUtils.clamp((distFromOrigin - arenaRadius) / 550, 0, 0.82);
      const deltaCenter = normalizeAngle(toCenter - desiredHeading);
      desiredHeading = normalizeAngle(desiredHeading + deltaCenter * pull);
    }

    // 2b. Authoritative Island / Coastline Grounding Avoidance (ships orbit offshore & never sail through land!)
    for (const isl of islands) {
      const dx = selfPos.x - isl.x;
      const dz = selfPos.z - isl.z;
      const d = Math.hypot(dx, dz);
      const safeCoast = isl.radius + selfLength * 0.65 + 140;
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
