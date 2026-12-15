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

    // ===== 4. AIRCRAFT CARRIERS (CV): THREAT-AWARE STANDOFF & HEAVY-GUN EVASION =====
    const baseStandoff = this.aiConfig.carrierStandoffRange ?? 3750;
    const arenaRadius = this.aiConfig.arenaRadius ?? 4600;

    // Friendly surface screen centroid (BB/BC/CA/CL) so carriers shelter behind friendly battle line when available
    const friendlyLineCenter = new THREE.Vector3();
    if (lineShips.length > 0) {
      for (const s of lineShips) friendlyLineCenter.add(s.position);
      friendlyLineCenter.divideScalar(lineShips.length);
    }

    carriers.forEach((cv, idx) => {
      const strikeRange = cv.config.airWing?.strikeRange ?? 3800;
      const hasStrikePlanes = cv.aircraftReserve > 0;

      // Evaluate every active enemy surface combatant's real gun threat against this carrier!
      let worstGunThreat: Battleship | null = null;
      let worstThreatMargin = Infinity; // negative = inside enemy main gun range!
      let worstThreatGunRange = 0;
      let nearestEnemy: Battleship = enemyRefList[0];
      let nearestEnemyDist = Infinity;

      for (const e of enemyRefList) {
        const d = cv.position.distanceTo(e.position);
        if (d < nearestEnemyDist) {
          nearestEnemyDist = d;
          nearestEnemy = e;
        }
        const isSurfaceGunship =
          e.config.category === 'BB' ||
          e.config.category === 'BC' ||
          e.config.category === 'CA' ||
          e.config.category === 'CL';
        const isFastRaider = e.config.category === 'DD' || e.config.category === 'TB';
        if (!isSurfaceGunship && !isFastRaider) continue;

        const eGunRange = e.getMainGunCapability().maxRange;
        // Heavy gunships threaten out to full main gun range; fast raiders threaten inside ~2100m
        const dangerRange = isSurfaceGunship ? Math.max(2200, eGunRange) : Math.max(1550, eGunRange);
        const margin = d - dangerRange;
        if (margin < worstThreatMargin) {
          worstThreatMargin = margin;
          worstGunThreat = e;
          worstThreatGunRange = dangerRange;
        }
      }

      const toEnemyCenter = new THREE.Vector3().subVectors(enemyCenter, cv.position);
      const distCenter = toEnemyCenter.length();
      const bearingCenter = Math.atan2(toEnemyCenter.x, toEnemyCenter.z);

      const threatShip = worstGunThreat ?? nearestEnemy;
      const distToThreat = cv.position.distanceTo(threatShip.position);
      // Predict closing speed so carrier starts turning away BEFORE slow turn inertia lets enemy BB enter gun range!
      const toThreatDir = new THREE.Vector3().subVectors(threatShip.position, cv.position).setY(0).normalize();
      const relVelTowardThreat = new THREE.Vector3().subVectors(cv.velocity, threatShip.velocity).dot(toThreatDir);
      const closingLead = Math.max(0, relVelTowardThreat) * 14;

      // Ideal carrier operating distance: comfortably outside enemy big-gun range, yet inside own air wing strike range!
      const extraBuffer = cv.flightDeckBlocked || !hasStrikePlanes ? 900 : 520;
      const gunSafeDist = worstGunThreat ? worstThreatGunRange + extraBuffer : baseStandoff;
      const maxOpsRange = hasStrikePlanes && !cv.flightDeckBlocked
        ? Math.max(gunSafeDist, strikeRange * 0.92)
        : Math.max(gunSafeDist, baseStandoff + 700);
      const preferredStandoff = Math.min(
        maxOpsRange,
        Math.max(baseStandoff, gunSafeDist) + idx * 240
      );

      let desiredHeading: number;
      let recommendedThrottle = 0.86;
      let tacticLabel = cv.flightDeckBlocked ? '甲板起火·全速规避抢修' : '航母防区外放飞作业';

      const insideDangerZone =
        (worstGunThreat !== null && distToThreat < worstThreatGunRange + 360 + closingLead) ||
        (nearestEnemy.config.category !== 'CV' && nearestEnemyDist < 2200);

      if (insideDangerZone) {
        // ACTIVE EVASION: Turn sharply away from approaching heavy gunship at flank speed!
        const awayX = cv.position.x - threatShip.position.x;
        const awayZ = cv.position.z - threatShip.position.z;
        const awayBearing = Math.atan2(awayX, awayZ);

        // Only curve along arena boundary when genuinely close to the edge (0.90+), using a gentle arc so pursuers can't cut inside!
        const distOrigin = Math.hypot(cv.position.x, cv.position.z);
        if (distOrigin > arenaRadius * 0.90) {
          const toOrigin = Math.atan2(-cv.position.x, -cv.position.z);
          const edgeRatio = THREE.MathUtils.clamp((distOrigin - arenaRadius * 0.90) / (arenaRadius * 0.25), 0, 1);
          const curveAngle = THREE.MathUtils.lerp(0.22 * Math.PI, 0.36 * Math.PI, edgeRatio);
          const tangA = normalizeAngle(awayBearing + curveAngle);
          const tangB = normalizeAngle(awayBearing - curveAngle);
          const scoreHeading = (h: number) => {
            const diffCenter = Math.abs(normalizeAngle(h - toOrigin));
            let s = -diffCenter;
            if (lineShips.length > 0) {
              const toLine = Math.atan2(
                friendlyLineCenter.x - cv.position.x,
                friendlyLineCenter.z - cv.position.z
              );
              s -= Math.abs(normalizeAngle(h - toLine)) * 0.35;
            }
            return s;
          };
          desiredHeading = scoreHeading(tangA) >= scoreHeading(tangB) ? tangA : tangB;
          tacticLabel = '航母高速绕航·规避主炮射程';
        } else {
          // Run cleanly away from enemy gunfire (sheltering behind friendly battle line if present)
          let evadeHeading = awayBearing;
          if (lineShips.length > 0) {
            const enemyToLine = new THREE.Vector3().subVectors(friendlyLineCenter, threatShip.position).setY(0);
            if (enemyToLine.lengthSq() > 1) {
              enemyToLine.normalize();
              const shelterPt = friendlyLineCenter.clone().addScaledVector(enemyToLine, 1400);
              const toShelter = Math.atan2(shelterPt.x - cv.position.x, shelterPt.z - cv.position.z);
              const delta = normalizeAngle(toShelter - awayBearing);
              if (Math.abs(delta) < Math.PI * 0.42) {
                evadeHeading = normalizeAngle(awayBearing + delta * 0.32);
              }
            }
          }
          desiredHeading = normalizeAngle(evadeHeading + Math.sin(battleTime * 0.16 + idx) * 0.08);
          tacticLabel =
            worstGunThreat && distToThreat < worstThreatGunRange
              ? '紧急脱离敌舰主炮火力!'
              : '航母全速拉距·规避炮战';
        }
        recommendedThrottle = 1.0;
      } else if (hasStrikePlanes && !cv.flightDeckBlocked && nearestEnemyDist > strikeRange * 0.93) {
        // Beyond own air-wing strike range: cautiously close on an oblique angle just enough to launch waves
        const closeOffset = this.crossSide * 0.42;
        desiredHeading = normalizeAngle(bearingCenter - closeOffset);
        recommendedThrottle = 0.88;
        tacticLabel = '航母机动至放飞射程';
      } else {
        // Golden Standoff Zone: orbit safely outside enemy main guns while launching air strikes!
        const refDist = worstGunThreat ? distToThreat : distCenter;
        const refBearing = worstGunThreat
          ? Math.atan2(threatShip.position.x - cv.position.x, threatShip.position.z - cv.position.z)
          : bearingCenter;
        const err = THREE.MathUtils.clamp((refDist - preferredStandoff) / 520, -0.85, 0.48);
        desiredHeading = normalizeAngle(refBearing - this.crossSide * (Math.PI * 0.5 - err * 0.78));
        recommendedThrottle = err < -0.15 ? 0.96 : 0.80;
        tacticLabel = cv.flightDeckBlocked
          ? '甲板起火·防区外抢修'
          : !hasStrikePlanes
          ? '机库耗尽·远距机动避战'
          : '航母防区外放飞作业';
      }

      orders.set(cv.config.id, {
        role: 'carrier_standoff',
        waypoint: cv.position
          .clone()
          .add(new THREE.Vector3(Math.sin(desiredHeading) * 450, 0, Math.cos(desiredHeading) * 450)),
        desiredHeading,
        recommendedThrottle,
        tacticLabel,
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
