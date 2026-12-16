import * as THREE from 'three';
import { AAFuzeType, FleetSide, HitOutcome, TurretSpec } from '../types';

interface Particle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  gravity: number;
  drag: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  startOpacity: number;
  kind: 'smoke' | 'fire' | 'splash' | 'flash' | 'wake' | 'spark';
}

export class EffectsManager {
  private scene: THREE.Scene;
  private particles: Particle[] = [];
  private readonly maxParticles = 650;

  // Shared geometries for high performance
  private sphereGeo = new THREE.SphereGeometry(1, 7, 6);
  private coneGeo = new THREE.ConeGeometry(1, 3.2, 7);
  private ringGeo = new THREE.RingGeometry(0.6, 1.0, 14);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.ringGeo.rotateX(-Math.PI / 2);
  }

  public createShellMesh(spec: TurretSpec): THREE.Group {
    const group = new THREE.Group();

    if (spec.shellType === 'TORP') {
      const bodyGeo = new THREE.CylinderGeometry(0.45, 0.45, 7.5, 8);
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(
        bodyGeo,
        new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
      );
      group.add(body);
      const glow = new THREE.Mesh(
        this.sphereGeo,
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75 })
      );
      glow.scale.set(1.2, 0.4, 3.2);
      glow.position.z = -3.8;
      group.add(glow);
      this.scene.add(group);
      return group;
    }

    const isMain = spec.category === 'main';
    const isSec = spec.category === 'secondary';

    const coreColor = spec.shellType === 'AP' ? 0xffe49e : 0xff7b33;
    const tailColor = spec.shellType === 'AP' ? 0xff9e3d : 0xff3c1f;

    const r = isMain ? 1.05 : isSec ? 0.58 : 0.34;
    const len = isMain ? 18 : isSec ? 10 : 6.5;

    const head = new THREE.Mesh(
      this.sphereGeo,
      new THREE.MeshBasicMaterial({ color: coreColor })
    );
    head.scale.set(r, r, r * 2.2);
    group.add(head);

    const tailGeo = new THREE.ConeGeometry(r * 0.85, len, 6);
    tailGeo.rotateX(-Math.PI / 2);
    const tail = new THREE.Mesh(
      tailGeo,
      new THREE.MeshBasicMaterial({
        color: tailColor,
        transparent: true,
        opacity: 0.72,
      })
    );
    tail.position.z = -len * 0.5;
    group.add(tail);

    this.scene.add(group);
    return group;
  }

  public spawnMuzzleFlash(pos: THREE.Vector3, dir: THREE.Vector3, caliberMm: number): void {
    const scale = caliberMm >= 300 ? 7.5 : caliberMm >= 130 ? 3.8 : 2.1;

    // Bright orange flash
    this.addParticle({
      geo: this.sphereGeo,
      color: 0xffd26a,
      pos: pos.clone(),
      vel: dir.clone().multiplyScalar(14),
      gravity: 0,
      drag: 3.5,
      maxAge: 0.22,
      startScale: scale * 0.7,
      endScale: scale * 1.45,
      startOpacity: 0.95,
      kind: 'flash',
    });

    // Expanding gun smoke puff
    const puffCount = caliberMm >= 300 ? 3 : 1;
    for (let i = 0; i < puffCount; i++) {
      const jitter = new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 4,
        (Math.random() - 0.5) * 8
      );
      this.addParticle({
        geo: this.sphereGeo,
        color: 0xd8dce0,
        pos: pos.clone().addScaledVector(dir, 3 + i * 3),
        vel: dir.clone().multiplyScalar(16 + Math.random() * 10).add(jitter),
        gravity: -2.2,
        drag: 1.4,
        maxAge: caliberMm >= 300 ? 2.6 : 1.3,
        startScale: scale * 0.55,
        endScale: scale * 2.4,
        startOpacity: 0.55,
        kind: 'smoke',
      });
    }
  }

  public spawnWaterSplash(pos: THREE.Vector3, caliberMm: number): void {
    const size = caliberMm >= 300 ? 1.0 : caliberMm >= 130 ? 0.52 : 0.28;

    // Tall central water plume
    const plumeCount = caliberMm >= 300 ? 3 : 2;
    for (let i = 0; i < plumeCount; i++) {
      this.addParticle({
        geo: this.coneGeo,
        color: 0xeaf4fb,
        pos: new THREE.Vector3(
          pos.x + (Math.random() - 0.5) * 7 * size,
          pos.y + 1.5,
          pos.z + (Math.random() - 0.5) * 7 * size
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 9 * size,
          (26 + Math.random() * 18) * size,
          (Math.random() - 0.5) * 9 * size
        ),
        gravity: 34,
        drag: 0.35,
        maxAge: 2.2 * (0.7 + size * 0.4),
        startScale: 4.5 * size,
        endScale: 10.5 * size,
        startOpacity: 0.88,
        kind: 'splash',
      });
    }

    // Expanding surface foam ring
    this.addParticle({
      geo: this.ringGeo,
      color: 0xffffff,
      pos: new THREE.Vector3(pos.x, pos.y + 0.6, pos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 2.6 * (0.6 + size * 0.5),
      startScale: 5 * size,
      endScale: 24 * size,
      startOpacity: 0.7,
      kind: 'wake',
    });
  }

  public spawnHitExplosion(pos: THREE.Vector3, outcome: HitOutcome, caliberMm: number): void {
    const isHeavy = outcome === 'citadel' || outcome === 'detonation' || outcome === 'torpedo';
    const isRicochet = outcome === 'ricochet' || outcome === 'shatter';
    const scale =
      outcome === 'detonation'
        ? 2.8
        : outcome === 'torpedo'
        ? 2.1
        : isHeavy
        ? 1.5
        : caliberMm >= 300
        ? 0.95
        : caliberMm >= 130
        ? 0.55
        : 0.32;

    // Torpedo underwater hit also throws a giant white water column!
    if (outcome === 'torpedo') {
      this.spawnWaterSplash(pos, 460);
    }

    if (isRicochet) {
      // Bright metallic spark burst
      for (let i = 0; i < 4; i++) {
        this.addParticle({
          geo: this.sphereGeo,
          color: 0xfff3a8,
          pos: pos.clone(),
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 45,
            12 + Math.random() * 25,
            (Math.random() - 0.5) * 45
          ),
          gravity: 55,
          drag: 0.4,
          maxAge: 0.55,
          startScale: 1.4 * scale,
          endScale: 0.2,
          startOpacity: 0.95,
          kind: 'spark',
        });
      }
      return;
    }

    // Fiery blast core
    const fireCount = outcome === 'detonation' ? 7 : isHeavy ? 4 : 2;
    for (let i = 0; i < fireCount; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? 0xffa030 : 0xff4514,
        pos: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6 * scale, Math.random() * 4 * scale, (Math.random() - 0.5) * 6 * scale)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 16 * scale, (10 + Math.random() * 14) * scale, (Math.random() - 0.5) * 16 * scale),
        gravity: -4,
        drag: 1.3,
        maxAge: 0.8 + Math.random() * 0.5,
        startScale: 4.0 * scale,
        endScale: 12.0 * scale,
        startOpacity: 0.95,
        kind: 'fire',
      });
    }

    // Dark smoke plume
    const smokeCount = outcome === 'detonation' ? 8 : isHeavy ? 4 : 2;
    for (let i = 0; i < smokeCount; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: 0x26292e,
        pos: pos.clone(),
        vel: new THREE.Vector3((Math.random() - 0.5) * 12 * scale, (14 + Math.random() * 12) * scale, (Math.random() - 0.5) * 12 * scale),
        gravity: -2.5,
        drag: 0.7,
        maxAge: 2.8 + Math.random() * 1.4,
        startScale: 4.5 * scale,
        endScale: 17.0 * scale,
        startOpacity: 0.72,
        kind: 'smoke',
      });
    }
  }

  public spawnFirePlume(worldPos: THREE.Vector3): void {
    // Flame
    this.addParticle({
      geo: this.sphereGeo,
      color: Math.random() < 0.5 ? 0xff7b1a : 0xffc13b,
      pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4)),
      vel: new THREE.Vector3((Math.random() - 0.5) * 4, 12 + Math.random() * 8, (Math.random() - 0.5) * 4),
      gravity: -3,
      drag: 0.8,
      maxAge: 0.65,
      startScale: 3.0,
      endScale: 5.5,
      startOpacity: 0.88,
      kind: 'fire',
    });

    // Black smoke rising above fire
    if (Math.random() < 0.65) {
      this.addParticle({
        geo: this.sphereGeo,
        color: 0x1f2226,
        pos: worldPos.clone().add(new THREE.Vector3(0, 4, 0)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 6, 14 + Math.random() * 6, (Math.random() - 0.5) * 6),
        gravity: -1.5,
        drag: 0.45,
        maxAge: 2.8,
        startScale: 3.5,
        endScale: 13.5,
        startOpacity: 0.58,
        kind: 'smoke',
      });
    }
  }

  public spawnFunnelSmoke(worldPos: THREE.Vector3, shipVel: THREE.Vector3): void {
    this.addParticle({
      geo: this.sphereGeo,
      color: 0x3b4047,
      pos: worldPos.clone(),
      vel: new THREE.Vector3(
        -shipVel.x * 0.25 + (Math.random() - 0.5) * 4,
        8 + Math.random() * 4,
        -shipVel.z * 0.25 + (Math.random() - 0.5) * 4
      ),
      gravity: -0.8,
      drag: 0.4,
      maxAge: 3.4,
      startScale: 2.6,
      endScale: 11.5,
      startOpacity: 0.34,
      kind: 'smoke',
    });
  }

  public spawnWake(worldPos: THREE.Vector3, beam: number): void {
    this.addParticle({
      geo: this.ringGeo,
      color: 0xdbeeff,
      pos: new THREE.Vector3(worldPos.x, 0.55, worldPos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 4.2,
      startScale: beam * 0.38,
      endScale: beam * 1.18,
      startOpacity: 0.34,
      kind: 'wake',
    });
  }

  public spawnTorpedoWake(worldPos: THREE.Vector3): void {
    this.addParticle({
      geo: this.ringGeo,
      color: 0xe0f7ff,
      pos: new THREE.Vector3(worldPos.x, 0.5, worldPos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 2.2,
      startScale: 2.0,
      endScale: 6.5,
      startOpacity: 0.55,
      kind: 'wake',
    });
  }

  /**
   * Massive Boiler Cold-Water Steam Explosion:
   * Superheated white-grey steam column + fiery core blast erupting from midship!
   */
  public spawnBoilerExplosion(worldPos: THREE.Vector3): void {
    // Fiery inner core
    for (let i = 0; i < 6; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? 0xffb347 : 0xff4d1a,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, 4, (Math.random() - 0.5) * 10)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 26, 22 + Math.random() * 24, (Math.random() - 0.5) * 26),
        gravity: -4,
        drag: 1.0,
        maxAge: 1.3 + Math.random() * 0.5,
        startScale: 7.5,
        endScale: 22.0,
        startOpacity: 0.95,
        kind: 'fire',
      });
    }

    // Towering white-grey superheated steam eruption!
    for (let i = 0; i < 12; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i < 8 ? 0xf1f5f9 : 0x94a3b8,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 14, 6 + Math.random() * 6, (Math.random() - 0.5) * 14)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 22, 34 + Math.random() * 28, (Math.random() - 0.5) * 22),
        gravity: -3.5,
        drag: 0.55,
        maxAge: 3.8 + Math.random() * 1.4,
        startScale: 8.5,
        endScale: 30.0,
        startOpacity: 0.85,
        kind: 'smoke',
      });
    }

    // Expanding shock ring on water surface
    this.addParticle({
      geo: this.ringGeo,
      color: 0xffffff,
      pos: new THREE.Vector3(worldPos.x, 1.2, worldPos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 2.8,
      startScale: 12,
      endScale: 72,
      startOpacity: 0.8,
      kind: 'wake',
    });
  }

  /**
   * Continuous rising bubbles, escaping steam, and foam rings while a ship sinks or capsizes!
   */
  public spawnSinkingFX(worldPos: THREE.Vector3, beam: number): void {
    // Boiling air-bubble foam ring on ocean surface
    this.addParticle({
      geo: this.ringGeo,
      color: 0xe6f6ff,
      pos: new THREE.Vector3(
        worldPos.x + (Math.random() - 0.5) * beam * 1.4,
        0.65,
        worldPos.z + (Math.random() - 0.5) * beam * 2.2
      ),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 3.0,
      startScale: beam * 0.25,
      endScale: beam * 1.35,
      startOpacity: 0.55,
      kind: 'wake',
    });

    // Escaping steam & dark oil mist from submerging hull
    if (Math.random() < 0.7) {
      this.addParticle({
        geo: this.sphereGeo,
        color: Math.random() < 0.55 ? 0xdbe4ec : 0x2c3238,
        pos: new THREE.Vector3(
          worldPos.x + (Math.random() - 0.5) * beam,
          2.0,
          worldPos.z + (Math.random() - 0.5) * beam * 1.8
        ),
        vel: new THREE.Vector3((Math.random() - 0.5) * 10, 12 + Math.random() * 10, (Math.random() - 0.5) * 10),
        gravity: -2.0,
        drag: 0.5,
        maxAge: 2.6,
        startScale: 4.5,
        endScale: 16.0,
        startOpacity: 0.52,
        kind: 'smoke',
      });
    }
  }

  /**
   * Realistic Catastrophic Magazine Detonation (like HMS Hood / Jutland):
   * - Blinding flash core
   * - Towering 100m+ fireball & black mushroom smoke column
   * - Arcing burning steel debris/sparks
   * - Expanding ocean shockwave ring
   */
  public spawnMagazineDetonation(worldPos: THREE.Vector3, shipLength: number): void {
    const scale = THREE.MathUtils.clamp(shipLength / 240, 0.35, 1.25);

    // 1. Blinding white-gold flash
    this.addParticle({
      geo: this.sphereGeo,
      color: 0xfff8d6,
      pos: worldPos.clone().add(new THREE.Vector3(0, 8 * scale, 0)),
      vel: new THREE.Vector3(0, 18 * scale, 0),
      gravity: 0,
      drag: 2.0,
      maxAge: 0.55,
      startScale: 14 * scale,
      endScale: 48 * scale,
      startOpacity: 0.98,
      kind: 'flash',
    });

    // 2. Towering fireball pillar
    for (let i = 0; i < 12; i++) {
      const rising = 26 + i * 7 + Math.random() * 18;
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 3 === 0 ? 0xffd166 : i % 3 === 1 ? 0xff6b1a : 0xd9260f,
        pos: worldPos.clone().add(
          new THREE.Vector3((Math.random() - 0.5) * 16 * scale, (4 + i * 2.5) * scale, (Math.random() - 0.5) * 16 * scale)
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 28 * scale,
          rising * scale,
          (Math.random() - 0.5) * 28 * scale
        ),
        gravity: -4.5,
        drag: 0.65,
        maxAge: 1.6 + Math.random() * 0.9,
        startScale: (8 + Math.random() * 5) * scale,
        endScale: (26 + Math.random() * 12) * scale,
        startOpacity: 0.96,
        kind: 'fire',
      });
    }

    // 3. Billowing black mushroom smoke cloud
    for (let i = 0; i < 16; i++) {
      const capSpread = i > 8 ? 36 : 16;
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 4 === 0 ? 0x3a261e : 0x16181c,
        pos: worldPos.clone().add(
          new THREE.Vector3((Math.random() - 0.5) * 20 * scale, (10 + i * 3.5) * scale, (Math.random() - 0.5) * 20 * scale)
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * capSpread * scale,
          (32 + Math.random() * 34) * scale,
          (Math.random() - 0.5) * capSpread * scale
        ),
        gravity: -2.2,
        drag: 0.42,
        maxAge: 5.0 + Math.random() * 2.2,
        startScale: 10 * scale,
        endScale: 38 * scale,
        startOpacity: 0.85,
        kind: 'smoke',
      });
    }

    // 4. Flying burning hull debris & sparks arcing outward
    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (35 + Math.random() * 65) * scale;
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? 0xffae34 : 0xffe89e,
        pos: worldPos.clone().add(new THREE.Vector3(0, 10 * scale, 0)),
        vel: new THREE.Vector3(Math.cos(ang) * spd, (38 + Math.random() * 48) * scale, Math.sin(ang) * spd),
        gravity: 52,
        drag: 0.25,
        maxAge: 1.8 + Math.random() * 0.9,
        startScale: 2.6 * scale,
        endScale: 0.5 * scale,
        startOpacity: 0.95,
        kind: 'spark',
      });
    }

    // 5. Giant ocean blast shockwave ring
    this.addParticle({
      geo: this.ringGeo,
      color: 0xfef3c7,
      pos: new THREE.Vector3(worldPos.x, 1.5, worldPos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 3.4,
      startScale: 18 * scale,
      endScale: 145 * scale,
      startOpacity: 0.88,
      kind: 'wake',
    });
  }

  /**
   * Ship-to-ship collision crunch sparks & water spray
   */
  public spawnCollisionImpact(worldPos: THREE.Vector3, severity: number): void {
    const s = THREE.MathUtils.clamp(severity, 0.4, 2.2);
    for (let i = 0; i < 8; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? 0xffd166 : 0xffffff,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6, 3, (Math.random() - 0.5) * 6)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 32 * s, (14 + Math.random() * 20) * s, (Math.random() - 0.5) * 32 * s),
        gravity: 48,
        drag: 0.4,
        maxAge: 0.85,
        startScale: 2.2 * s,
        endScale: 0.4,
        startOpacity: 0.92,
        kind: 'spark',
      });
    }
    this.addParticle({
      geo: this.ringGeo,
      color: 0xe6f6ff,
      pos: new THREE.Vector3(worldPos.x, 0.8, worldPos.z),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 0,
      maxAge: 2.4,
      startScale: 8 * s,
      endScale: 38 * s,
      startOpacity: 0.75,
      kind: 'wake',
    });
  }

  /**
   * Authentic WWII Anti-Aircraft (AA) Flak Burst in the sky:
   * Brief orange detonation spark inside a lingering black-grey flak puff!
   */
  public createAAShellMesh(fuze: AAFuzeType): THREE.Group {
    const group = new THREE.Group();
    const isContact = fuze === 'contact';
    const color =
      fuze === 'vt_proximity' ? 0xfde047 : fuze === 'timed' ? 0xff9b42 : 0xff4d3b;
    const len = isContact ? 9.5 : 13.5;
    const r = isContact ? 0.32 : 0.48;

    const boltGeo = new THREE.CylinderGeometry(r * 0.5, r, len, 5);
    boltGeo.rotateX(Math.PI / 2);
    const bolt = new THREE.Mesh(
      boltGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
    );
    group.add(bolt);
    this.scene.add(group);
    return group;
  }

  /**
   * Short bright aerial machine-gun / 20mm cannon tracer burst during fighter dogfights,
   * bomber defensive gunner fire, and AA-suppression strafing runs!
   */
  public spawnAirTracer(
    fromPos: THREE.Vector3,
    dir: THREE.Vector3,
    fleet: FleetSide,
    customColorHex?: number
  ): void {
    const color = customColorHex ?? (fleet === 'teamA' ? 0xff9248 : 0x7dd3fc);
    this.addParticle({
      geo: this.sphereGeo,
      color,
      pos: fromPos.clone(),
      vel: dir.clone().multiplyScalar(320),
      gravity: 0,
      drag: 0.2,
      maxAge: 0.32,
      startScale: 0.9,
      endScale: 0.35,
      startOpacity: 0.95,
      kind: 'spark',
    });
  }

  public spawnFlakBurst(worldPos: THREE.Vector3, isVT = false): void {
    this.addParticle({
      geo: this.sphereGeo,
      color: isVT ? 0xfef08a : 0xffb74d,
      pos: worldPos.clone(),
      vel: new THREE.Vector3(0, 0, 0),
      gravity: 0,
      drag: 1,
      maxAge: 0.20,
      startScale: 2.5,
      endScale: 5.5,
      startOpacity: 0.96,
      kind: 'flash',
    });
    this.addParticle({
      geo: this.sphereGeo,
      color: isVT ? 0x262a33 : 0x181c22,
      pos: worldPos.clone(),
      vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.5, (Math.random() - 0.5) * 4),
      gravity: -0.3,
      drag: 0.5,
      maxAge: 2.6,
      startScale: 3.8,
      endScale: 11.5,
      startOpacity: 0.74,
      kind: 'smoke',
    });
  }

  /**
   * M2 Flamethrower continuous liquid napalm jet (deadly against bunkers & entrenched defenders!)
   */
  public spawnFlamethrowerJet(fromPos: THREE.Vector3, dir: THREE.Vector3): void {
    for (let i = 0; i < 4; i++) {
      const spd = 48 + i * 16 + Math.random() * 12;
      const spread = new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        1.5 + Math.random() * 3.5,
        (Math.random() - 0.5) * 8
      );
      this.addParticle({
        geo: this.sphereGeo,
        color: i === 0 ? 0xfef08a : i <= 2 ? 0xff7b1a : 0xdc2626,
        pos: fromPos.clone().addScaledVector(dir, 3 + i * 5),
        vel: dir.clone().multiplyScalar(spd).add(spread),
        gravity: 6.5,
        drag: 1.4,
        maxAge: 0.55 + Math.random() * 0.28,
        startScale: 2.2 + i * 0.4,
        endScale: 6.8 + i * 1.1,
        startOpacity: 0.94,
        kind: 'fire',
      });
    }
    this.addParticle({
      geo: this.sphereGeo,
      color: 0x1e2024,
      pos: fromPos.clone().addScaledVector(dir, 22),
      vel: dir.clone().multiplyScalar(22).add(new THREE.Vector3(0, 12, 0)),
      gravity: -2.0,
      drag: 0.8,
      maxAge: 1.9,
      startScale: 3.5,
      endScale: 11.0,
      startOpacity: 0.62,
      kind: 'smoke',
    });
  }

  /**
   * Close-range hand grenade fragmentation blast (bright orange pop + soil & spark spray)
   */
  public spawnGrenadeBurst(worldPos: THREE.Vector3): void {
    this.addParticle({
      geo: this.sphereGeo,
      color: 0xffc857,
      pos: worldPos.clone().add(new THREE.Vector3(0, 1.5, 0)),
      vel: new THREE.Vector3(0, 8, 0),
      gravity: 0,
      drag: 2.2,
      maxAge: 0.35,
      startScale: 3.0,
      endScale: 8.5,
      startOpacity: 0.96,
      kind: 'flash',
    });
    for (let i = 0; i < 4; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i % 2 === 0 ? 0xff5a1f : 0x574c41,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 1.2, (Math.random() - 0.5) * 4)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 26, 12 + Math.random() * 14, (Math.random() - 0.5) * 26),
        gravity: 34,
        drag: 0.6,
        maxAge: 0.95 + Math.random() * 0.4,
        startScale: 2.4,
        endScale: 6.5,
        startOpacity: 0.82,
        kind: i % 2 === 0 ? 'fire' : 'smoke',
      });
    }
  }

  /**
   * 60mm / 81mm Infantry Mortar high-explosive dirt plume & fragmentation burst
   */
  public spawnMortarBlast(worldPos: THREE.Vector3): void {
    for (let i = 0; i < 3; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i === 0 ? 0xff9f1c : 0xff4d1a,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 2, (Math.random() - 0.5) * 4)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 14, 16 + Math.random() * 14, (Math.random() - 0.5) * 14),
        gravity: -2,
        drag: 1.1,
        maxAge: 0.72,
        startScale: 3.8,
        endScale: 10.5,
        startOpacity: 0.94,
        kind: 'fire',
      });
    }
    for (let i = 0; i < 4; i++) {
      this.addParticle({
        geo: this.sphereGeo,
        color: i < 2 ? 0x4b4238 : 0x26292e,
        pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, 2.5, (Math.random() - 0.5) * 5)),
        vel: new THREE.Vector3((Math.random() - 0.5) * 10, 22 + Math.random() * 14, (Math.random() - 0.5) * 10),
        gravity: 8,
        drag: 0.55,
        maxAge: 2.1 + Math.random() * 0.8,
        startScale: 4.2,
        endScale: 14.5,
        startOpacity: 0.76,
        kind: 'smoke',
      });
    }
  }

  private addParticle(opts: {
    geo: THREE.BufferGeometry;
    color: number;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    gravity: number;
    drag: number;
    maxAge: number;
    startScale: number;
    endScale: number;
    startOpacity: number;
    kind: Particle['kind'];
  }): void {
    if (this.particles.length >= this.maxParticles) {
      const oldest = this.particles.shift()!;
      this.scene.remove(oldest.mesh);
      (oldest.mesh.material as THREE.Material).dispose();
    }

    const mat = new THREE.MeshBasicMaterial({
      color: opts.color,
      transparent: true,
      opacity: opts.startOpacity,
      depthWrite: opts.kind === 'splash' || opts.kind === 'flash',
    });
    const mesh = new THREE.Mesh(opts.geo, mat);
    mesh.position.copy(opts.pos);
    mesh.scale.setScalar(opts.startScale);
    this.scene.add(mesh);

    this.particles.push({
      mesh,
      velocity: opts.vel,
      gravity: opts.gravity,
      drag: opts.drag,
      age: 0,
      maxAge: opts.maxAge,
      startScale: opts.startScale,
      endScale: opts.endScale,
      startOpacity: opts.startOpacity,
      kind: opts.kind,
    });
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }

      const t = p.age / p.maxAge;
      const damp = Math.exp(-p.drag * dt);
      p.velocity.multiplyScalar(damp);
      p.velocity.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.velocity, dt);

      const scale = THREE.MathUtils.lerp(p.startScale, p.endScale, t);
      p.mesh.scale.setScalar(scale);

      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = p.startOpacity * (1 - t * t);
    }
  }

  public clear(): void {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particles.length = 0;
  }
}
