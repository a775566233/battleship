import * as THREE from 'three';
import { FleetSide } from '../types';
import { Battleship } from './Battleship';
import { normalizeAngle } from './Ballistics';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';

export interface FleetFormationOrder {
  role: 'flagship' | 'line_follower' | 'escort_screen' | 'carrier_standoff';
  /** Desired world waypoint for flagship (T-crossing point) or line follower (slot astern of leader) */
  waypoint: THREE.Vector3;
  /** Desired heading for smooth alignment */
  desiredHeading: number;
  /** Recommended throttle (0.25..1.0) for column speed-matching */
  recommendedThrottle: number;
  /** Human-readable tactic label */
  tacticLabel: string;
}

export interface FleetTacticState {
  fleet: FleetSide;
  flagshipId: string | null;
  tacticSummary: string;
  isCrossingT: boolean;
  orders: Map<string, FleetFormationOrder>;
}

/**
 * Computes Line-of-Battle (单纵阵战列线) formation orders and Crossing-the-T (抢 T 头) maneuvers
 * for a fleet against the opposing fleet.
 */
export class FleetCommander {
  private fleet: FleetSide;
  private aiConfig: BattleConfig['ai'];
  private crossSide: 1 | -1;
  private tCrossAnnouncedCooldown = 0;

  constructor(fleet: FleetSide, aiConfig: BattleConfig['ai'] = DEFAULT_BATTLE_CONFIG.ai) {
    this.fleet = fleet;
    this.aiConfig = aiConfig;
    this.crossSide = fleet === 'teamA' ? 1 : -1;
  }

  public computeOrders(
    dt: number,
    battleTime: number,
    ownShips: Battleship[],
    enemyShips: Battleship[],
    onTCrossAchieved?: (fleetName: string) => void
  ): FleetTacticState {
    if (this.tCrossAnnouncedCooldown > 0) {
      this.tCrossAnnouncedCooldown = Math.max(0, this.tCrossAnnouncedCooldown - dt);
    }

    const orders = new Map<string, FleetFormationOrder>();

    // Separate operational heavy line ships (BB/BC/CA/CL), carriers (CV), and fast escorts (DD/TB)
    const activeOwn = ownShips.filter((s) => s.statusState === 'combat');
    const carriers = activeOwn.filter((s) => s.config.category === 'CV');
    const lineShips = activeOwn.filter(
      (s) =>
        s.config.category === 'BB' ||
        s.config.category === 'BC' ||
        s.config.category === 'CA' ||
        s.config.category === 'CL'
    );
    const escorts = activeOwn.filter(
      (s) => s.config.category === 'DD' || s.config.category === 'TB'
    );

    const effectiveLine = lineShips.length > 0 ? lineShips : escorts.length > 0 ? escorts : carriers;
    const flagship = effectiveLine[0] ?? null;

    // Compute enemy fleet center, lead ship (van), and average heading
    const floatingEnemies = enemyShips.filter((s) => !s.isSinking());
    const combatEnemies = floatingEnemies.filter((s) => s.statusState === 'combat');
    const enemyRefList = combatEnemies.length > 0 ? combatEnemies : floatingEnemies;

    if (!flagship || enemyRefList.length === 0) {
      return {
        fleet: this.fleet,
        flagshipId: flagship?.config.id ?? null,
        tacticSummary: '待命',
        isCrossingT: false,
        orders,
      };
    }

    const enemyCenter = new THREE.Vector3();
    let avgSin = 0;
    let avgCos = 0;
    let avgEnemySpeed = 0;
    for (const e of enemyRefList) {
      enemyCenter.add(e.position);
      avgSin += Math.sin(e.heading);
      avgCos += Math.cos(e.heading);
      avgEnemySpeed += e.speed;
    }
    enemyCenter.divideScalar(enemyRefList.length);
    avgEnemySpeed /= enemyRefList.length;
    const enemyHeading = Math.atan2(avgSin, avgCos);
    const enemyFwd = new THREE.Vector3(Math.sin(enemyHeading), 0, Math.cos(enemyHeading));
    const enemyRight = new THREE.Vector3(enemyFwd.z, 0, -enemyFwd.x);

    // Find enemy's van (front-most ship along enemyHeading)
    let enemyVan = enemyRefList[0];
    let maxProj = -Infinity;
    for (const e of enemyRefList) {
      const proj = e.position.clone().sub(enemyCenter).dot(enemyFwd);
      if (proj > maxProj) {
        maxProj = proj;
        enemyVan = e;
      }
    }

    // ===== 1. FLAGSHIP: CROSSING THE T (抢 T 头) & COUNTER-T LOGIC =====
    const toEnemyCenter = new THREE.Vector3().subVectors(enemyCenter, flagship.position);
    const distToEnemy = toEnemyCenter.length();

    // Check if enemy is currently crossing OUR T (enemy center is ahead of our flagship's bow!)
    const ourFwd = new THREE.Vector3(Math.sin(flagship.heading), 0, Math.cos(flagship.heading));
    const enemyAheadDot = toEnemyCenter.clone().normalize().dot(ourFwd);
    const maxEng = this.aiConfig.maxCombatDistance;
    const beingCrossed = enemyAheadDot > 0.72 && distToEnemy < maxEng * 0.85;

    // Check if WE are currently crossing the enemy's T!
    const vanToUs = new THREE.Vector3().subVectors(flagship.position, enemyVan.position);
    const aheadOfEnemyVan = vanToUs.clone().normalize().dot(enemyFwd);
    const headingCrossAngle = Math.abs(Math.sin(flagship.heading - enemyHeading));
    const isCrossingT = aheadOfEnemyVan > 0.58 && headingCrossAngle > 0.65 && distToEnemy < maxEng * 0.92;

    if (isCrossingT && this.tCrossAnnouncedCooldown <= 0 && onTCrossAchieved) {
      this.tCrossAnnouncedCooldown = 35;
      onTCrossAchieved(this.fleet === 'teamA' ? '红方舰队' : '蓝方舰队');
    }

    // Compute the T-crossing intercept point ahead of the enemy van!
    const leadAdvance = Math.max(580, Math.min(1150, avgEnemySpeed * 22 + 480));
    const lateralOffset = Math.max(550, this.aiConfig.preferredRangeMin * 0.85) + Math.sin(battleTime * 0.08) * 140;
    const tPoint = enemyVan.position
      .clone()
      .addScaledVector(enemyFwd, leadAdvance)
      .addScaledVector(enemyRight, this.crossSide * lateralOffset);

    let flagshipHeading: number;
    let flagshipWaypoint: THREE.Vector3;
    let tacticSummary: string;

    if (distToEnemy > maxEng * 0.95) {
      // Close in at an oblique angle toward the enemy van
      flagshipWaypoint = tPoint;
      flagshipHeading = Math.atan2(tPoint.x - flagship.position.x, tPoint.z - flagship.position.z);
      tacticSummary = '战列线接敌逼近';
    } else if (beingCrossed) {
      // Counter-T maneuver: turn parallel to enemy's broadside to deny their T-cross!
      const parallelA = enemyHeading;
      const parallelB = normalizeAngle(enemyHeading + Math.PI);
      const diffA = Math.abs(normalizeAngle(parallelA - flagship.heading));
      const diffB = Math.abs(normalizeAngle(parallelB - flagship.heading));
      flagshipHeading = diffA <= diffB ? parallelA : parallelB;
      flagshipWaypoint = flagship.position
        .clone()
        .add(new THREE.Vector3(Math.sin(flagshipHeading) * 600, 0, Math.cos(flagshipHeading) * 600));
      tacticSummary = '战列线防被抢T转向';
    } else if (isCrossingT) {
      // Hold perpendicular broadside across enemy bow!
      const perpA = normalizeAngle(enemyHeading + Math.PI / 2);
      const perpB = normalizeAngle(enemyHeading - Math.PI / 2);
      const diffA = Math.abs(normalizeAngle(perpA - flagship.heading));
      const diffB = Math.abs(normalizeAngle(perpB - flagship.heading));
      flagshipHeading = diffA <= diffB ? perpA : perpB;
      flagshipWaypoint = flagship.position
        .clone()
        .add(new THREE.Vector3(Math.sin(flagshipHeading) * 550, 0, Math.cos(flagshipHeading) * 550));
      tacticSummary = '战列线 T 字有利齐射!';
    } else {
      // Actively maneuver to cross the enemy's T!
      // If we are far past the enemy van already, flip crossSide to loop cleanly across their bow
      const distToT = flagship.position.distanceTo(tPoint);
      if (distToT < 260) {
        this.crossSide = (this.crossSide * -1) as 1 | -1;
      }
      flagshipWaypoint = tPoint;
      flagshipHeading = Math.atan2(tPoint.x - flagship.position.x, tPoint.z - flagship.position.z);
      tacticSummary = '战列线抢 T 头机动';
    }

    // Match battle line speed to the slowest healthy heavy ship in the line (capped at 0.88) so the column stays tight!
    let lineMaxSpeed = flagship.config.maxSpeedUnits;
    for (const s of effectiveLine) {
      const cap = s.config.maxSpeedUnits * Math.max(0.45, s.damage.metrics.propulsionOutput);
      if (cap < lineMaxSpeed) lineMaxSpeed = cap;
    }
    const flagshipThrottle = THREE.MathUtils.clamp(
      (lineMaxSpeed / Math.max(1, flagship.config.maxSpeedUnits)) * 0.9,
      0.55,
      0.94
    );

    orders.set(flagship.config.id, {
      role: 'flagship',
      waypoint: flagshipWaypoint,
      desiredHeading: flagshipHeading,
      recommendedThrottle: flagshipThrottle,
      tacticLabel: tacticSummary,
    });

    // ===== 2. LINE FOLLOWERS: FOLLOW IN WAKE IN SINGLE-COLUMN BATTLE LINE =====
    for (let i = 1; i < effectiveLine.length; i++) {
      const ship = effectiveLine[i];
      const leader = effectiveLine[i - 1];

      // Target slot directly astern of the ship ahead in the column
      const columnSpacing = (leader.config.length + ship.config.length) * 0.5 + 150;
      const leaderFwd = new THREE.Vector3(Math.sin(leader.heading), 0, Math.cos(leader.heading));
      const slotPos = leader.position.clone().addScaledVector(leaderFwd, -columnSpacing);

      const toSlot = new THREE.Vector3().subVectors(slotPos, ship.position);
      const distToSlot = toSlot.length();

      // Blend heading toward slot when far, or match leader's heading when close in column
      const slotBearing = Math.atan2(toSlot.x, toSlot.z);
      const desiredHeading =
        distToSlot > 90 ? slotBearing : leader.heading;

      // Automatic column speed matching: slow down if creeping up on leader, speed up if lagging behind!
      const distToLeader = ship.position.distanceTo(leader.position);
      let throttle = flagshipThrottle;
      if (distToLeader < columnSpacing * 0.82) {
        throttle = 0.42;
      } else if (distToLeader < columnSpacing * 0.96) {
        throttle = flagshipThrottle * 0.78;
      } else if (distToLeader > columnSpacing * 1.25) {
        throttle = 1.0;
      }

      orders.set(ship.config.id, {
        role: 'line_follower',
        waypoint: slotPos,
        desiredHeading,
        recommendedThrottle: throttle,
        tacticLabel: isCrossingT ? '战列线 T 字齐射' : '战列线跟航齐射',
      });
    }

    // ===== 3. ESCORT SCREEN (DD / TB): FLANKING TORPEDO ATTACK RUNS =====
    escorts.forEach((escort, idx) => {
      const side = idx % 2 === 0 ? 1 : -1;
      const attackPt = enemyCenter
        .clone()
        .addScaledVector(enemyFwd, 220)
        .addScaledVector(enemyRight, side * (420 + idx * 90));
      const desiredHeading = Math.atan2(
        attackPt.x - escort.position.x,
        attackPt.z - escort.position.z
      );
      orders.set(escort.config.id, {
        role: 'escort_screen',
        waypoint: attackPt,
        desiredHeading,
        recommendedThrottle: 0.98,
        tacticLabel: '侧翼高速雷击突击',
      });
    });

    // ===== 4. AIRCRAFT CARRIERS (CV): STANDOFF AIR OPERATIONS POSITIONING =====
    const baseStandoff = this.aiConfig.carrierStandoffRange ?? 2550;
    carriers.forEach((cv, idx) => {
      const toEnemy = new THREE.Vector3().subVectors(enemyCenter, cv.position);
      const dist = toEnemy.length();
      const bearing = Math.atan2(toEnemy.x, toEnemy.z);
      const preferredStandoff = baseStandoff + idx * 240;
      const err = THREE.MathUtils.clamp((dist - preferredStandoff) / 560, -0.68, 0.68);
      // Orbit smoothly at configurable standoff range (never flees off map, stays in air strike range!)
      const desiredHeading = normalizeAngle(bearing - this.crossSide * (Math.PI * 0.5 - err * 0.72));
      orders.set(cv.config.id, {
        role: 'carrier_standoff',
        waypoint: cv.position
          .clone()
          .add(new THREE.Vector3(Math.sin(desiredHeading) * 400, 0, Math.cos(desiredHeading) * 400)),
        desiredHeading,
        recommendedThrottle: 0.82,
        tacticLabel: cv.flightDeckBlocked ? '甲板起火·规避抢修' : '航母防区外放飞作业',
      });
    });

    return {
      fleet: this.fleet,
      flagshipId: flagship.config.id,
      tacticSummary: lineShips.length === 0 && carriers.length > 0 ? '航母航空打击阵位' : tacticSummary,
      isCrossingT,
      orders,
    };
  }
}
