import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createShipConfig } from './config/ships';
import { BattleConfig, DEFAULT_BATTLE_CONFIG, loadBattleConfig } from './config/battleConfig';
import { OceanEnvironment } from './scene/OceanEnvironment';
import { Battleship } from './simulation/Battleship';
import { FleetCommander } from './simulation/FleetCommander';
import { AirWingManager } from './simulation/AirWing';
import { Projectile, setBallisticGravity, stepProjectile } from './simulation/Ballistics';
import { EffectsManager } from './effects/EffectsManager';
import { BattleHUD } from './ui/BattleHUD';
import { BattleLogEntry, CameraMode, FleetRosterConfig, FleetSide } from './types';

class NavalBattleSimulation {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private ocean: OceanEnvironment;
  private effects: EffectsManager;
  private airWing: AirWingManager;
  private hud: BattleHUD;

  private battleConfig: BattleConfig = DEFAULT_BATTLE_CONFIG;
  private currentRoster: FleetRosterConfig = {
    teamA: ['bismarck', 'prinz_eugen'],
    teamB: ['hood', 'fletcher'],
  };

  private teamA: Battleship[] = [];
  private teamB: Battleship[] = [];
  private allShips: Battleship[] = [];
  private shipById: Map<string, Battleship> = new Map();
  private focusedShipId: string | null = null;
  private commanderA = new FleetCommander('teamA');
  private commanderB = new FleetCommander('teamB');
  private tacticTextA = '战列线机动';
  private tacticTextB = '战列线机动';

  private projectiles: Projectile[] = [];
  private nextProjectileId = 1;
  private collisionCooldowns: Map<string, number> = new Map();
  private logs: BattleLogEntry[] = [];

  private initialized = false;
  private inSetupScreen = true;
  private battleTime = 0;
  private timeScale = 1;
  private paused = false;
  private showRangeRings = false;
  private xrayMode = false;
  private cameraMode: CameraMode = 'overview';

  // Mission-Kill vs Sunk end-of-battle flow
  private continueUntilSunkMode = false;
  private missionKillModalShown = false;
  private finalSunkTriggered = false;
  private finalModalDelay = 0;
  private finalModalShown = false;
  private winnerFleet: FleetSide | null = null;

  private lastFrameMs = performance.now();
  private hudUpdateAccum = 0;
  private cinematicAngle = 0;

  // Range ring mouse-hover detection
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private seaPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5);
  private pointerScreen = { x: 0, y: 0, inside: false };

  constructor() {
    const container = document.getElementById('canvas-container')!;
    const hudRoot = document.getElementById('hud-root')!;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 3, 38000);
    this.camera.position.set(0, 620, 2200);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 60;
    this.controls.maxDistance = 11000;

    this.controls.addEventListener('start', () => {
      if (this.cameraMode !== 'free') {
        this.cameraMode = 'free';
        this.hud.setActiveCamera('free');
      }
    });

    this.ocean = new OceanEnvironment(this.scene);
    this.effects = new EffectsManager(this.scene);
    this.airWing = new AirWingManager(this.scene, this.effects);

    this.hud = new BattleHUD(hudRoot, {
      onCameraModeChange: (mode) => {
        this.cameraMode = mode;
        this.hud.setActiveCamera(mode);
      },
      onSelectFollowShip: (shipId) => {
        this.focusedShipId = shipId;
        this.cameraMode = 'follow';
        this.hud.setActiveCamera('follow');
      },
      onSpeedChange: (spd) => {
        this.timeScale = spd;
        this.hud.setActiveSpeed(spd);
      },
      onTogglePause: () => {
        this.paused = !this.paused;
        this.hud.setPaused(this.paused);
      },
      onToggleRangeRings: () => {
        this.showRangeRings = !this.showRangeRings;
        this.hud.setRangeRings(this.showRangeRings);
        for (const s of this.allShips) s.setRangeRingsVisible(this.showRangeRings);
        if (!this.showRangeRings) {
          this.hud.hideRangeTooltip();
        }
      },
      onToggleXRay: () => {
        this.toggleXRay();
      },
      onOpenFleetSetup: () => {
        this.inSetupScreen = true;
        this.paused = true;
        this.hud.setPaused(true);
        this.hud.showFleetSetupModal(this.currentRoster, this.battleConfig.simulation.maxShipsPerFleet);
      },
      onStartWithRoster: (roster) => {
        this.currentRoster = roster;
        this.inSetupScreen = false;
        this.startNewBattle();
      },
      onContinueUntilSunk: () => {
        this.continueUntilSunkMode = true;
        this.paused = false;
        this.hud.setPaused(false);
        this.addLog({
          time: this.battleTime,
          severity: 'info',
          text: '🔥 指令已确认：继续炮击失能敌舰，直至彻底沉没！',
        });
      },
      onRestart: () => {
        this.inSetupScreen = false;
        this.startNewBattle();
      },
    });

    window.addEventListener('resize', () => this.onResize());
    this.renderer.domElement.addEventListener('pointermove', (e) => {
      this.pointerScreen.x = e.clientX;
      this.pointerScreen.y = e.clientY;
      this.pointerScreen.inside = true;
      this.pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    this.renderer.domElement.addEventListener('pointerleave', () => {
      this.pointerScreen.inside = false;
      this.hud.hideRangeTooltip();
    });
    window.addEventListener('keydown', (e) => {
      if (this.inSetupScreen) return;
      if (e.key === 'r' || e.key === 'R') {
        this.startNewBattle();
      } else if (e.key === 'x' || e.key === 'X') {
        this.toggleXRay();
      } else if (e.key === 'h' || e.key === 'H') {
        this.hud.toggleUIHidden();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.paused = !this.paused;
        this.hud.setPaused(this.paused);
      }
    });

    // Spawn default fleet in background & open Fleet Setup so user can assign factions right away
    this.startNewBattle(true).then(() => {
      this.animate();
    });
  }

  private toggleXRay(): void {
    this.xrayMode = !this.xrayMode;
    this.hud.setXRayActive(this.xrayMode);
    for (const s of this.allShips) s.setXRayMode(this.xrayMode);
  }

  private addLog = (entry: BattleLogEntry): void => {
    this.logs.push(entry);
    if (this.logs.length > 140) {
      this.logs.shift();
    }
  };

  public async startNewBattle(openSetupOverlay = false): Promise<void> {
    this.battleConfig = await loadBattleConfig();
    setBallisticGravity(this.battleConfig.simulation.gravity);

    // Cleanup old ships & projectiles
    for (const s of this.allShips) this.scene.remove(s.model.root);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.teamA = [];
    this.teamB = [];
    this.allShips = [];
    this.shipById.clear();
    this.projectiles.length = 0;
    this.collisionCooldowns.clear();
    this.effects.clear();
    this.airWing.clear();
    this.logs.length = 0;
    this.hud.hideModal();

    this.battleTime = 0;
    this.continueUntilSunkMode = false;
    this.missionKillModalShown = false;
    this.finalSunkTriggered = false;
    this.finalModalDelay = 0;
    this.finalModalShown = false;
    this.winnerFleet = null;
    this.inSetupScreen = openSetupOverlay;
    this.paused = openSetupOverlay;
    this.hud.setPaused(this.paused);

    // Randomized battle axis & start distance
    const minD = this.battleConfig.simulation.startDistanceMin;
    const maxD = Math.max(minD + 50, this.battleConfig.simulation.startDistanceMax);
    const startDist = minD + Math.random() * (maxD - minD);
    const axisAngle = Math.random() * Math.PI * 2;
    const dirX = Math.cos(axisAngle);
    const dirZ = Math.sin(axisAngle);
    const perpX = -dirZ;
    const perpZ = dirX;
    const halfD = startDist * 0.5;
    const sideSign = Math.random() < 0.5 ? 1 : -1;

    this.commanderA = new FleetCommander('teamA', this.battleConfig.ai);
    this.commanderB = new FleetCommander('teamB', this.battleConfig.ai);

    // Spawn both fleets in authentic Single-Column Line-of-Battle (单纵阵战列线) formations!
    const spawnFleet = (fleet: FleetSide, classIds: FleetRosterConfig['teamA'], sign: number) => {
      const list: Battleship[] = [];
      // Heavy line ships first (BB/BC/CA), escorts (DD/TB) on engaged flank
      const sorted = [...classIds].sort((a, b) => {
        const rank = (c: string) =>
          c === 'yamato' || c === 'bismarck' || c === 'iowa' || c === 'hood' || c === 'warspite' || c === 'dreadnought' || c === 'derfflinger' || c === 'scharnhorst'
            ? 0
            : c === 'prinz_eugen' || c === 'emden'
            ? 1
            : c === 'enterprise' || c === 'akagi'
            ? 2
            : 3;
        return rank(a) - rank(b);
      });

      const lineHeading = Math.atan2(perpX * sideSign, perpZ * sideSign) + sign * 0.14;
      const lineFwdX = Math.sin(lineHeading);
      const lineFwdZ = Math.cos(lineHeading);
      const lineRightX = lineFwdZ;
      const lineRightZ = -lineFwdX;

      let lineIdx = 0;
      let carrierIdx = 0;
      let escortIdx = 0;
      const columnSpacing = 365;

      sorted.forEach((cid, idx) => {
        const cfg = createShipConfig(cid, fleet, idx, this.battleConfig);
        const ship = new Battleship(cfg, this.battleConfig);
        const isEscort = cfg.category === 'DD' || cfg.category === 'TB';
        const isCarrier = cfg.category === 'CV';

        let x: number;
        let z: number;
        if (isCarrier && sorted.some((c) => c !== 'enterprise' && c !== 'akagi')) {
          // Carriers deploy slightly behind the battle line in standoff air-ops position
          const rearDir = sign; // Away from enemy
          const asternDist = carrierIdx * 360 + 120;
          x = sign * dirX * (halfD + 260) + lineRightX * rearDir * 120 - lineFwdX * asternDist;
          z = sign * dirZ * (halfD + 260) + lineRightZ * rearDir * 120 - lineFwdZ * asternDist;
          carrierIdx++;
        } else if (!isEscort || sorted.every((c) => c === 'fletcher' || c === 's100' || c === 'v25')) {
          const asternDist = lineIdx * columnSpacing;
          x = sign * dirX * halfD - lineFwdX * asternDist;
          z = sign * dirZ * halfD - lineFwdZ * asternDist;
          lineIdx++;
        } else {
          const flankDir = -sign;
          const asternDist = (escortIdx - 0.5) * 260;
          x = sign * dirX * halfD + lineRightX * flankDir * 240 - lineFwdX * asternDist;
          z = sign * dirZ * halfD + lineRightZ * flankDir * 240 - lineFwdZ * asternDist;
          escortIdx++;
        }

        ship.setInitialTransform(x, z, lineHeading);
        ship.setRangeRingsVisible(this.showRangeRings);
        ship.setXRayMode(this.xrayMode);
        this.scene.add(ship.model.root);
        list.push(ship);
        this.allShips.push(ship);
        this.shipById.set(cfg.id, ship);
      });
      return list;
    };

    this.teamA = spawnFleet('teamA', this.currentRoster.teamA, -1);
    this.teamB = spawnFleet('teamB', this.currentRoster.teamB, 1);
    this.focusedShipId = this.teamA[0]?.config.id ?? null;

    this.addLog({
      time: 0,
      severity: 'info',
      text: `⚔ 舰队遭遇战打响！红方 ${this.teamA.length} 艘 vs 蓝方 ${this.teamB.length} 艘，初始距离 ${Math.round(startDist)} m。`,
    });

    const { mid, span } = this.computeFleetBounds();
    const overviewOffset = this.computeOverviewDistance(span);
    this.controls.target.copy(mid);
    this.camera.position
      .copy(mid)
      .add(new THREE.Vector3(perpX * overviewOffset.dist, overviewOffset.height, perpZ * overviewOffset.dist));
    this.camera.lookAt(mid);
    this.cameraMode = 'overview';
    this.hud.setActiveCamera('overview');
    this.hud.update(this.teamA, this.teamB, this.focusedShipId, 0, this.logs, this.continueUntilSunkMode);
    this.initialized = true;

    if (openSetupOverlay) {
      this.hud.showFleetSetupModal(this.currentRoster, this.battleConfig.simulation.maxShipsPerFleet);
    }
  }

  private pickTargetFor(ship: Battleship): Battleship | null {
    const enemies = ship.config.fleet === 'teamA' ? this.teamB : this.teamA;
    // Mission-killed ships NEVER lose aggro! Only a minor 180m tie-breaker favors active threats at equal range.
    let best: Battleship | null = null;
    let bestScore = Infinity;

    for (const e of enemies) {
      if (e.isSinking()) continue;
      const dist = ship.position.distanceTo(e.position);
      const tieBreaker = e.statusState === 'mission_kill' ? 180 : 0;
      const score = dist + tieBreaker;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private stepSimulation(dt: number): void {
    this.battleTime += dt;
    const getWave = (x: number, z: number, t: number) => this.ocean.getWaveHeight(x, z, t);

    // 1. Fleet Admirals compute Line-of-Battle & Crossing-the-T orders!
    const onTCross = (fleetName: string) => {
      this.addLog({
        time: this.battleTime,
        severity: 'info',
        text: `⚓ ${fleetName} 战列线成功抢占 T 字有利阵位，全舰舷侧齐射压制敌方先导舰！`,
      });
    };
    const stateA = this.commanderA.computeOrders(dt, this.battleTime, this.teamA, this.teamB, onTCross);
    const stateB = this.commanderB.computeOrders(dt, this.battleTime, this.teamB, this.teamA, onTCross);
    this.tacticTextA = stateA.tacticSummary;
    this.tacticTextB = stateB.tacticSummary;

    // Include ALL floating ships (including stationary mission-killed ships!) in predictive CPA collision avoidance
    const obstacles = this.allShips
      .filter((s) => !s.isSinking())
      .map((s) => ({
        id: s.config.id,
        position: s.position,
        velocity: s.velocity,
        length: s.config.length,
        isDisabled: s.statusState === 'mission_kill',
      }));

    for (const ship of this.allShips) {
      const target = this.pickTargetFor(ship);
      const fleetOrder =
        ship.config.fleet === 'teamA'
          ? stateA.orders.get(ship.config.id)
          : stateB.orders.get(ship.config.id);

      const activeAirborne = this.airWing.getActiveCountForCarrier(ship.config.id);
      const ev = ship.update(
        dt,
        this.battleTime,
        target,
        obstacles,
        fleetOrder,
        getWave,
        this.addLog,
        activeAirborne
      );

      // Carrier Strike & Fighter CAP Launches!
      if (ship.config.airWing) {
        if (target) {
          const wave = ship.tryLaunchAirWave(dt, target, activeAirborne);
          if (wave) {
            this.airWing.launchSquadron(ship, target, wave.role, wave.count, this.battleTime, this.addLog);
          }
        }
        const activeFighters = this.airWing.getActiveFightersForCarrier(ship.config.id);
        const capCount = ship.tryLaunchFighterCAP(dt, activeFighters);
        if (capCount > 0) {
          this.airWing.launchSquadron(ship, null, 'fighter', capCount, this.battleTime, this.addLog);
        }
      }

      for (const f of ev.firedShells) {
        this.spawnProjectile(ship, f.muzzlePos, f.velocity, f.turret.spec);
      }

      if (ev.boilerExplosionPos) {
        this.effects.spawnBoilerExplosion(ev.boilerExplosionPos);
      }
      if (ev.detonationPos) {
        this.effects.spawnMagazineDetonation(ev.detonationPos, ship.config.length);
      }
      if (ev.emitSinkingFx) {
        this.effects.spawnSinkingFX(ship.position, ship.config.beam);
      }

      // Wakes, funnel smoke, and active compartment fire plumes
      if (ship.consumeWakeInterval(dt)) {
        const sternWorld = new THREE.Vector3(0, 0, -ship.config.length * 0.45).applyMatrix4(ship.model.root.matrixWorld);
        this.effects.spawnWake(sternWorld, ship.config.beam);
      }

      if (ship.consumeSmokeInterval(dt)) {
        if (!ship.isSinking()) {
          for (const tip of ship.model.funnelTips) {
            const worldTip = tip.clone().applyMatrix4(ship.model.hullGroup.matrixWorld);
            this.effects.spawnFunnelSmoke(worldTip, ship.velocity);
          }
        }
        for (const comp of ship.damage.compartments) {
          if (comp.fireIntensity > 0.08) {
            const fireLocal = new THREE.Vector3(
              comp.center.x,
              Math.max(ship.config.freeboard + 1.2, comp.localBox.maxY),
              comp.center.z
            );
            const fireWorld = fireLocal.applyMatrix4(ship.model.hullGroup.matrixWorld);
            this.effects.spawnFirePlume(fireWorld);
          }
        }
      }
    }

    // Physical Ship-to-Ship Collision Solver (displacement mass ratio + armor ratio + collision damage!)
    for (const [key, cd] of this.collisionCooldowns.entries()) {
      if (cd - dt <= 0) this.collisionCooldowns.delete(key);
      else this.collisionCooldowns.set(key, cd - dt);
    }

    for (let i = 0; i < this.allShips.length; i++) {
      const a = this.allShips[i];
      if (a.isSinking()) continue;
      for (let j = i + 1; j < this.allShips.length; j++) {
        const b = this.allShips[j];
        if (b.isSinking()) continue;
        const dx = b.position.x - a.position.x;
        const dz = b.position.z - a.position.z;
        const d = Math.hypot(dx, dz);
        const minHullDist = (a.config.beam + b.config.beam) * 0.95 + 14;
        if (d > 0.1 && d < minHullDist) {
          const pairKey = `${a.config.id}|${b.config.id}`;
          const contactPt = new THREE.Vector3(
            (a.position.x + b.position.x) * 0.5,
            2.5,
            (a.position.z + b.position.z) * 0.5
          );
          const relSpeed = a.velocity.distanceTo(b.velocity);

          if (!this.collisionCooldowns.has(pairKey) && relSpeed > 2.5) {
            this.collisionCooldowns.set(pairKey, 4.0);
            a.applyCollisionImpact(b, contactPt, relSpeed, this.battleTime, this.addLog);
            b.applyCollisionImpact(a, contactPt, relSpeed, this.battleTime, this.addLog);
            this.effects.spawnCollisionImpact(contactPt, relSpeed / 16);
          }

          // Momentum-weighted hull separation (heavy BB barely budges, tiny TB gets shoved aside!)
          const totalMass = a.config.displacementTons + b.config.displacementTons;
          const shareA = b.config.displacementTons / totalMass;
          const shareB = a.config.displacementTons / totalMass;
          const push = minHullDist - d;
          const nx = dx / d;
          const nz = dz / d;
          a.position.x -= nx * push * shareA;
          a.position.z -= nz * push * shareA;
          b.position.x += nx * push * shareB;
          b.position.z += nz * push * shareB;
          a.model.root.position.x = a.position.x;
          a.model.root.position.z = a.position.z;
          b.model.root.position.x = b.position.x;
          b.model.root.position.z = b.position.z;
        }
      }
    }

    // Step 3D Carrier Air Wings, AA Flak Interception, and Spawn Dropped Bombs/Torpedoes!
    const airDrops = this.airWing.update(
      dt,
      this.battleTime,
      this.allShips,
      getWave,
      this.addLog,
      this.battleConfig.simulation.aaRange
    );
    for (const drop of airDrops) {
      this.spawnProjectile(drop.carrier, drop.position, drop.velocity, drop.spec);
      drop.carrier.stats.shotsFired++;
      if (drop.spec.shellType === 'TORP') drop.carrier.stats.torpedoesFired++;
      else drop.carrier.stats.mainShots++;
    }

    // Step projectiles & check hits against ANY enemy ship
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      stepProjectile(p, dt);

      if (p.isTorpedo) {
        p.wakeAccum += dt;
        if (p.wakeAccum >= 0.09) {
          p.wakeAccum = 0;
          this.effects.spawnTorpedoWake(p.position);
        }
      }

      const attacker = this.shipById.get(p.ownerId);
      const enemyFleet = p.ownerFleet === 'teamA' ? this.teamB : this.teamA;

      let hit = false;
      if (attacker) {
        for (const target of enemyFleet) {
          if (target.isSinking()) continue;
          const hitRes = target.checkProjectileHit(p, this.battleTime, attacker, this.addLog);
          if (hitRes && hitRes.hit) {
            if (hitRes.outcome === 'detonation') {
              this.effects.spawnMagazineDetonation(hitRes.worldPoint, target.config.length);
            } else {
              this.effects.spawnHitExplosion(hitRes.worldPoint, hitRes.outcome, p.spec.caliberMm);
            }
            p.alive = false;
            hit = true;
            break;
          }
        }
      }

      if (!hit && !p.isTorpedo) {
        const seaY = this.ocean.getWaveHeight(p.position.x, p.position.z, this.battleTime);
        if (p.position.y <= seaY) {
          this.effects.spawnWaterSplash(
            new THREE.Vector3(p.position.x, seaY, p.position.z),
            p.spec.caliberMm
          );
          p.alive = false;
        }
      }

      if (!p.alive) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    this.effects.update(dt);

    // ===== Battle Outcome Evaluation: Mission Kill Choice vs Complete Sinking =====
    const teamAAllSunk = this.teamA.every((s) => s.isSinking());
    const teamBAllSunk = this.teamB.every((s) => s.isSinking());

    if (!this.finalSunkTriggered && (teamAAllSunk || teamBAllSunk)) {
      this.finalSunkTriggered = true;
      this.winnerFleet = teamAAllSunk ? 'teamB' : 'teamA';
      this.finalModalDelay = this.battleConfig.simulation.endModalDelaySec;
    }

    if (this.finalSunkTriggered && !this.finalModalShown) {
      this.finalModalDelay -= dt;
      if (this.finalModalDelay <= 0) {
        this.finalModalShown = true;
        this.hud.showBattleEndModal(this.winnerFleet!, this.teamA, this.teamB, this.battleTime);
      }
      return;
    }

    // If not all sunk yet, check if one entire fleet is Mission Killed (combat ineffective while still floating!)
    if (!this.continueUntilSunkMode && !this.missionKillModalShown) {
      const teamAOut = this.teamA.every((s) => s.isOutOfAction());
      const teamBOut = this.teamB.every((s) => s.isOutOfAction());
      if (teamAOut || teamBOut) {
        this.missionKillModalShown = true;
        this.paused = true;
        this.hud.setPaused(true);
        const winner: FleetSide = teamAOut ? 'teamB' : 'teamA';
        const loser: FleetSide = teamAOut ? 'teamA' : 'teamB';
        const loserShips = loser === 'teamA' ? this.teamA : this.teamB;
        this.hud.showMissionKillChoiceModal(winner, loser, loserShips, this.battleTime);
      }
    }
  }

  private spawnProjectile(
    attacker: Battleship,
    muzzlePos: THREE.Vector3,
    velocity: THREE.Vector3,
    spec: Projectile['spec']
  ): void {
    const isTorpedo = spec.shellType === 'TORP';
    const mesh = this.effects.createShellMesh(spec);
    const spawnPos = isTorpedo ? new THREE.Vector3(muzzlePos.x, -0.6, muzzlePos.z) : muzzlePos.clone();
    mesh.position.copy(spawnPos);

    if (!isTorpedo) {
      const dir = velocity.clone().normalize();
      this.effects.spawnMuzzleFlash(muzzlePos, dir, spec.caliberMm);
    }

    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerId: attacker.config.id,
      ownerFleet: attacker.config.fleet,
      spec,
      isTorpedo,
      position: spawnPos,
      prevPosition: spawnPos.clone(),
      velocity: velocity.clone(),
      initialSpeed: velocity.length(),
      distanceTraveled: 0,
      age: 0,
      maxAge: isTorpedo ? 38 : 20,
      alive: true,
      mesh,
      wakeAccum: 0,
    });
  }

  private computeFleetBounds(): { mid: THREE.Vector3; span: number } {
    const active = this.allShips.filter((s) => !s.isSinking());
    const list = active.length > 0 ? active : this.allShips;
    const mid = new THREE.Vector3();
    for (const s of list) mid.add(s.position);
    mid.divideScalar(Math.max(1, list.length));

    let maxSpan = 600;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        maxSpan = Math.max(maxSpan, list[i].position.distanceTo(list[j].position));
      }
    }
    return { mid, span: maxSpan };
  }

  private computeOverviewDistance(span: number): { dist: number; height: number } {
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * this.camera.aspect);
    const neededHalfSpan = (span + 540) * 0.5;
    const camDist = Math.max(720, neededHalfSpan / (Math.tan(hFovRad / 2) * 0.78));
    const camHeight = Math.max(260, camDist * 0.36);
    return { dist: camDist, height: camHeight };
  }

  private updateCamera(realDt: number): void {
    const { mid, span } = this.computeFleetBounds();
    this.ocean.update(this.battleTime, mid);

    if (this.cameraMode === 'free') {
      this.controls.update();
      return;
    }

    const lerpRate = Math.min(1, realDt * 2.8);

    if (this.cameraMode === 'overview') {
      const a0 = this.teamA[0]?.position ?? new THREE.Vector3(-400, 0, 0);
      const b0 = this.teamB[0]?.position ?? new THREE.Vector3(400, 0, 0);
      const axis = new THREE.Vector3().subVectors(b0, a0);
      if (axis.lengthSq() < 1) axis.set(1, 0, 0);
      axis.normalize();
      const perp = new THREE.Vector3(-axis.z, 0, axis.x);
      const { dist: camDist, height: camHeight } = this.computeOverviewDistance(span);
      const desiredPos = mid.clone().addScaledVector(perp, camDist).add(new THREE.Vector3(0, camHeight, 0));

      this.controls.target.lerp(mid, lerpRate);
      this.camera.position.lerp(desiredPos, lerpRate * 0.7);
      this.camera.lookAt(this.controls.target);
    } else if (this.cameraMode === 'cinematic') {
      this.cinematicAngle += realDt * 0.14;
      const radius = Math.max(540, span * 0.72);
      const desiredPos = new THREE.Vector3(
        mid.x + Math.cos(this.cinematicAngle) * radius,
        160 + Math.sin(this.cinematicAngle * 0.7) * 65,
        mid.z + Math.sin(this.cinematicAngle) * radius
      );
      this.controls.target.lerp(mid, lerpRate);
      this.camera.position.lerp(desiredPos, lerpRate * 0.65);
      this.camera.lookAt(this.controls.target);
    } else if (this.cameraMode === 'follow') {
      const focusShip =
        (this.focusedShipId ? this.shipById.get(this.focusedShipId) : undefined) ?? this.allShips[0];
      if (!focusShip) return;
      const target = this.pickTargetFor(focusShip);
      const toEnemy = target
        ? new THREE.Vector3().subVectors(target.position, focusShip.position).normalize()
        : new THREE.Vector3(Math.sin(focusShip.heading), 0, Math.cos(focusShip.heading));

      const backDist = Math.max(110, focusShip.config.length * 1.05);
      const height = Math.max(42, focusShip.config.length * 0.34);
      const desiredPos = focusShip.position
        .clone()
        .addScaledVector(toEnemy, -backDist)
        .add(new THREE.Vector3(0, height, 0));
      const lookAtPt = target
        ? focusShip.position.clone().lerp(target.position, 0.25)
        : focusShip.position.clone();
      lookAtPt.y = focusShip.config.freeboard * 1.2;

      this.controls.target.lerp(lookAtPt, lerpRate * 1.4);
      this.camera.position.lerp(desiredPos, lerpRate * 1.2);
      this.camera.lookAt(this.controls.target);
    }
  }

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    if (!this.initialized) return;

    const now = performance.now();
    const realDt = Math.min((now - this.lastFrameMs) / 1000, 0.08);
    this.lastFrameMs = now;

    if (!this.paused) {
      const scaledDt = realDt * this.timeScale;
      const maxSubStep = 0.04;
      let remaining = scaledDt;
      while (remaining > 0.0001) {
        const step = Math.min(remaining, maxSubStep);
        this.stepSimulation(step);
        remaining -= step;
      }
    }

    this.updateCamera(realDt);
    this.updateRangeRingHover();
    this.renderer.render(this.scene, this.camera);

    this.hudUpdateAccum += realDt;
    if (this.hudUpdateAccum >= 0.12) {
      this.hudUpdateAccum = 0;
      this.hud.update(
        this.teamA,
        this.teamB,
        this.focusedShipId,
        this.battleTime,
        this.logs,
        this.continueUntilSunkMode,
        this.tacticTextA,
        this.tacticTextB
      );
    }
  };

  /**
   * Detects when mouse cursor approaches any visible weapon range ring edge,
   * highlights that 3D ring, and shows a tooltip with the owning ship & weapon!
   */
  private updateRangeRingHover(): void {
    if (!this.showRangeRings || !this.pointerScreen.inside || this.inSetupScreen) {
      this.hud.hideRangeTooltip();
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitPt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.seaPlane, hitPt)) {
      this.hud.hideRangeTooltip();
      return;
    }

    // Zoom-adaptive edge capture threshold (generous when zoomed far out, precise up close!)
    const threshold = Math.max(48, this.camera.position.y * 0.065);
    let bestMatch: {
      ship: Battleship;
      ringIdx: number;
      diff: number;
    } | null = null;

    for (const ship of this.allShips) {
      if (ship.isSinking()) continue;
      const distToShip = Math.hypot(hitPt.x - ship.position.x, hitPt.z - ship.position.z);
      ship.model.rangeRings.forEach((ring, idx) => {
        const mat = ring.line.material as THREE.LineBasicMaterial;
        mat.opacity = ring.baseOpacity;
        const diff = Math.abs(distToShip - ring.radius);
        if (diff <= threshold && (!bestMatch || diff < bestMatch.diff)) {
          bestMatch = { ship, ringIdx: idx, diff };
        }
      });
    }

    if (bestMatch) {
      const { ship, ringIdx } = bestMatch as { ship: Battleship; ringIdx: number; diff: number };
      const ring = ship.model.rangeRings[ringIdx];
      (ring.line.material as THREE.LineBasicMaterial).opacity = 0.98;
      this.hud.showRangeTooltip(
        this.pointerScreen.x,
        this.pointerScreen.y,
        ship,
        ring.weaponLabel,
        ring.detail
      );
    } else {
      this.hud.hideRangeTooltip();
    }
  }

  private onResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

new NavalBattleSimulation();
