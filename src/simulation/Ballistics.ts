import * as THREE from 'three';
import { FleetSide, TurretSpec } from '../types';

export let BALLISTIC_GRAVITY = 92.0; // m/s^2 (configurable via battle-config.json)

export function setBallisticGravity(g: number): void {
  BALLISTIC_GRAVITY = Math.max(10, g);
}

export interface BallisticSolution {
  valid: boolean;
  worldYaw: number;     // radians, 0 = +Z, +PI/2 = +X
  pitch: number;        // elevation angle in radians (>0 = up)
  flightTime: number;
  leadPoint: THREE.Vector3;
}

/**
 * Simulates a quick 2D range test (horizontal distance r, vertical dy) for a given pitch angle
 * with quadratic aerodynamic drag so the elevation solver matches the exact projectile physics.
 */
function simulate2DRange(
  v0: number,
  pitch: number,
  drag: number,
  targetDy: number
): { range: number; time: number } {
  let vx = Math.cos(pitch) * v0;
  let vy = Math.sin(pitch) * v0;
  let x = 0;
  let y = 0;
  let t = 0;
  const dt = 0.08;
  const maxT = 18;

  while (t < maxT) {
    const speed = Math.hypot(vx, vy);
    const ax = -drag * speed * vx;
    const ay = -BALLISTIC_GRAVITY - drag * speed * vy;
    const nx = x + vx * dt + 0.5 * ax * dt * dt;
    const ny = y + vy * dt + 0.5 * ay * dt * dt;
    vx += ax * dt;
    vy += ay * dt;
    t += dt;

    if (vy < 0 && ny <= targetDy) {
      // Linear interpolate exact crossing
      const frac = y !== ny ? (y - targetDy) / (y - ny) : 0;
      return {
        range: x + (nx - x) * frac,
        time: t - dt + dt * frac,
      };
    }
    x = nx;
    y = ny;
  }

  return { range: x, time: t };
}

/**
 * Computes projectile vertical height relative to muzzle when passing horizontal distance targetDist.
 * Works accurately whether the shell is still ascending (close-range elevated shore target) or descending!
 */
function simulate2DHeightAtDist(
  v0: number,
  pitch: number,
  drag: number,
  targetDist: number
): { y: number; time: number; reached: boolean } {
  let vx = Math.cos(pitch) * v0;
  let vy = Math.sin(pitch) * v0;
  let x = 0;
  let y = 0;
  let t = 0;
  const dt = 0.06;
  const maxT = 20;

  while (t < maxT) {
    const speed = Math.hypot(vx, vy);
    const ax = -drag * speed * vx;
    const ay = -BALLISTIC_GRAVITY - drag * speed * vy;
    const nx = x + vx * dt + 0.5 * ax * dt * dt;
    const ny = y + vy * dt + 0.5 * ay * dt * dt;
    vx += ax * dt;
    vy += ay * dt;
    t += dt;

    if (nx >= targetDist) {
      const frac = nx !== x ? (targetDist - x) / (nx - x) : 0;
      return {
        y: y + (ny - y) * frac,
        time: t - dt + dt * frac,
        reached: true,
      };
    }
    if (ny < -40 && vy < 0) break;
    x = nx;
    y = ny;
  }

  return { y, time: t, reached: false };
}

/**
 * Solves realistic naval ballistic fire-control solution:
 * - Predicts moving target lead point iteratively
 * - Solves true barrel elevation angle with gravity + quadratic air drag
 */
export function solveBallisticSolution(
  muzzlePos: THREE.Vector3,
  targetPos: THREE.Vector3,
  targetVel: THREE.Vector3,
  spec: TurretSpec
): BallisticSolution {
  // Surface-running torpedo linear intercept solver
  if (spec.shellType === 'TORP') {
    const leadPoint = targetPos.clone();
    let flightTime = muzzlePos.distanceTo(targetPos) / Math.max(spec.muzzleVelocity, 10);
    for (let iter = 0; iter < 4; iter++) {
      leadPoint.copy(targetPos).addScaledVector(targetVel, flightTime);
      const dist = Math.hypot(leadPoint.x - muzzlePos.x, leadPoint.z - muzzlePos.z);
      flightTime = dist / Math.max(spec.muzzleVelocity, 10);
    }
    const dx = leadPoint.x - muzzlePos.x;
    const dz = leadPoint.z - muzzlePos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1 || dist > spec.maxRange * 1.05) {
      return { valid: false, worldYaw: Math.atan2(dx, dz), pitch: 0, flightTime, leadPoint };
    }
    return {
      valid: true,
      worldYaw: Math.atan2(dx, dz),
      pitch: 0,
      flightTime,
      leadPoint,
    };
  }

  const leadPoint = targetPos.clone();
  let flightTime = muzzlePos.distanceTo(targetPos) / Math.max(spec.muzzleVelocity * 0.85, 1);

  // 4-step iterative lead prediction
  for (let iter = 0; iter < 4; iter++) {
    leadPoint.copy(targetPos).addScaledVector(targetVel, flightTime);
    const dx = leadPoint.x - muzzlePos.x;
    const dz = leadPoint.z - muzzlePos.z;
    const horizDist = Math.hypot(dx, dz);
    // Estimate flight time accounting for drag
    const avgSpeed = spec.muzzleVelocity * Math.exp(-spec.dragCoeff * horizDist * 0.45);
    flightTime = horizDist / Math.max(avgSpeed, 40);
  }

  const dx = leadPoint.x - muzzlePos.x;
  const dy = leadPoint.y - muzzlePos.y;
  const dz = leadPoint.z - muzzlePos.z;
  const horizDist = Math.hypot(dx, dz);

  if (horizDist < 1) {
    return { valid: false, worldYaw: 0, pitch: 0, flightTime: 0, leadPoint };
  }

  const worldYaw = Math.atan2(dx, dz);

  // Binary search for low-angle ballistic elevation in [0.005, maxElevation]
  let lo = 0.005;
  let hi = Math.min(spec.maxElevation, 0.74);

  // Check if max elevation can even reach target
  const maxSim = simulate2DRange(spec.muzzleVelocity, hi, spec.dragCoeff, dy);
  if (maxSim.range < horizDist * 0.96) {
    return {
      valid: false,
      worldYaw,
      pitch: hi,
      flightTime: maxSim.time,
      leadPoint,
    };
  }

  let bestPitch = lo;
  let bestTime = flightTime;

  // For elevated shore targets (dy > 2m), solve pitch by height at exact target horizontal distance
  // so fast guns don't miss the ascending crossing and slam flat into the shoreline hillside!
  if (dy > 2.0) {
    const maxAngle = Math.min(spec.maxElevation, 0.72);
    // Find minimum pitch whose arc actually passes over/through (horizDist, dy)
    let found = false;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) * 0.5;
      const sim = simulate2DHeightAtDist(spec.muzzleVelocity, mid, spec.dragCoeff, horizDist);
      bestPitch = mid;
      bestTime = sim.time;
      if (!sim.reached || sim.y < dy) {
        lo = mid;
      } else {
        found = true;
        hi = mid;
      }
    }
    // Slight loft margin so shells arc cleanly onto hilltop batteries instead of clipping the beach slope
    bestPitch = Math.min(maxAngle, bestPitch + (found ? 0.018 : 0.0));
  } else {
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) * 0.5;
      const sim = simulate2DRange(spec.muzzleVelocity, mid, spec.dragCoeff, dy);
      bestPitch = mid;
      bestTime = sim.time;
      if (sim.range < horizDist) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
  }

  return {
    valid: true,
    worldYaw,
    pitch: bestPitch,
    flightTime: bestTime,
    leadPoint,
  };
}

export interface Projectile {
  id: number;
  ownerId: string;
  ownerFleet: FleetSide;
  spec: TurretSpec;
  isTorpedo: boolean;
  position: THREE.Vector3;
  prevPosition: THREE.Vector3;
  velocity: THREE.Vector3;
  initialSpeed: number;
  distanceTraveled: number;
  age: number;
  maxAge: number;
  alive: boolean;
  mesh: THREE.Group;
  wakeAccum: number;
}

export function stepProjectile(p: Projectile, dt: number): void {
  p.prevPosition.copy(p.position);

  if (p.isTorpedo) {
    const dx = p.velocity.x * dt;
    const dz = p.velocity.z * dt;
    p.position.x += dx;
    p.position.y = -0.6;
    p.position.z += dz;
    p.distanceTraveled += Math.hypot(dx, dz);
    p.age += dt;
    if (p.distanceTraveled > p.spec.maxRange * 1.12 || p.age > p.maxAge) {
      p.alive = false;
    }
    p.mesh.position.copy(p.position);
    p.mesh.lookAt(p.position.clone().add(p.velocity));
    return;
  }

  const speed = p.velocity.length();
  const dragFactor = p.spec.dragCoeff * speed;

  const ax = -dragFactor * p.velocity.x;
  const ay = -BALLISTIC_GRAVITY - dragFactor * p.velocity.y;
  const az = -dragFactor * p.velocity.z;

  const dx = p.velocity.x * dt + 0.5 * ax * dt * dt;
  const dy = p.velocity.y * dt + 0.5 * ay * dt * dt;
  const dz = p.velocity.z * dt + 0.5 * az * dt * dt;
  p.position.x += dx;
  p.position.y += dy;
  p.position.z += dz;
  p.distanceTraveled += Math.hypot(dx, dy, dz);

  p.velocity.x += ax * dt;
  p.velocity.y += ay * dt;
  p.velocity.z += az * dt;

  p.age += dt;
  if (p.age > p.maxAge) {
    p.alive = false;
  }

  p.mesh.position.copy(p.position);
  const lookTarget = p.position.clone().add(p.velocity);
  p.mesh.lookAt(lookTarget);
}

/** Utility: wrap angle to [-PI, PI] in O(1) with NaN/Infinity guard */
export function normalizeAngle(a: number): number {
  if (!Number.isFinite(a)) return 0;
  const twoPi = Math.PI * 2;
  let wrapped = ((a + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  if (wrapped < -Math.PI) wrapped += twoPi;
  return wrapped;
}
