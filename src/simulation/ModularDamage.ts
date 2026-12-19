import * as THREE from 'three';
import { AircraftAirframeSpec, AircraftHitContext } from '../types';

export interface ModuleStatusPill {
  name: string;
  integrity: number; // 0..1
  onFire?: boolean;
  destroyed?: boolean;
  label?: string;
}

// =========================================================================
// 1. AIRCRAFT MODULAR DAMAGE MODEL (Zero-HP, Per-Model Toughness & Twin-Engine Redundancy!)
// =========================================================================
export interface AircraftDamageState {
  engineCount: 1 | 2;
  /** Combined effective engine output (0..1); equals leftEngine for single-engine, avg(left,right) for twin-engine */
  engine: number;
  leftEngine: number;  // 0..1 (for twin-engine aircraft, independent port engine)
  rightEngine: number; // 0..1 (for twin-engine aircraft, independent starboard engine)
  leftWing: number;    // 0..1 -> roll stability; <=0.05 snaps off!
  rightWing: number;   // 0..1 -> roll stability; <=0.05 snaps off!
  tail: number;        // 0..1 -> pitch/yaw authority
  fuelTank: number;    // 0..1 -> fire risk
  fuelFire: boolean;
  pilotAlive: boolean;
  armament: number;    // 0..1 -> guns/ordnance release
  snappedWing: 'none' | 'left' | 'right';
  fatalReason: string | null;
  // Historical per-model physical protection multipliers
  structuralToughness: number;
  fuelFireRiskMult: number;
  pilotArmorRating: number;
}

export function createAircraftDamage(airframe?: AircraftAirframeSpec): AircraftDamageState {
  return {
    engineCount: airframe?.engineCount ?? 1,
    engine: 1,
    leftEngine: 1,
    rightEngine: 1,
    leftWing: 1,
    rightWing: 1,
    tail: 1,
    fuelTank: 1,
    fuelFire: false,
    pilotAlive: true,
    armament: 1,
    snappedWing: 'none',
    fatalReason: null,
    structuralToughness: airframe?.structuralToughness ?? 1.0,
    fuelFireRiskMult: airframe?.fuelFireRiskMult ?? 1.0,
    pilotArmorRating: airframe?.pilotArmorRating ?? 1.0,
  };
}

export function applyAircraftModularHit(
  st: AircraftDamageState,
  dmg: number,
  isShrapnel: boolean,
  hitContext: AircraftHitContext = 'flak_below'
): { hitPartCn: string; fatalReason: string | null; wingSnapped: 'none' | 'left' | 'right'; ignited: boolean } {
  // Convert blast/cannon energy into physical module structural damage scaled by real historical airframe toughness!
  // Sturdy B-25 (1.62) / TBF (1.38) / F6F (1.32) shrug off light hits; lightweight A6M2 Zero (0.74) snaps & ignites easily!
  const toughness = Math.max(0.5, st.structuralToughness || 1.0);
  const impact = THREE.MathUtils.clamp(dmg / (84 * toughness), 0.05, 1.35);
  let hitPartCn = '机身蒙皮';
  let ignited = false;
  let wingSnapped: 'none' | 'left' | 'right' = 'none';

  // Directional & weapon-aware hit-part probability weights:
  // [engine, leftWing, rightWing, fuelTank, tail, armament, cockpit]
  const weights: Record<AircraftHitContext, [number, number, number, number, number, number, number]> = {
    rear_pursuit: [0.09, 0.16, 0.16, 0.19, 0.25, 0.07, 0.08], // Tail-chase: tail/control surfaces, wings & fuel tanks!
    head_on: [0.34, 0.11, 0.11, 0.10, 0.04, 0.14, 0.16],      // Head-on pass: engine/prop, cockpit windshield & wing guns!
    flak_below: [0.16, 0.20, 0.20, 0.24, 0.12, 0.04, 0.04],   // AA shrapnel from below: belly fuel tanks, wings & underside!
    defensive_gun: [0.30, 0.12, 0.12, 0.22, 0.05, 0.06, 0.13],// Bomber rear gunner hitting chasing fighter nose/radiator/cockpit!
    side_beam: [0.18, 0.22, 0.22, 0.18, 0.11, 0.04, 0.05],    // Deflection beam shot: wings, fuel & fuselage!
  };
  const w = weights[hitContext];
  const pickPart = (): 'engine' | 'leftWing' | 'rightWing' | 'fuelTank' | 'tail' | 'armament' | 'cockpit' => {
    let r = Math.random();
    if ((r -= w[0]) < 0) return 'engine';
    if ((r -= w[1]) < 0) return 'leftWing';
    if ((r -= w[2]) < 0) return 'rightWing';
    if ((r -= w[3]) < 0) return 'fuelTank';
    if ((r -= w[4]) < 0) return 'tail';
    if ((r -= w[5]) < 0) return 'armament';
    return 'cockpit';
  };

  // Only strong near-burst shrapnel fragments hit 2 separate modules; peripheral shrapnel hits 1
  const hitCount = isShrapnel && impact >= 0.30 ? 2 : 1;
  for (let h = 0; h < hitCount; h++) {
    const part = pickPart();
    const mult = h === 0 ? 1.0 : 0.45;

    if (part === 'engine') {
      if (st.engineCount === 2) {
        // Twin-engine aircraft (B-25 / Mosquito): hit strikes either Port or Starboard engine nacelle independently!
        const hitLeft =
          st.leftEngine <= 0.05 && st.rightEngine > 0.05
            ? false
            : st.rightEngine <= 0.05 && st.leftEngine > 0.05
            ? true
            : Math.random() < 0.5;
        if (hitLeft) {
          st.leftEngine = Math.max(0, st.leftEngine - impact * 0.68 * mult);
          hitPartCn = st.leftEngine <= 0.05 ? '左发动机报废停转' : '左发动机受损';
        } else {
          st.rightEngine = Math.max(0, st.rightEngine - impact * 0.68 * mult);
          hitPartCn = st.rightEngine <= 0.05 ? '右发动机报废停转' : '右发动机受损';
        }
        st.engine = (st.leftEngine + st.rightEngine) * 0.5;
        const struckEng = hitLeft ? st.leftEngine : st.rightEngine;
        if (struckEng < 0.45 && Math.random() < Math.min(0.85, 0.28 * st.fuelFireRiskMult)) {
          st.fuelFire = true;
          ignited = true;
        }
      } else {
        st.leftEngine = Math.max(0, st.leftEngine - impact * 0.64 * mult);
        st.rightEngine = st.leftEngine;
        st.engine = st.leftEngine;
        hitPartCn = st.engine <= 0.05 ? '发动机报废停转' : '发动机受损';
        if (st.engine < 0.45 && Math.random() < Math.min(0.85, 0.30 * st.fuelFireRiskMult)) {
          st.fuelFire = true;
          ignited = true;
        }
      }
    } else if (part === 'leftWing') {
      st.leftWing = Math.max(0, st.leftWing - impact * 0.72 * mult);
      hitPartCn = st.leftWing <= 0.05 ? '左翼折断' : '左翼翼梁受损';
      if (st.leftWing <= 0.05 && st.snappedWing === 'none') {
        st.snappedWing = 'left';
        wingSnapped = 'left';
      }
    } else if (part === 'rightWing') {
      st.rightWing = Math.max(0, st.rightWing - impact * 0.72 * mult);
      hitPartCn = st.rightWing <= 0.05 ? '右翼折断' : '右翼翼梁受损';
      if (st.rightWing <= 0.05 && st.snappedWing === 'none') {
        st.snappedWing = 'right';
        wingSnapped = 'right';
      }
    } else if (part === 'fuelTank') {
      st.fuelTank = Math.max(0, st.fuelTank - impact * 0.74 * mult);
      hitPartCn = '机翼/机身油箱击穿';
      const fireProb = THREE.MathUtils.clamp(0.48 * st.fuelFireRiskMult, 0.14, 0.88);
      if (st.fuelTank < 0.68 && Math.random() < fireProb) {
        st.fuelFire = true;
        ignited = true;
        hitPartCn = '油箱起火燃烧';
      }
    } else if (part === 'tail') {
      st.tail = Math.max(0, st.tail - impact * 0.78 * mult);
      hitPartCn = st.tail <= 0.05 ? '尾翼舵面炸毁' : '尾翼受损';
    } else if (part === 'armament') {
      st.armament = Math.max(0, st.armament - impact * 0.82 * mult);
      hitPartCn = '航炮/挂架受损';
    } else {
      const lethalThreshold = 0.44 * st.pilotArmorRating;
      if (impact > lethalThreshold) {
        st.pilotAlive = false;
        hitPartCn = '飞行员中弹阵亡';
      } else {
        st.tail = Math.max(0, st.tail - impact * 0.24);
        hitPartCn = '座舱防弹风挡挡下弹片';
      }
    }
  }

  // Evaluate fatal loss-of-aircraft conditions (Zero-HP + True Twin-Engine Redundancy!)
  if (!st.fatalReason) {
    if (!st.pilotAlive) st.fatalReason = '飞行员阵亡失控';
    else if (st.snappedWing !== 'none') st.fatalReason = st.snappedWing === 'left' ? '左翼折断螺旋坠毁' : '右翼折断螺旋坠毁';
    else if (st.tail <= 0.05) st.fatalReason = '尾翼炸毁俯仰失控';
    else if (st.engineCount === 2 && st.leftEngine <= 0.04 && st.rightEngine <= 0.04) {
      st.fatalReason = '双发全部报废失速坠海';
    } else if (st.engineCount === 1 && st.engine <= 0.04) {
      st.fatalReason = '发动机报废失速坠海';
    } else if (st.leftWing + st.rightWing < 0.55) {
      st.fatalReason = '双翼严重破损失去升力';
    }
  }

  return { hitPartCn, fatalReason: st.fatalReason, wingSnapped, ignited };
}

export function stepAircraftDamage(st: AircraftDamageState, dt: number): string | null {
  if (st.fatalReason) return st.fatalReason;
  if (st.fuelFire) {
    // Self-sealing tanks & sturdy airframes burn slower and sometimes self-extinguish!
    const burnRate = 0.72 + 0.28 * st.fuelFireRiskMult;
    st.fuelTank = Math.max(0, st.fuelTank - dt * 0.125 * burnRate);
    if (st.engineCount === 2) {
      st.leftEngine = Math.max(0, st.leftEngine - dt * 0.055 * burnRate);
      st.rightEngine = Math.max(0, st.rightEngine - dt * 0.055 * burnRate);
      st.engine = (st.leftEngine + st.rightEngine) * 0.5;
    } else {
      st.leftEngine = Math.max(0, st.leftEngine - dt * 0.072 * burnRate);
      st.rightEngine = st.leftEngine;
      st.engine = st.leftEngine;
    }
    st.leftWing = Math.max(0, st.leftWing - dt * (0.052 / Math.max(0.7, st.structuralToughness)));
    st.rightWing = Math.max(0, st.rightWing - dt * (0.052 / Math.max(0.7, st.structuralToughness)));

    // Self-sealing US fuel tanks have a small chance to smother minor fuel fires mid-flight!
    if (st.fuelFireRiskMult <= 0.55 && st.fuelTank > 0.35 && Math.random() < dt * 0.08) {
      st.fuelFire = false;
    }

    if (st.fuelTank <= 0.02) {
      st.fatalReason = '油箱殉爆空中解体';
    } else if (st.engineCount === 2 && st.leftEngine <= 0.04 && st.rightEngine <= 0.04) {
      st.fatalReason = '机火烧毁双发坠海';
    } else if (st.engineCount === 1 && st.engine <= 0.04) {
      st.fatalReason = '机火烧毁发动机坠海';
    } else if (st.leftWing <= 0.05 || st.rightWing <= 0.05) {
      st.snappedWing = st.leftWing <= 0.05 ? 'left' : 'right';
      st.fatalReason = '机翼被大火烧断坠毁';
    }
  }
  return st.fatalReason;
}

export function formatAircraftDamageSummary(st: AircraftDamageState): string {
  const tags: string[] = [];
  if (st.fuelFire) tags.push('油箱🔥');
  if (st.engineCount === 2) {
    if (st.leftEngine <= 0.05 && st.rightEngine > 0.05) {
      tags.push(`左发停转(单发飞行)`);
    } else if (st.rightEngine <= 0.05 && st.leftEngine > 0.05) {
      tags.push(`右发停转(单发飞行)`);
    } else if (st.leftEngine < 0.85 || st.rightEngine < 0.85) {
      tags.push(`双发${Math.round(st.leftEngine * 100)}/${Math.round(st.rightEngine * 100)}%`);
    }
  } else if (st.engine < 0.85) {
    tags.push(`发${Math.round(st.engine * 100)}%`);
  }
  if (st.leftWing < 0.85 || st.rightWing < 0.85) {
    tags.push(`翼${Math.round(Math.min(st.leftWing, st.rightWing) * 100)}%`);
  }
  if (st.tail < 0.85) tags.push(`尾${Math.round(st.tail * 100)}%`);
  if (!st.pilotAlive) tags.push('飞行员阵亡');
  return tags.length > 0 ? tags.join(' · ') : '机体完好';
}

export function getAircraftModulePills(st: AircraftDamageState): ModuleStatusPill[] {
  const enginePills: ModuleStatusPill[] =
    st.engineCount === 2
      ? [
          { name: '左发', integrity: st.leftEngine, destroyed: st.leftEngine <= 0.05 },
          { name: '右发', integrity: st.rightEngine, destroyed: st.rightEngine <= 0.05 },
        ]
      : [{ name: '发动机', integrity: st.engine, destroyed: st.engine <= 0.05 }];

  return [
    ...enginePills,
    { name: '左翼', integrity: st.leftWing, destroyed: st.leftWing <= 0.05 },
    { name: '右翼', integrity: st.rightWing, destroyed: st.rightWing <= 0.05 },
    { name: '尾翼', integrity: st.tail, destroyed: st.tail <= 0.05 },
    { name: '油箱', integrity: st.fuelTank, onFire: st.fuelFire, destroyed: st.fuelTank <= 0.02 },
    { name: '飞行员', integrity: st.pilotAlive ? 1 : 0, destroyed: !st.pilotAlive },
  ];
}

// =========================================================================
// 2. TANK MODULAR DAMAGE MODEL (Directional Armor + Tracks/Engine/Ammo/Crew!)
// =========================================================================
export interface TankDamageState {
  frontArmorMm: number;
  sideArmorMm: number;
  rearArmorMm: number;
  leftTrack: number;   // 0..1 (<=0.05 immobilized)
  rightTrack: number;  // 0..1 (<=0.05 immobilized)
  engine: number;      // 0..1
  fuelTank: number;    // 0..1
  onFire: boolean;
  turretRing: number;  // 0..1 (<=0.05 turret jammed)
  gunBreech: number;   // 0..1 (<=0.05 cannot fire)
  ammoRack: number;    // 0..1 (<=0.05 ammo detonation / turret toss!)
  crewAlive: number;
  crewTotal: number;
  trackRepairTimer: number;
  destroyed: boolean;
  ammoDetonated: boolean;
  killReason: string | null;
}

export function createTankDamage(isRedSherman: boolean): TankDamageState {
  return createTankDamageFromProfile(
    isRedSherman ? 76 : 36,
    isRedSherman ? 38 : 25,
    isRedSherman ? 28 : 20,
    isRedSherman ? 5 : 4
  );
}

export function createTankDamageFromProfile(
  frontArmorMm: number,
  sideArmorMm: number,
  rearArmorMm: number,
  crewTotal: number
): TankDamageState {
  return {
    frontArmorMm,
    sideArmorMm,
    rearArmorMm,
    leftTrack: 1,
    rightTrack: 1,
    engine: 1,
    fuelTank: 1,
    onFire: false,
    turretRing: 1,
    gunBreech: 1,
    ammoRack: 1,
    crewAlive: crewTotal,
    crewTotal,
    trackRepairTimer: 0,
    destroyed: false,
    ammoDetonated: false,
    killReason: null,
  };
}

export function applyTankModularHit(
  st: TankDamageState,
  penetrationMm: number,
  explosivePower: number,
  isSplash: boolean,
  hitFromAngleRelRad: number // 0 = front, PI = rear
): { outcome: 'ricochet' | 'nonpen' | 'penetration' | 'ammo_detonation'; hitDesc: string; destroyed: boolean } {
  if (st.destroyed) return { outcome: 'penetration', hitDesc: '残骸命中', destroyed: true };

  const absAng = Math.abs(hitFromAngleRelRad);
  const armorMm =
    absAng < Math.PI * 0.28
      ? st.frontArmorMm
      : absAng > Math.PI * 0.72
      ? st.rearArmorMm
      : st.sideArmorMm;

  // High-explosive splash (artillery/naval shells/grenades/flamethrower) damages tracks, optics, engine vents even without AP pen
  if (isSplash) {
    const p = THREE.MathUtils.clamp(explosivePower, 0.15, 2.2);
    const r = Math.random();
    if (p >= 0.95 && penetrationMm >= armorMm * 0.6) {
      // Heavy naval shell / 120mm+ direct blast crushes hull & crew!
      st.engine = Math.max(0, st.engine - p * 0.65);
      st.ammoRack = Math.max(0, st.ammoRack - p * 0.55);
      st.crewAlive = Math.max(0, st.crewAlive - (p > 1.2 ? 3 : 2));
      if (Math.random() < 0.45) st.onFire = true;
    } else if (r < 0.45) {
      if (Math.random() < 0.5) st.leftTrack = Math.max(0, st.leftTrack - p * 0.75);
      else st.rightTrack = Math.max(0, st.rightTrack - p * 0.75);
    } else if (r < 0.72) {
      st.gunBreech = Math.max(0, st.gunBreech - p * 0.55);
      st.turretRing = Math.max(0, st.turretRing - p * 0.50);
    } else {
      st.engine = Math.max(0, st.engine - p * 0.55);
      if (Math.random() < 0.4) st.onFire = true;
    }

    return evaluateTankFatal(st, '破片/冲击波命中');
  }

  // Direct ballistic AP/AT hit: check ricochet & penetration vs directional armor!
  const effectiveArmor = armorMm * (0.92 + Math.random() * 0.24);
  if (penetrationMm < effectiveArmor * 0.72) {
    // Bounce / ricochet — minor track shock only
    if (Math.random() < 0.22) {
      st.leftTrack = Math.max(0, st.leftTrack - 0.35);
      return { outcome: 'ricochet', hitDesc: '正面装甲跳弹(震伤履带)', destroyed: false };
    }
    return { outcome: 'ricochet', hitDesc: '装甲跳弹未击穿', destroyed: false };
  }
  if (penetrationMm < effectiveArmor) {
    return { outcome: 'nonpen', hitDesc: '装甲阻挡未击穿', destroyed: false };
  }

  // PENETRATION into fighting/engine compartment!
  const postPen = THREE.MathUtils.clamp(explosivePower, 0.35, 1.8);
  const r = Math.random();
  let desc = '装甲击穿';

  if (absAng > Math.PI * 0.65 || r < 0.24) {
    // Engine & Fuel compartment hit
    st.engine = Math.max(0, st.engine - 0.75 * postPen);
    st.fuelTank = Math.max(0, st.fuelTank - 0.65 * postPen);
    if (Math.random() < 0.52) st.onFire = true;
    desc = st.onFire ? '发动机击穿起火' : '动力舱受损';
  } else if (r < 0.44) {
    // Tracks & suspension
    if (Math.random() < 0.5) st.leftTrack = Math.max(0, st.leftTrack - 0.95 * postPen);
    else st.rightTrack = Math.max(0, st.rightTrack - 0.95 * postPen);
    desc = '履带遭击断';
  } else if (r < 0.64) {
    // Turret ring & gun breech + gunner/loader casualty
    st.turretRing = Math.max(0, st.turretRing - 0.65 * postPen);
    st.gunBreech = Math.max(0, st.gunBreech - 0.70 * postPen);
    if (Math.random() < 0.65) st.crewAlive = Math.max(0, st.crewAlive - 1);
    desc = st.gunBreech <= 0.05 ? '主炮炮闩炸毁' : '炮塔座圈受损';
  } else if (r < 0.84) {
    // Crew compartment spalling!
    const losses = postPen > 0.9 ? 2 : 1;
    st.crewAlive = Math.max(0, st.crewAlive - losses);
    desc = `战斗室破片致 ${losses} 名车组成员阵亡`;
  } else {
    // AMMO RACK HIT!
    st.ammoRack = Math.max(0, st.ammoRack - 0.95 * postPen);
    if (st.ammoRack <= 0.08 || Math.random() < 0.38 * postPen) {
      st.ammoRack = 0;
      st.ammoDetonated = true;
      st.destroyed = true;
      st.crewAlive = 0;
      st.killReason = '弹药架殉爆飞炮塔';
      return { outcome: 'ammo_detonation', hitDesc: '弹药架殉爆飞炮塔！', destroyed: true };
    }
    st.onFire = true;
    desc = '弹药架受损起火';
  }

  return evaluateTankFatal(st, desc);
}

function evaluateTankFatal(
  st: TankDamageState,
  desc: string
): { outcome: 'penetration' | 'ammo_detonation'; hitDesc: string; destroyed: boolean } {
  if (st.ammoRack <= 0.05) {
    st.ammoDetonated = true;
    st.destroyed = true;
    st.crewAlive = 0;
    st.killReason = '弹药架殉爆';
    return { outcome: 'ammo_detonation', hitDesc: '弹药架殉爆！', destroyed: true };
  }
  if (st.crewAlive < 2) {
    st.destroyed = true;
    st.killReason = '车组成员失能(弃车)';
    return { outcome: 'penetration', hitDesc: `${desc} · 车组成员阵亡瘫痪`, destroyed: true };
  }
  return { outcome: 'penetration', hitDesc: desc, destroyed: false };
}

export function stepTankDamage(st: TankDamageState, dt: number): { justBurnedOut: boolean; ammoCookoff: boolean } {
  if (st.destroyed) return { justBurnedOut: false, ammoCookoff: false };

  // Field track jury-rig repair if crew alive and not on fire (slowly restores broken track to 50%)
  if (!st.onFire && (st.leftTrack <= 0.05 || st.rightTrack <= 0.05) && st.crewAlive >= 2) {
    st.trackRepairTimer += dt;
    if (st.trackRepairTimer >= 12.0) {
      st.trackRepairTimer = 0;
      if (st.leftTrack <= 0.05) st.leftTrack = 0.52;
      if (st.rightTrack <= 0.05) st.rightTrack = 0.52;
    }
  }

  if (st.onFire) {
    st.engine = Math.max(0, st.engine - dt * 0.09);
    st.ammoRack = Math.max(0, st.ammoRack - dt * 0.11);
    if (st.ammoRack <= 0.05) {
      st.ammoDetonated = true;
      st.destroyed = true;
      st.crewAlive = 0;
      st.killReason = '车体大火引燃弹药架殉爆';
      return { justBurnedOut: true, ammoCookoff: true };
    }
    if (st.engine <= 0.02 && st.fuelTank <= 0.15) {
      st.destroyed = true;
      st.killReason = '车体焚毁弃车';
      return { justBurnedOut: true, ammoCookoff: false };
    }
  }
  return { justBurnedOut: false, ammoCookoff: false };
}

export function getTankSpeedFactor(st: TankDamageState): number {
  if (st.destroyed || st.leftTrack <= 0.05 || st.rightTrack <= 0.05 || st.engine <= 0.05) return 0;
  return THREE.MathUtils.clamp(st.engine * Math.min(st.leftTrack, st.rightTrack), 0.25, 1.0);
}

export function formatTankDamageSummary(st: TankDamageState): string {
  const tags: string[] = [`乘员${st.crewAlive}/${st.crewTotal}`];
  if (st.onFire) tags.push('起火🔥');
  if (st.leftTrack <= 0.05 || st.rightTrack <= 0.05) tags.push('断履带');
  if (st.engine < 0.7) tags.push(`发${Math.round(st.engine * 100)}%`);
  if (st.gunBreech <= 0.05) tags.push('炮闩毁');
  else if (st.turretRing <= 0.05) tags.push('座圈卡死');
  if (st.ammoRack < 0.75) tags.push(`弹药架${Math.round(st.ammoRack * 100)}%`);
  return tags.join(' · ');
}

export function getTankModulePills(st: TankDamageState): ModuleStatusPill[] {
  return [
    { name: '左履带', integrity: st.leftTrack, destroyed: st.leftTrack <= 0.05 },
    { name: '右履带', integrity: st.rightTrack, destroyed: st.rightTrack <= 0.05 },
    { name: '发动机', integrity: st.engine, onFire: st.onFire, destroyed: st.engine <= 0.05 },
    { name: '炮塔座圈', integrity: st.turretRing, destroyed: st.turretRing <= 0.05 },
    { name: '主炮炮闩', integrity: st.gunBreech, destroyed: st.gunBreech <= 0.05 },
    { name: '弹药架', integrity: st.ammoRack, onFire: st.onFire && st.ammoRack < 0.6, destroyed: st.ammoRack <= 0.05 },
    { name: `乘员 ${st.crewAlive}/${st.crewTotal}`, integrity: st.crewAlive / st.crewTotal, destroyed: st.crewAlive < 2 },
  ];
}

// =========================================================================
// 3. FIELD ARTILLERY MODULAR DAMAGE
// =========================================================================
export interface ArtilleryDamageState {
  gunBarrel: number;
  carriage: number;
  ammoPile: number;
  crewAlive: number;
  crewTotal: number;
  destroyed: boolean;
  ammoCookoff: boolean;
}

export function createArtilleryDamage(): ArtilleryDamageState {
  return { gunBarrel: 1, carriage: 1, ammoPile: 1, crewAlive: 5, crewTotal: 5, destroyed: false, ammoCookoff: false };
}

export function applyArtilleryModularHit(st: ArtilleryDamageState, power: number): { hitDesc: string; destroyed: boolean; ammoCookoff: boolean } {
  const p = THREE.MathUtils.clamp(power, 0.2, 1.8);
  const r = Math.random();
  let desc = '火炮阵地受创';
  if (r < 0.30) {
    st.gunBarrel = Math.max(0, st.gunBarrel - 0.75 * p);
    desc = st.gunBarrel <= 0.05 ? '炮管/炮闩炸毁' : '炮身受损';
  } else if (r < 0.55) {
    st.carriage = Math.max(0, st.carriage - 0.70 * p);
    desc = '炮架/瞄准具受损';
  } else if (r < 0.82) {
    const loss = p > 0.85 ? 2 : 1;
    st.crewAlive = Math.max(0, st.crewAlive - loss);
    desc = `炮班阵亡 ${loss} 人`;
  } else {
    st.ammoPile = Math.max(0, st.ammoPile - 0.9 * p);
    if (st.ammoPile <= 0.1) {
      st.ammoCookoff = true;
      st.destroyed = true;
      st.crewAlive = 0;
      return { hitDesc: '阵地弹药堆殉爆！', destroyed: true, ammoCookoff: true };
    }
    desc = '弹药堆引燃';
  }
  if (st.gunBarrel <= 0.05 || st.carriage <= 0.05 || st.crewAlive <= 1) {
    st.destroyed = true;
  }
  return { hitDesc: desc, destroyed: st.destroyed, ammoCookoff: false };
}

export function formatArtilleryDamageSummary(st: ArtilleryDamageState): string {
  return `炮管${Math.round(st.gunBarrel * 100)}% · 炮架${Math.round(st.carriage * 100)}% · 炮班${st.crewAlive}/${st.crewTotal}`;
}

// =========================================================================
// 4. LANDING CRAFT MODULAR DAMAGE
// =========================================================================
export interface LandingCraftDamageState {
  buoyancy: number; // 0..1 (breaches flood!)
  breachRate: number;
  engine: number;   // 0..1 -> speed
  bowRamp: number;  // 0..1
  onFire: boolean;
  sunk: boolean;
}

export function createLandingCraftDamage(): LandingCraftDamageState {
  return { buoyancy: 1, breachRate: 0, engine: 1, bowRamp: 1, onFire: false, sunk: false };
}

export function applyLandingCraftModularHit(st: LandingCraftDamageState, power: number): { hitDesc: string; sunk: boolean } {
  const p = THREE.MathUtils.clamp(power, 0.2, 2.0);
  const r = Math.random();
  let desc = '艇体受损';
  if (r < 0.48) {
    st.buoyancy = Math.max(0, st.buoyancy - 0.42 * p);
    st.breachRate += 0.06 * p;
    desc = '艇体破口进水';
  } else if (r < 0.78) {
    st.engine = Math.max(0, st.engine - 0.65 * p);
    if (Math.random() < 0.35) st.onFire = true;
    desc = st.engine <= 0.05 ? '推进主机损毁' : '主机受损减速';
  } else {
    st.bowRamp = Math.max(0, st.bowRamp - 0.6 * p);
    st.buoyancy = Math.max(0, st.buoyancy - 0.25 * p);
    desc = '跳板与前舱受损';
  }
  if (st.buoyancy <= 0.02) st.sunk = true;
  return { hitDesc: desc, sunk: st.sunk };
}

export function stepLandingCraftDamage(st: LandingCraftDamageState, dt: number): boolean {
  if (st.sunk) return true;
  if (st.breachRate > 0) {
    st.buoyancy = Math.max(0, st.buoyancy - st.breachRate * dt);
  }
  if (st.onFire) {
    st.engine = Math.max(0, st.engine - dt * 0.08);
    st.buoyancy = Math.max(0, st.buoyancy - dt * 0.05);
  }
  if (st.buoyancy <= 0.02) st.sunk = true;
  return st.sunk;
}

export function formatLandingCraftSummary(st: LandingCraftDamageState): string {
  const tags = [`浮力${Math.round(st.buoyancy * 100)}%`, `主机${Math.round(st.engine * 100)}%`];
  if (st.onFire) tags.push('起火🔥');
  return tags.join(' · ');
}

// =========================================================================
// 5. COASTAL BATTERY MODULAR DAMAGE
// =========================================================================
export interface CoastalBatteryDamageState {
  casemate: number;    // Concrete armor bunker
  gunMount: number;    // Barrels & elevation
  rangefinder: number; // Fire control optics (loss widens dispersion!)
  magazine: number;    // Underground fortress magazine (cook-off!)
  onFire: boolean;
  destroyed: boolean;
  magazineDetonated: boolean;
}

export function createCoastalBatteryDamage(): CoastalBatteryDamageState {
  return { casemate: 1, gunMount: 1, rangefinder: 1, magazine: 1, onFire: false, destroyed: false, magazineDetonated: false };
}

export function applyCoastalBatteryModularHit(
  st: CoastalBatteryDamageState,
  power: number,
  isFlamethrower = false
): { hitDesc: string; destroyed: boolean; detonated: boolean } {
  const p = THREE.MathUtils.clamp(power, 0.12, 1.8);
  // Concrete casemate shields internal gun/magazine until cracked!
  const armorMitigation = isFlamethrower ? 1.0 : 0.45 + (1 - st.casemate) * 0.55;
  const r = Math.random();
  let desc = '混凝土掩体受创';

  if (isFlamethrower) {
    st.onFire = true;
    st.gunMount = Math.max(0, st.gunMount - 0.34 * p);
    st.magazine = Math.max(0, st.magazine - 0.28 * p);
    desc = '火焰喷入射击孔焚毁炮位';
  } else if (r < 0.30) {
    st.casemate = Math.max(0, st.casemate - 0.55 * p);
    desc = '混凝土炮廓剥落受损';
  } else if (r < 0.62) {
    st.gunMount = Math.max(0, st.gunMount - 0.58 * p * armorMitigation);
    desc = st.gunMount <= 0.05 ? '海岸炮管/炮架炸毁' : '火炮机构受损';
  } else if (r < 0.84) {
    st.rangefinder = Math.max(0, st.rangefinder - 0.85 * p);
    desc = st.rangefinder <= 0.1 ? '要塞测距仪被毁(精度大幅下降)' : '测距观瞄受损';
  } else {
    st.magazine = Math.max(0, st.magazine - 0.68 * p * armorMitigation);
    if (st.magazine <= 0.08) {
      st.magazineDetonated = true;
      st.destroyed = true;
      return { hitDesc: '要塞地下弹药库殉爆！', destroyed: true, detonated: true };
    }
    if (Math.random() < 0.45) st.onFire = true;
    desc = '弹药廊道受损';
  }

  if (st.gunMount <= 0.05 || (st.casemate <= 0.05 && st.gunMount < 0.35)) {
    st.destroyed = true;
  }
  return { hitDesc: desc, destroyed: st.destroyed, detonated: false };
}

export function formatCoastalBatterySummary(st: CoastalBatteryDamageState): string {
  const tags = [
    `炮架${Math.round(st.gunMount * 100)}%`,
    `炮廓${Math.round(st.casemate * 100)}%`,
    st.rangefinder <= 0.1 ? '测距毁' : `测距${Math.round(st.rangefinder * 100)}%`,
  ];
  if (st.onFire) tags.push('火🔥');
  return tags.join(' · ');
}

// =========================================================================
// 6. AIRFIELD MODULAR DAMAGE (Runway / Hangar / Control Tower / Fuel Depot)
// =========================================================================
export interface AirfieldDamageState {
  runway: number;       // <0.25 halts aircraft launches!
  hangar: number;       // damage destroys parked reserve aircraft!
  controlTower: number; // slows launch cadence
  fuelDepot: number;    // ignites and spreads fire!
  onFire: boolean;
  destroyed: boolean;
}

export function createAirfieldDamage(): AirfieldDamageState {
  return { runway: 1, hangar: 1, controlTower: 1, fuelDepot: 1, onFire: false, destroyed: false };
}

export function applyAirfieldModularHit(st: AirfieldDamageState, power: number): { hitDesc: string; planesDestroyedOnGround: number; destroyed: boolean } {
  const p = THREE.MathUtils.clamp(power, 0.15, 1.6);
  const r = Math.random();
  let desc = '机场受创';
  let planesDestroyedOnGround = 0;

  if (r < 0.38) {
    st.runway = Math.max(0, st.runway - 0.42 * p);
    desc = st.runway < 0.25 ? '跑道炸出巨坑无法起降' : '跑道破损';
  } else if (r < 0.68) {
    st.hangar = Math.max(0, st.hangar - 0.45 * p);
    planesDestroyedOnGround = Math.max(1, Math.round(2 * p));
    desc = `机库遇袭(地面损毁 ${planesDestroyedOnGround} 架)`;
  } else if (r < 0.85) {
    st.controlTower = Math.max(0, st.controlTower - 0.65 * p);
    desc = '指挥塔台受损';
  } else {
    st.fuelDepot = Math.max(0, st.fuelDepot - 0.62 * p);
    st.onFire = true;
    desc = '航空油库起火爆炸';
  }

  if (st.runway < 0.22 || (st.hangar <= 0.05 && st.fuelDepot <= 0.1)) {
    st.destroyed = true;
  }
  return { hitDesc: desc, planesDestroyedOnGround, destroyed: st.destroyed };
}

export function formatAirfieldDamageSummary(st: AirfieldDamageState): string {
  const tags = [`跑道${Math.round(st.runway * 100)}%`, `机库${Math.round(st.hangar * 100)}%`];
  if (st.controlTower < 0.8) tags.push(`塔台${Math.round(st.controlTower * 100)}%`);
  if (st.onFire) tags.push('油库🔥');
  return tags.join(' · ');
}

// =========================================================================
// 7. FORTIFICATION & TRENCH MODULAR DAMAGE (Pillbox / AT Bunker / AA Fort / Trench)
// =========================================================================
export interface FortificationDamageState {
  structure: number;   // Concrete shell / trench parapet integrity
  weaponMount: number; // MG / AT gun / AA mount
  ammoStorage: number; // Can cook off!
  garrisonAlive: number;
  garrisonTotal: number;
  onFire: boolean;
  destroyed: boolean;
}

export function createFortificationDamage(isTrench: boolean): FortificationDamageState {
  return {
    structure: 1,
    weaponMount: 1,
    ammoStorage: 1,
    garrisonAlive: isTrench ? 6 : 4,
    garrisonTotal: isTrench ? 6 : 4,
    onFire: false,
    destroyed: false,
  };
}

export function applyFortificationModularHit(
  st: FortificationDamageState,
  power: number,
  isFlamethrower = false
): { hitDesc: string; destroyed: boolean; cookoff: boolean } {
  const p = THREE.MathUtils.clamp(power, 0.12, 1.8);
  let desc = '工事受创';

  if (isFlamethrower) {
    st.onFire = true;
    st.garrisonAlive = Math.max(0, st.garrisonAlive - 2);
    st.weaponMount = Math.max(0, st.weaponMount - 0.35);
    desc = '喷火器烧毁射口并歼灭守军';
  } else {
    const r = Math.random();
    if (r < 0.35) {
      st.structure = Math.max(0, st.structure - 0.45 * p);
      desc = '工事掩体崩塌受损';
    } else if (r < 0.65) {
      st.weaponMount = Math.max(0, st.weaponMount - 0.58 * p);
      desc = st.weaponMount <= 0.05 ? '工事武器架摧毁' : '火炮/机枪架受损';
    } else if (r < 0.88) {
      const loss = p > 0.75 ? 2 : 1;
      st.garrisonAlive = Math.max(0, st.garrisonAlive - loss);
      desc = `工事守军阵亡 ${loss} 人`;
    } else {
      st.ammoStorage = Math.max(0, st.ammoStorage - 0.82 * p);
      if (st.ammoStorage <= 0.08) {
        st.destroyed = true;
        st.garrisonAlive = 0;
        return { hitDesc: '工事弹药殉爆！', destroyed: true, cookoff: true };
      }
      st.onFire = true;
      desc = '工事弹药起火';
    }
  }

  if (st.structure <= 0.05 || st.garrisonAlive <= 0 || st.weaponMount <= 0.05) {
    st.destroyed = true;
  }
  return { hitDesc: desc, destroyed: st.destroyed, cookoff: false };
}

export function formatFortificationSummary(st: FortificationDamageState): string {
  const tags = [
    `掩体${Math.round(st.structure * 100)}%`,
    `武器${Math.round(st.weaponMount * 100)}%`,
    `守军${st.garrisonAlive}/${st.garrisonTotal}`,
  ];
  if (st.onFire) tags.push('火🔥');
  return tags.join(' · ');
}

export function getModuleColorHex(integrity: number, onFire = false, destroyed = false): number {
  if (destroyed || integrity <= 0.05) return 0x18181f;
  if (onFire) return 0xff4500;
  if (integrity < 0.45) return 0xef4444;
  if (integrity < 0.85) return 0xfacc15;
  return 0x22c55e;
}
