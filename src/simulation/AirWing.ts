import * as THREE from 'three';
import { AAFuzeType, AircraftModelId, AircraftModelSpec, BattleLogEntry, FleetSide, SelectableUnitInfo, TurretSpec } from '../types';
import { getAircraftModel } from '../config/aircraft';
import { Battleship } from './Battleship';
import { EffectsManager } from '../effects/EffectsManager';
import { BALLISTIC_GRAVITY, normalizeAngle } from './Ballistics';
import {
  AircraftDamageState,
  applyAircraftModularHit,
  createAircraftDamage,
  formatAircraftDamageSummary,
  getAircraftModulePills,
  getModuleColorHex,
  stepAircraftDamage,
} from './ModularDamage';

export type AircraftRole = 'dive_bomber' | 'torp_bomber' | 'fighter';

export interface AirOrdnanceDrop {
  carrier: Battleship | null;
  fleet: FleetSide;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  spec: TurretSpec;
}

interface AircraftUnit {
  id: number;
  squadronId: number;
  slotIndex: number;
  carrier: Battleship | null;
  homePos: THREE.Vector3;
  fleet: FleetSide;
  role: AircraftRole;
  modelName: string;
  modelSpec?: AircraftModelSpec;
  targetShip: Battleship | null;
  targetGroundPos: THREE.Vector3 | null;
  targetPlaneId: number | null;
  state: 'queued' | 'takeoff' | 'form_up' | 'approach' | 'attack' | 'dogfight' | 'cap' | 'rtb' | 'crashing';
  launchDelay: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  speed: number;
  damage: AircraftDamageState;
  age: number;
  stateTimer: number;
  gunCooldown: number;
  droppedOrdnance: boolean;
  vOffset: THREE.Vector3;
  /** Per-plane tactical angle offset (rad) for torpedo anvil/fan attacks & staggered dive entries */
  attackAngleOffset: number;
  smokeAccum: number;
  mesh: THREE.Group;
  ordnanceMesh: THREE.Object3D | null;
  partVisuals: {
    baseColorHex: number;
    fuselageMat: THREE.MeshStandardMaterial;
    leftWingGroup: THREE.Group;
    leftWingMat: THREE.MeshStandardMaterial;
    rightWingGroup: THREE.Group;
    rightWingMat: THREE.MeshStandardMaterial;
    tailMat: THREE.MeshStandardMaterial;
  };
}

interface AAProjectile {
  id: number;
  ownerShip: Battleship | null;
  ownerLabel?: string;
  fleet: FleetSide;
  fuze: AAFuzeType;
  position: THREE.Vector3;
  prevPosition: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  /** Mechanical clockwork fuze burst time (computed by ship's AA fire-control director!) */
  fuzeTime: number;
  maxAge: number;
  blastRadius: number;
  damage: number;
  mesh: THREE.Group;
}

export class AirWingManager {
  private scene: THREE.Scene;
  private effects: EffectsManager;
  private units: AircraftUnit[] = [];
  private aaProjectiles: AAProjectile[] = [];
  private turretAAReload = new Map<string, number>();
  private nextId = 1;
  private nextSquadronId = 1;
  private nextAAId = 1;
  private xrayMode = false;

  constructor(scene: THREE.Scene, effects: EffectsManager) {
    this.scene = scene;
    this.effects = effects;
  }

  public setXRayMode(enabled: boolean): void {
    this.xrayMode = enabled;
    for (const u of this.units) {
      this.syncAircraftVisualDamage(u);
    }
  }

  public getActiveCountForCarrier(carrierId: string): number {
    let n = 0;
    for (const u of this.units) {
      if (u.carrier?.config.id === carrierId && u.state !== 'crashing') n++;
    }
    return n;
  }

  public getActiveStrikeCountForCarrier(carrierId: string): number {
    let n = 0;
    for (const u of this.units) {
      if (u.carrier?.config.id === carrierId && u.role !== 'fighter' && u.state !== 'crashing') n++;
    }
    return n;
  }

  public getActiveFightersForCarrier(carrierId: string): number {
    let n = 0;
    for (const u of this.units) {
      if (u.carrier?.config.id === carrierId && u.role === 'fighter' && u.state !== 'crashing') n++;
    }
    return n;
  }

  private buildAircraftMesh(
    fleet: FleetSide,
    role: AircraftRole,
    style: 'usn_midway' | 'usn_late' | 'usn_corsair' | 'ijn_midway' | 'ijn_late' | 'rn'
  ): {
    mesh: THREE.Group;
    ordnanceMesh: THREE.Object3D | null;
    partVisuals: AircraftUnit['partVisuals'];
  } {
    const g = new THREE.Group();
    const isFighter = role === 'fighter';
    const isIJN = style === 'ijn_midway' || style === 'ijn_late';
    const isCorsair = style === 'usn_corsair' && isFighter;
    const scale = isFighter ? 0.78 : role === 'torp_bomber' ? 1.06 : 0.98;

    // Historically distinctive WWII aircraft liveries!
    let bodyColor = 0x4f759b;
    if (style === 'usn_corsair') {
      bodyColor = isFighter ? 0x1d3557 : 0x2b4c72; // Deep Glossy Sea Blue (F4U Corsair / SB2C)
    } else if (style === 'usn_late') {
      bodyColor = isFighter ? 0x2f547a : 0x446a8f; // 1943+ USN Tri-Color Sea Blue (F6F / TBF)
    } else if (style === 'usn_midway') {
      bodyColor = isFighter ? 0x527699 : 0x6083a4; // 1942 Midway Blue-Grey (F4F / SBD-3 / TBD-1)
    } else if (style === 'ijn_midway') {
      bodyColor = isFighter ? 0xcfd4be : 0x4f6d4c; // Iconic Pale Grey-Green A6M2 Zero & Dark Green D3A/B5N!
    } else if (style === 'ijn_late') {
      bodyColor = isFighter ? 0x3b573b : 0x364f39; // Late-war IJN Dark Green (A6M5 / D4Y / B6N)
    } else if (style === 'rn') {
      bodyColor = isFighter ? 0x5f737d : 0x55686d; // Royal Navy Extra Dark Sea Grey
    }
    const accentColor = fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;

    const fuselageMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.45, metalness: 0.38 });
    const leftWingMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.45, metalness: 0.38 });
    const rightWingMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.45, metalness: 0.38 });
    const tailMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.45, metalness: 0.38 });
    const accentMat = new THREE.MeshBasicMaterial({ color: accentColor });
    const roundelMat = new THREE.MeshBasicMaterial({ color: isIJN ? 0xdc2626 : 0xf1f5f9 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x1e242c });

    const fuseGeo = new THREE.CylinderGeometry(0.45 * scale, 0.72 * scale, 10.5 * scale, 7);
    fuseGeo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(fuseGeo, fuselageMat));

    // Separate Left & Right Wing groups so snapped wings visibly shear off in 3D!
    const leftWingGroup = new THREE.Group();
    const rightWingGroup = new THREE.Group();

    if (isCorsair) {
      // Iconic F4U Corsair W-shaped Inverted Gull Wing!
      const lwIn = new THREE.Mesh(new THREE.BoxGeometry(2.8 * scale, 0.30 * scale, 2.5 * scale), leftWingMat);
      lwIn.position.set(-1.3 * scale, -0.35 * scale, 1.0 * scale);
      lwIn.rotation.z = 0.28;
      leftWingGroup.add(lwIn);
      const lwOut = new THREE.Mesh(new THREE.BoxGeometry(5.0 * scale, 0.28 * scale, 2.2 * scale), leftWingMat);
      lwOut.position.set(-4.8 * scale, 0.1 * scale, 1.0 * scale);
      lwOut.rotation.z = -0.16;
      leftWingGroup.add(lwOut);

      const rwIn = new THREE.Mesh(new THREE.BoxGeometry(2.8 * scale, 0.30 * scale, 2.5 * scale), rightWingMat);
      rwIn.position.set(1.3 * scale, -0.35 * scale, 1.0 * scale);
      rwIn.rotation.z = -0.28;
      rightWingGroup.add(rwIn);
      const rwOut = new THREE.Mesh(new THREE.BoxGeometry(5.0 * scale, 0.28 * scale, 2.2 * scale), rightWingMat);
      rwOut.position.set(4.8 * scale, 0.1 * scale, 1.0 * scale);
      rwOut.rotation.z = 0.16;
      rightWingGroup.add(rwOut);
    } else {
      const lwMesh = new THREE.Mesh(new THREE.BoxGeometry(7.25 * scale, 0.30 * scale, 2.5 * scale), leftWingMat);
      lwMesh.position.set(-3.62 * scale, 0.1, 1.0 * scale);
      leftWingGroup.add(lwMesh);
      const rwMesh = new THREE.Mesh(new THREE.BoxGeometry(7.25 * scale, 0.30 * scale, 2.5 * scale), rightWingMat);
      rwMesh.position.set(3.62 * scale, 0.1, 1.0 * scale);
      rightWingGroup.add(rwMesh);
    }

    // National wing insignia (IJN Hinomaru Red Sun / Allied White Star Bar) + Fleet-colored wingtips
    const roundelGeo = new THREE.CylinderGeometry(0.85 * scale, 0.85 * scale, 0.36 * scale, 10);
    const lRoundel = new THREE.Mesh(roundelGeo, roundelMat);
    lRoundel.position.set(-4.1 * scale, 0.14, 1.0 * scale);
    leftWingGroup.add(lRoundel);
    const rRoundel = new THREE.Mesh(roundelGeo, roundelMat);
    rRoundel.position.set(4.1 * scale, 0.14, 1.0 * scale);
    rightWingGroup.add(rRoundel);

    const lwTip = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.35 * scale, 2.1 * scale), accentMat);
    lwTip.position.set(-6.5 * scale, 0.12, 1.0 * scale);
    leftWingGroup.add(lwTip);
    const rwTip = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.35 * scale, 2.1 * scale), accentMat);
    rwTip.position.set(6.5 * scale, 0.12, 1.0 * scale);
    rightWingGroup.add(rwTip);

    g.add(leftWingGroup);
    g.add(rightWingGroup);

    const hTail = new THREE.Mesh(new THREE.BoxGeometry(4.8 * scale, 0.24 * scale, 1.2 * scale), tailMat);
    hTail.position.set(0, 0.25, -4.5 * scale);
    g.add(hTail);

    const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 2.0 * scale, 1.5 * scale), accentMat);
    vFin.position.set(0, 1.1 * scale, -4.5 * scale);
    g.add(vFin);

    const prop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45 * scale, 1.45 * scale, 0.12, 10),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 })
    );
    prop.rotation.x = Math.PI / 2;
    prop.position.set(0, 0, 5.4 * scale);
    g.add(prop);

    let ordnanceMesh: THREE.Object3D | null = null;
    if (!isFighter) {
      const ordGeo =
        role === 'torp_bomber'
          ? new THREE.CylinderGeometry(0.32, 0.32, 5.2, 6)
          : new THREE.SphereGeometry(0.65, 6, 6);
      if (role === 'torp_bomber') ordGeo.rotateX(Math.PI / 2);
      ordnanceMesh = new THREE.Mesh(ordGeo, darkMat);
      ordnanceMesh.position.set(0, -1.0, 0.8);
      g.add(ordnanceMesh);
    }

    g.visible = false;
    this.scene.add(g);
    return {
      mesh: g,
      ordnanceMesh,
      partVisuals: {
        baseColorHex: bodyColor,
        fuselageMat,
        leftWingGroup,
        leftWingMat,
        rightWingGroup,
        rightWingMat,
        tailMat,
      },
    };
  }

  private syncAircraftVisualDamage(u: AircraftUnit): void {
    const pv = u.partVisuals;
    const d = u.damage;
    pv.leftWingGroup.visible = d.snappedWing !== 'left';
    pv.rightWingGroup.visible = d.snappedWing !== 'right';

    if (this.xrayMode) {
      const engOrFuel = Math.min(d.engine, d.fuelTank);
      pv.fuselageMat.color.setHex(getModuleColorHex(engOrFuel, d.fuelFire, d.engine <= 0.05 || !d.pilotAlive));
      pv.leftWingMat.color.setHex(getModuleColorHex(d.leftWing, false, d.leftWing <= 0.05));
      pv.rightWingMat.color.setHex(getModuleColorHex(d.rightWing, false, d.rightWing <= 0.05));
      pv.tailMat.color.setHex(getModuleColorHex(d.tail, false, d.tail <= 0.05));
    } else {
      pv.fuselageMat.color.setHex(d.fuelFire ? 0x6b2c1a : pv.baseColorHex);
      pv.leftWingMat.color.setHex(pv.baseColorHex);
      pv.rightWingMat.color.setHex(pv.baseColorHex);
      pv.tailMat.color.setHex(pv.baseColorHex);
    }
  }

  /**
   * Generates authentic WWII multi-element aerial formations:
   * - 8-plane / 4-plane: US Navy Finger-Four divisions in stepped echelon
   * - 6-plane / 9-plane: Classic 3-ship Vic (品字形) elements in stepped echelon
   */
  private buildFormationOffsets(count: number, role: AircraftRole): THREE.Vector3[] {
    const slots: THREE.Vector3[] = [];
    const useFingerFour = count === 4 || count === 8;

    if (useFingerFour) {
      const f4Base: Array<[number, number, number]> = [
        [0, 0, 0],
        [34, -2, -26],
        [-38, -4, -34],
        [-72, -6, -60],
      ];
      for (let i = 0; i < count; i++) {
        const div = Math.floor(i / 4);
        const idx = i % 4;
        const [bx, by, bz] = f4Base[idx];
        const divSide = div % 2 === 0 ? 1 : -1;
        slots.push(
          new THREE.Vector3(
            bx + div * 52 * divSide,
            by - div * 16,
            bz - div * 95
          )
        );
      }
      return slots;
    }

    // Classic 3-ship Vic (品字形) elements (ideal for 3, 6, 9-plane Chutai / Squadron!)
    const vicBase: Array<[number, number, number]> = [
      [0, 0, 0],
      [-34, -2, -28],
      [34, -2, -28],
    ];
    const spacingZ = role === 'fighter' ? 80 : 92;
    for (let i = 0; i < count; i++) {
      const elem = Math.floor(i / 3);
      const idx = i % 3;
      const [bx, by, bz] = vicBase[idx];
      const lateralShift = elem === 0 ? 0 : elem % 2 === 1 ? -58 : 58;
      slots.push(
        new THREE.Vector3(
          bx + lateralShift,
          by - elem * 14,
          bz - elem * spacingZ
        )
      );
    }
    return slots;
  }

  public launchSquadron(
    carrier: Battleship,
    target: Battleship | null,
    role: AircraftRole,
    count: number,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    groundTargetPos: THREE.Vector3 | null = null
  ): void {
    const spec = carrier.config.airWing;
    if (!spec) return;

    const squadronId = this.nextSquadronId++;
    const fwd = new THREE.Vector3(Math.sin(carrier.heading), 0, Math.cos(carrier.heading));
    const deckY = carrier.config.freeboard + 2.6;
    const vSlots = this.buildFormationOffsets(count, role);

    const planeModelId =
      role === 'fighter'
        ? spec.fighterModelId
        : role === 'dive_bomber'
        ? spec.diveBomberModelId
        : spec.torpBomberModelId;
    const planeModel = planeModelId ? getAircraftModel(planeModelId) : undefined;
    const planeLabel =
      role === 'fighter'
        ? spec.fighterName
        : role === 'dive_bomber'
        ? spec.diveBomberName
        : spec.torpBomberName;

    for (let i = 0; i < count; i++) {
      const startPos = carrier.position.clone().addScaledVector(fwd, -60);
      startPos.y = deckY;

      const airStyle =
        planeModel?.style ??
        spec.airframeStyle ??
        (carrier.config.nation === '美国' ? 'usn_late' : carrier.config.nation === '英国' ? 'rn' : 'ijn_midway');
      const { mesh, ordnanceMesh, partVisuals } = this.buildAircraftMesh(carrier.config.fleet, role, airStyle);
      mesh.position.copy(startPos);

      // Alternating left/right anvil fan angle for torpedo bombers, subtle spread for dive bombers
      const sideSign = i % 2 === 0 ? 1 : -1;
      const rank = Math.floor(i / 2);
      const attackAngleOffset =
        role === 'torp_bomber'
          ? sideSign * (0.28 + Math.min(3, rank) * 0.14)
          : sideSign * (0.08 + Math.min(3, rank) * 0.06);

      const unit: AircraftUnit = {
        id: this.nextId++,
        squadronId,
        slotIndex: i,
        carrier,
        homePos: carrier.position.clone(),
        fleet: carrier.config.fleet,
        role,
        modelName: planeLabel,
        modelSpec: planeModel,
        targetShip: target,
        targetGroundPos: groundTargetPos ? groundTargetPos.clone() : null,
        targetPlaneId: null,
        state: i === 0 ? 'takeoff' : 'queued',
        launchDelay: i * 0.55,
        position: startPos,
        velocity: fwd.clone().multiplyScalar(carrier.speed + 52),
        speed: role === 'fighter' ? spec.fighterSpeed : spec.planeSpeed,
        damage: createAircraftDamage(),
        age: 0,
        stateTimer: 0,
        gunCooldown: 0,
        droppedOrdnance: false,
        vOffset: vSlots[i].clone(),
        attackAngleOffset,
        smokeAccum: 0,
        mesh,
        ordnanceMesh,
        partVisuals,
      };
      this.syncAircraftVisualDamage(unit);
      this.units.push(unit);
      if (i === 0) mesh.visible = true;
    }

    const missionText =
      role === 'fighter'
        ? '执行舰队防空巡逻与拦截 (CAP)'
        : target
        ? `空中编队集结后奔袭 ${target.config.nameCn}`
        : '空中编队集结后对岛屿目标实施轰炸支援';

    onLog({
      time: battleTime,
      fleet: carrier.config.fleet,
      severity: 'info',
      text: `✈ ${carrier.config.nameCn} 依次放飞 ${count} 架 ${planeLabel}，${missionText}！`,
    });
  }

  /**
   * Launches land-based Fighters or Bombers directly off an Island Airfield runway!
   */
  public launchFromAirfield(
    fleet: FleetSide,
    airfieldLabel: string,
    runwayPos: THREE.Vector3,
    heading: number,
    role: 'fighter' | 'dive_bomber' | 'torp_bomber',
    count: number,
    target: Battleship | null,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    modelId?: AircraftModelId
  ): void {
    const squadronId = this.nextSquadronId++;
    const fwd = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
    const vSlots = this.buildFormationOffsets(count, role);

    const fallbackModelId: AircraftModelId =
      fleet === 'teamA'
        ? role === 'fighter'
          ? 'f4f'
          : role === 'torp_bomber'
          ? 'tbf'
          : 'sbd'
        : role === 'fighter'
        ? 'a6m5'
        : role === 'torp_bomber'
        ? 'b6n'
        : 'd4y';
    const model = getAircraftModel(modelId ?? fallbackModelId);
    const effectiveRole: AircraftRole = model.role;
    const effectiveSpeed = Math.round(model.speed * 1.15);

    for (let i = 0; i < count; i++) {
      const startPos = runwayPos.clone().addScaledVector(fwd, -45);
      startPos.y = runwayPos.y + 3.0;
      const { mesh, ordnanceMesh, partVisuals } = this.buildAircraftMesh(fleet, effectiveRole, model.style);
      mesh.position.copy(startPos);

      const sideSign = i % 2 === 0 ? 1 : -1;
      const rank = Math.floor(i / 2);
      const attackAngleOffset =
        effectiveRole === 'torp_bomber'
          ? sideSign * (0.28 + Math.min(3, rank) * 0.14)
          : sideSign * (0.08 + Math.min(3, rank) * 0.06);

      const unit: AircraftUnit = {
        id: this.nextId++,
        squadronId,
        slotIndex: i,
        carrier: null,
        homePos: runwayPos.clone(),
        fleet,
        role: effectiveRole,
        modelName: model.nameCn,
        modelSpec: model,
        targetShip: target,
        targetGroundPos: null,
        targetPlaneId: null,
        state: i === 0 ? 'takeoff' : 'queued',
        launchDelay: i * 0.6,
        position: startPos,
        velocity: fwd.clone().multiplyScalar(68),
        speed: effectiveSpeed,
        damage: createAircraftDamage(),
        age: 0,
        stateTimer: 0,
        gunCooldown: 0,
        droppedOrdnance: false,
        vOffset: vSlots[i].clone(),
        attackAngleOffset,
        smokeAccum: 0,
        mesh,
        ordnanceMesh,
        partVisuals,
      };
      this.syncAircraftVisualDamage(unit);
      this.units.push(unit);
      if (i === 0) mesh.visible = true;
    }

    onLog({
      time: battleTime,
      fleet,
      severity: 'info',
      text: `🛫 ${airfieldLabel} 跑道起飞 ${count} 架 ${model.nameCn}！`,
    });
  }

  /**
   * Allows land-based AA Flak Forts to fire real 3D timed-fuze AA shells at hostile aircraft!
   */
  public fireLandAAShell(
    fleet: FleetSide,
    ownerLabel: string,
    origin: THREE.Vector3,
    targetPos: THREE.Vector3,
    targetVel: THREE.Vector3
  ): void {
    const v0 = 515;
    const dist = origin.distanceTo(targetPos);
    let tFlight = dist / v0;
    const lead = targetPos.clone();
    for (let k = 0; k < 2; k++) {
      lead.copy(targetPos).addScaledVector(targetVel, tFlight);
      tFlight = origin.distanceTo(lead) / v0;
    }
    const dx = lead.x - origin.x;
    const dz = lead.z - origin.z;
    const horiz = Math.hypot(dx, dz);
    const dy = lead.y - origin.y + 0.5 * BALLISTIC_GRAVITY * tFlight * tFlight;
    const worldYaw = Math.atan2(dx, dz) + (Math.random() + Math.random() - 1) * 0.088;
    const pitch = Math.max(0.08, Math.atan2(dy, Math.max(1, horiz)) + (Math.random() + Math.random() - 1) * 0.072);
    const hv = Math.cos(pitch) * v0;
    const vel = new THREE.Vector3(Math.sin(worldYaw) * hv, Math.sin(pitch) * v0, Math.cos(worldYaw) * hv);

    const mesh = this.effects.createAAShellMesh('timed');
    mesh.position.copy(origin);
    mesh.lookAt(origin.clone().add(vel));
    this.effects.spawnMuzzleFlash(origin, vel.clone().normalize(), 88);

    this.aaProjectiles.push({
      id: this.nextAAId++,
      ownerShip: null,
      ownerLabel,
      fleet,
      fuze: 'timed',
      position: origin.clone(),
      prevPosition: origin.clone(),
      velocity: vel,
      age: 0,
      fuzeTime: Math.max(0.25, tFlight + (Math.random() + Math.random() - 1) * 0.42),
      maxAge: 6.5,
      blastRadius: 26,
      damage: 32,
      mesh,
    });
  }

  public getNearestEnemyAircraft(
    friendlyFleet: FleetSide,
    fromPos: THREE.Vector3,
    maxRange: number
  ): { position: THREE.Vector3; velocity: THREE.Vector3 } | null {
    let best: { position: THREE.Vector3; velocity: THREE.Vector3 } | null = null;
    let bestD = maxRange;
    for (const u of this.units) {
      if (u.fleet === friendlyFleet || u.state === 'queued' || u.state === 'crashing') continue;
      const d = fromPos.distanceTo(u.position);
      if (d < bestD) {
        bestD = d;
        best = { position: u.position.clone(), velocity: u.velocity.clone() };
      }
    }
    return best;
  }

  public getSelectableUnits(): SelectableUnitInfo[] {
    const res: SelectableUnitInfo[] = [];
    for (const u of this.units) {
      if (u.state === 'queued' || u.state === 'crashing') continue;
      const name = u.modelName;
      const stateCn =
        u.state === 'dogfight'
          ? '空战缠斗'
          : u.state === 'attack'
          ? '俯冲/投雷攻击'
          : u.state === 'rtb'
          ? '返航'
          : u.state === 'cap'
          ? '防空巡逻'
          : '编队突击';
      const heading = Math.atan2(u.velocity.x, u.velocity.z);
      res.push({
        id: `air-${u.id}`,
        kind: 'aircraft',
        label: `${name} #${u.id}`,
        sublabel: `${stateCn} · ${formatAircraftDamageSummary(u.damage)}`,
        fleet: u.fleet,
        position: u.position.clone(),
        heading,
        followDist: 42,
        followHeight: 16,
        modulePills: getAircraftModulePills(u.damage),
      });
    }
    return res;
  }

  public update(
    dt: number,
    battleTime: number,
    allShips: Battleship[],
    getWaveHeight: (x: number, z: number, t: number) => number,
    onLog: (entry: BattleLogEntry) => void,
    _defaultAARange = 1250
  ): AirOrdnanceDrop[] {
    const drops: AirOrdnanceDrop[] = [];

    // 1. REAL PHYSICAL ANTI-AIRCRAFT GUNNERY (Turrets aim skyward & fire 3D Contact / Timed / VT shells!)
    this.updateShipAAGuns(dt, allShips);

    // 2. STEP AIRBORNE 3D AA SHELLS & RESOLVE CONTACT / TIMED / VT PROXIMITY FUZES!
    this.stepAAProjectiles(dt, battleTime, getWaveHeight, onLog);

    // 3. UPDATE ALL 3D AIRCRAFT (Staggered Takeoff -> Form Up -> V-Formation Attack / Fighter Dogfight -> RTB)
    this.updateAircraft(dt, battleTime, allShips, getWaveHeight, onLog, drops);

    return drops;
  }

  /**
   * Physical Anti-Aircraft Turret Gunnery:
   * - Each ship's operational AA/DP turrets independently check hostile aircraft within their AA range.
   * - Computes 3D ballistic lead intercept point and sets historical fuze timers!
   */
  private updateShipAAGuns(dt: number, allShips: Battleship[]): void {
    // Tick down turret AA reload timers
    for (const [key, timer] of this.turretAAReload.entries()) {
      if (timer - dt <= 0) this.turretAAReload.delete(key);
      else this.turretAAReload.set(key, timer - dt);
    }

    const activePlanes = this.units.filter(
      (u) => u.state !== 'queued' && u.state !== 'takeoff' && u.state !== 'crashing'
    );
    if (activePlanes.length === 0) return;

    for (const ship of allShips) {
      if (ship.statusState !== 'combat') continue;

      // Historical AA Fire-Control Director accuracy (era & nation aware!):
      // Only late-WWII USN warships had radar-coupled Mk 37 AA directors; Bismarck/Yamato/early-WWII ships
      // relied on optical high-angle directors (SL-6/8, Type 94) that struggled badly against maneuvering aircraft!
      const isWWI = ship.config.era === 'WWI';
      const hasRadarAADirector = !isWWI && ship.config.nation === '美国';
      const fcsMode = ship.damage.metrics.fcsMode;
      const power = ship.damage.metrics.electricalPower;
      const effectiveAAFireControl =
        hasRadarAADirector && fcsMode === 'central_radar' && power >= 0.55
          ? 'radar_aa'
          : !isWWI && fcsMode !== 'local_optical' && power >= 0.3
          ? 'optical_aa'
          : 'local_aa';

      // Mechanical timed fuze clockwork jitter (seconds):
      // Optical director (~±0.26s -> realistic wide flak clouds); Local/Blackout (~±0.62s)
      const timedFuzeErrorStd =
        effectiveAAFireControl === 'radar_aa'
          ? 0.18
          : effectiveAAFireControl === 'optical_aa'
          ? 0.25
          : 0.62;
      // Base angular gunnery dispersion before turret/era multiplier & target speed angular-rate penalty
      const baseAimDispersion = isWWI
        ? 0.115
        : effectiveAAFireControl === 'radar_aa'
        ? 0.023
        : effectiveAAFireControl === 'optical_aa'
        ? 0.032
        : 0.072;

      for (const turret of ship.model.turrets) {
        const spec = turret.spec;
        if (!spec.aaFuze || !spec.aaRange || !spec.aaMuzzleVelocity) continue;
        if (turret.destroyed || turret.jammedTimer > 0) continue;

        const key = `${ship.config.id}|${spec.id}`;
        if (this.turretAAReload.has(key)) continue;

        // Gather hostile aircraft inside turret AA range, effective altitude ceiling, elevation limit & firing sector
        const muzzleWorld = new THREE.Vector3();
        turret.yawGroup.getWorldPosition(muzzleWorld);
        muzzleWorld.y += 2.0 * spec.turretScale;

        const maxCeiling = spec.aaCeiling ?? 680;
        const maxElev = isWWI ? Math.min(1.02, spec.maxElevation + 0.16) : 1.38;
        const candidates: Array<{ plane: AircraftUnit; dist: number }> = [];

        for (const p of activePlanes) {
          if (p.fleet === ship.config.fleet) continue;
          if (p.position.y > maxCeiling + 18) continue;
          const d = muzzleWorld.distanceTo(p.position);
          if (d >= spec.aaRange) continue;

          // Elevation limit check (WWI low-angle guns have a huge overhead blind cone!)
          const horizD = Math.hypot(p.position.x - muzzleWorld.x, p.position.z - muzzleWorld.z);
          const elevAng = Math.atan2(Math.max(0, p.position.y - muzzleWorld.y), Math.max(1, horizD));
          if (elevAng > maxElev) continue;

          // Broadside turret firing sector check
          const worldYaw = Math.atan2(p.position.x - muzzleWorld.x, p.position.z - muzzleWorld.z);
          const localYaw = normalizeAngle(worldYaw - ship.heading);
          const off = Math.abs(normalizeAngle(localYaw - spec.restYaw));
          if (off <= spec.arcHalfWidth + 0.22) {
            candidates.push({ plane: p, dist: d });
          }
        }

        if (candidates.length === 0) continue;

        // Distribute fire naturally across incoming squadron instead of every turret hyper-focusing plane #1!
        candidates.sort((a, b) => a.dist - b.dist);
        const poolSize = Math.random() < 0.7 ? Math.min(3, candidates.length) : Math.min(6, candidates.length);
        const picked = candidates[Math.floor(Math.random() * poolSize)];
        const bestPlane = picked.plane;
        const bestDist = picked.dist;

        // Iterative 3D ballistic lead intercept:
        // WWI: crude visual; non-USN WWII optical AA directors: noticeable lead-solution lag; USN Mk 37 radar: tightest
        const v0 = spec.aaMuzzleVelocity;
        let tFlight = bestDist / v0;
        const leadEstFactor = isWWI
          ? 0.50 + Math.random() * 0.72
          : effectiveAAFireControl === 'local_aa'
          ? 0.75 + Math.random() * 0.46
          : effectiveAAFireControl === 'optical_aa'
          ? 0.89 + Math.random() * 0.22
          : 0.94 + Math.random() * 0.12;
        const leadPos = bestPlane.position.clone();
        for (let iter = 0; iter < 3; iter++) {
          leadPos.copy(bestPlane.position).addScaledVector(bestPlane.velocity, tFlight * leadEstFactor);
          const aimY = leadPos.y + 0.5 * BALLISTIC_GRAVITY * tFlight * tFlight;
          const dist3D = Math.hypot(
            leadPos.x - muzzleWorld.x,
            aimY - muzzleWorld.y,
            leadPos.z - muzzleWorld.z
          );
          tFlight = dist3D / v0;
        }

        const dx = leadPos.x - muzzleWorld.x;
        const dz = leadPos.z - muzzleWorld.z;
        const dy = leadPos.y + 0.5 * BALLISTIC_GRAVITY * tFlight * tFlight - muzzleWorld.y;
        const horiz = Math.hypot(dx, dz);
        const worldYaw = Math.atan2(dx, dz);
        const pitch = THREE.MathUtils.clamp(Math.atan2(dy, Math.max(1, horiz)), 0.08, maxElev);

        // Visually train & elevate the 3D AA gun turret skyward if not currently engaged on a surface target!
        if (!turret.inRange) {
          const desiredLocalYaw = normalizeAngle(worldYaw - ship.heading);
          turret.currentYaw = desiredLocalYaw;
          turret.currentPitch = pitch;
          turret.yawGroup.rotation.y = desiredLocalYaw;
          turret.pitchGroup.rotation.x = -pitch;
        }

        // Fire physical 3D AA shell! Multi-barrel mounts fire faster (e.g. twin 127mm, quad 40mm)
        const reloadBase = (spec.aaReloadTime ?? 2.5) / (1 + Math.max(0, spec.barrels - 1) * 0.38);
        const powerReloadMult = 0.65 + 0.35 * power;
        this.turretAAReload.set(key, (reloadBase / powerReloadMult) * (0.85 + Math.random() * 0.3));

        // Pick one barrel tip to spawn tracer/shell cleanly (keeps performance crisp even with large squadrons!)
        const tip = turret.barrelTips[Math.floor(Math.random() * turret.barrelTips.length)];
        const spawnPos = new THREE.Vector3();
        tip.getWorldPosition(spawnPos);

        // Fast-moving / diving aircraft are much harder for AA gunners to track!
        const targetSpeed = bestPlane.velocity.length();
        const speedPenalty = 1.0 + Math.max(0, targetSpeed - 150) / 360;
        const effectiveDisp = baseAimDispersion * (spec.aaDispersionMult ?? 1.0) * speedPenalty;

        const jitterYaw = worldYaw + (Math.random() + Math.random() - 1) * effectiveDisp;
        const jitterPitch = Math.max(0.05, pitch + (Math.random() + Math.random() - 1) * effectiveDisp);
        const horizV = Math.cos(jitterPitch) * v0;
        const vel = new THREE.Vector3(
          Math.sin(jitterYaw) * horizV,
          Math.sin(jitterPitch) * v0,
          Math.cos(jitterYaw) * horizV
        );

        // Historical Fuze Time Calculation:
        // - Timed Fuze: Director sets mechanical clockwork timer to tFlight + fire-control error!
        // - VT Proximity Fuze: Radio proximity sensor triggers automatically near plane (backup self-destruct at tFlight + 1.4s)
        // - Contact Fuze: Self-destructs at max range
        let fuzeTime = tFlight + 1.4;
        if (spec.aaFuze === 'timed') {
          const clockError = (Math.random() + Math.random() - 1) * timedFuzeErrorStd * speedPenalty;
          fuzeTime = Math.max(0.25, tFlight + clockError);
        }

        const mesh = this.effects.createAAShellMesh(spec.aaFuze);
        mesh.position.copy(spawnPos);
        mesh.lookAt(spawnPos.clone().add(vel));

        if (Math.random() < 0.45) {
          this.effects.spawnMuzzleFlash(spawnPos, vel.clone().normalize(), spec.caliberMm);
        }

        this.aaProjectiles.push({
          id: this.nextAAId++,
          ownerShip: ship,
          fleet: ship.config.fleet,
          fuze: spec.aaFuze,
          position: spawnPos,
          prevPosition: spawnPos.clone(),
          velocity: vel,
          age: 0,
          fuzeTime,
          maxAge: Math.min(7.5, (spec.aaRange / v0) * 1.45),
          blastRadius: spec.aaBlastRadius ?? 28,
          damage: spec.aaDamage ?? 35,
          mesh,
        });
      }
    }
  }

  /**
   * Advances physical 3D AA shells and triggers Contact / Timed / VT Proximity fuzes!
   */
  private stepAAProjectiles(
    dt: number,
    battleTime: number,
    getWaveHeight: (x: number, z: number, t: number) => number,
    onLog: (entry: BattleLogEntry) => void
  ): void {
    for (let i = this.aaProjectiles.length - 1; i >= 0; i--) {
      const p = this.aaProjectiles[i];
      p.prevPosition.copy(p.position);
      p.velocity.y -= BALLISTIC_GRAVITY * dt;
      p.position.addScaledVector(p.velocity, dt);
      p.age += dt;
      p.mesh.position.copy(p.position);
      p.mesh.lookAt(p.position.clone().add(p.velocity));

      let detonated = false;
      let isAirburst = false;

      // Check exact closest-point-of-approach (CPA) along swept shell segment against hostile aircraft
      let nearestPlane: AircraftUnit | null = null;
      let nearestDist = Infinity;
      const burstPos = p.position.clone();
      const seg = new THREE.Vector3().subVectors(p.position, p.prevPosition);
      const segLenSq = seg.lengthSq();
      const tmpPt = new THREE.Vector3();

      for (const u of this.units) {
        if (u.fleet === p.fleet || u.state === 'queued' || u.state === 'crashing') continue;
        let tSeg = 1;
        if (segLenSq > 1e-6) {
          tSeg = THREE.MathUtils.clamp(
            tmpPt.subVectors(u.position, p.prevPosition).dot(seg) / segLenSq,
            0,
            1
          );
        }
        tmpPt.copy(p.prevPosition).addScaledVector(seg, tSeg);
        const d = tmpPt.distanceTo(u.position);
        if (d < nearestDist) {
          nearestDist = d;
          nearestPlane = u;
          burstPos.copy(tmpPt);
        }
      }

      if (p.fuze === 'contact') {
        // Direct impact contact fuze (40mm Bofors/Pom-Pom/37mm vs WWI 76mm)
        const hitR = p.ownerShip?.config.era === 'WWI' ? 3.8 : 5.6;
        if (nearestPlane && nearestDist <= hitR) {
          detonated = true;
          this.damageAircraft(nearestPlane, p.damage, p.ownerShip, '防空速射炮(碰炸)', battleTime, onLog);
          this.effects.spawnHitExplosion(burstPos, 'penetration', 40);
        }
      } else if (p.fuze === 'vt_proximity') {
        // Mark 53 Radio Proximity VT Fuze: detonates at CPA when passing within ~22m lethal radar envelope!
        if (nearestPlane && nearestDist <= 22) {
          detonated = true;
          isAirburst = true;
          p.position.copy(burstPos);
        } else if (p.age >= p.fuzeTime) {
          detonated = true;
          isAirburst = true;
        }
      } else if (p.fuze === 'timed') {
        // Mechanical Clockwork Timed Fuze: detonates at pre-set director fuzeTime (or rare direct hit < 5.0m)
        if (nearestPlane && nearestDist <= 5.0) {
          detonated = true;
          isAirburst = true;
          p.position.copy(burstPos);
        } else if (p.age >= p.fuzeTime) {
          detonated = true;
          isAirburst = true;
        }
      }

      if (detonated && isAirburst) {
        this.effects.spawnFlakBurst(p.position, p.fuze === 'vt_proximity');
        const fuzeName = p.ownerLabel
          ? `${p.ownerLabel}(高炮)`
          : p.fuze === 'vt_proximity'
          ? 'VT近炸防空炮'
          : '定时引信高炮';
        // Apply realistic spherical shrapnel falloff: close bursts cripple, outer puffs only pepper skin!
        for (const u of this.units) {
          if (u.fleet === p.fleet || u.state === 'queued' || u.state === 'crashing') continue;
          const d = p.position.distanceTo(u.position);
          if (d <= p.blastRadius) {
            const norm = Math.max(0, 1.0 - d / p.blastRadius);
            const falloff = Math.pow(norm, 1.32);
            if (falloff > 0.08) {
              this.damageAircraft(u, p.damage * falloff, p.ownerShip, fuzeName, battleTime, onLog, false, p.fleet);
            }
          }
        }
      }

      const seaY = getWaveHeight(p.position.x, p.position.z, battleTime);
      if (detonated || p.age >= p.maxAge || p.position.y <= seaY) {
        this.scene.remove(p.mesh);
        this.aaProjectiles.splice(i, 1);
      }
    }
  }

  private damageAircraft(
    plane: AircraftUnit,
    dmg: number,
    killerShip: Battleship | null,
    weaponTag: string,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    isAirToAir = false,
    killerFleetOverride?: FleetSide
  ): void {
    if (plane.state === 'crashing') return;
    const isShrapnel = !isAirToAir && weaponTag.includes('炮') && !weaponTag.includes('碰炸');
    const hit = applyAircraftModularHit(plane.damage, dmg, isShrapnel);
    this.syncAircraftVisualDamage(plane);

    if (hit.fatalReason) {
      plane.state = 'crashing';
      plane.velocity.y = -28;
      this.effects.spawnHitExplosion(plane.position, 'penetration', 127);

      const victimName = plane.modelName;

      if (killerShip) {
        killerShip.stats.planesShotDown++;
        if (isAirToAir) killerShip.stats.airToAirKills++;
        onLog({
          time: battleTime,
          fleet: killerShip.config.fleet,
          severity: 'hit',
          text: isAirToAir
            ? `⚔ ${weaponTag} 击落 1 架 ${victimName}（${hit.fatalReason}）！`
            : `💥 ${killerShip.config.nameCn} ${weaponTag} 击落 1 架 ${victimName}（${hit.fatalReason}）！`,
        });
      } else if (weaponTag) {
        onLog({
          time: battleTime,
          fleet: killerFleetOverride,
          severity: 'hit',
          text: `💥 ${weaponTag} 击落 1 架 ${victimName}（${hit.fatalReason}）！`,
        });
      }
    }
  }

  private updateAircraft(
    dt: number,
    battleTime: number,
    allShips: Battleship[],
    getWaveHeight: (x: number, z: number, t: number) => number,
    onLog: (entry: BattleLogEntry) => void,
    drops: AirOrdnanceDrop[]
  ): void {
    // Pre-compute squadron leaders for crisp V-formation flight!
    const squadLeaders = new Map<number, AircraftUnit>();
    const squadHasQueued = new Set<number>();
    for (const u of this.units) {
      if (u.state === 'queued' || u.state === 'takeoff') squadHasQueued.add(u.squadronId);
      if (u.state !== 'crashing' && u.state !== 'queued') {
        const cur = squadLeaders.get(u.squadronId);
        if (!cur || u.slotIndex < cur.slotIndex) {
          squadLeaders.set(u.squadronId, u);
        }
      }
    }

    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      u.age += dt;
      u.stateTimer += dt;
      if (u.gunCooldown > 0) u.gunCooldown = Math.max(0, u.gunCooldown - dt);

      // 0. Staggered deck / runway queue before rolling
      if (u.state === 'queued') {
        u.launchDelay -= dt;
        if (u.carrier && u.carrier.isSinking()) {
          this.removeUnit(i);
          continue;
        }
        if (u.carrier) {
          const fwd = new THREE.Vector3(Math.sin(u.carrier.heading), 0, Math.cos(u.carrier.heading));
          u.position.copy(u.carrier.position).addScaledVector(fwd, -55);
          u.position.y = u.carrier.config.freeboard + 2.6;
          if (u.launchDelay <= 0) {
            u.state = 'takeoff';
            u.stateTimer = 0;
            u.velocity.copy(fwd).multiplyScalar(u.carrier.speed + 42);
            u.mesh.visible = true;
          }
        } else if (u.launchDelay <= 0) {
          u.state = 'takeoff';
          u.stateTimer = 0;
          u.mesh.visible = true;
        }
        continue;
      }

      // Crashing plane spiral
      if (u.state === 'crashing') {
        u.velocity.y -= 42 * dt;
        u.position.addScaledVector(u.velocity, dt);
        u.mesh.position.copy(u.position);
        u.mesh.lookAt(u.position.clone().add(u.velocity));
        u.mesh.rotation.z += dt * 4.5;
        u.smokeAccum += dt;
        if (u.smokeAccum >= 0.08) {
          u.smokeAccum = 0;
          this.effects.spawnFirePlume(u.position);
        }
        const seaY = getWaveHeight(u.position.x, u.position.z, battleTime);
        if (u.position.y <= seaY) {
          this.effects.spawnWaterSplash(new THREE.Vector3(u.position.x, seaY, u.position.z), 150);
          this.removeUnit(i);
        }
        continue;
      }

      // Modular fuel-fire spread & engine smoke trail while flying!
      const fireFatal = stepAircraftDamage(u.damage, dt);
      if (fireFatal) {
        u.state = 'crashing';
        u.velocity.y = -24;
        this.syncAircraftVisualDamage(u);
        this.effects.spawnHitExplosion(u.position, 'penetration', 127);
        continue;
      }
      if (u.damage.fuelFire || u.damage.engine < 0.72) {
        u.smokeAccum += dt;
        if (u.smokeAccum >= 0.14) {
          u.smokeAccum = 0;
          if (u.damage.fuelFire) this.effects.spawnFirePlume(u.position);
          else this.effects.spawnFunnelSmoke(u.position, u.velocity);
        }
      }

      // Authentic layered WWII combat altitudes:
      // - Fighters CAP at 440m (high energy advantage, above all light AA)
      // - Dive Bombers cruise at 395m (safely above 300m light AA & 215m WWI makeshift AA until plunging in!)
      // - Torpedo Bombers approach at 215m before descending to sea-skimming 22m anvil runs
      const cruiseAlt = u.role === 'fighter' ? 440 : u.role === 'dive_bomber' ? 395 : 215;
      const leader = squadLeaders.get(u.squadronId);

      // 1. Takeoff climb off carrier bow or island runway
      if (u.state === 'takeoff') {
        const fwd = u.velocity.clone().setY(0).normalize();
        const desiredVel = fwd.multiplyScalar(u.speed);
        desiredVel.y = u.stateTimer > 0.55 ? 82 : 12;
        u.velocity.lerp(desiredVel, Math.min(1, dt * 3.4));
        if (u.stateTimer >= 3.2 || u.position.y >= cruiseAlt * 0.72) {
          u.state = u.role === 'fighter' ? 'cap' : 'form_up';
          u.stateTimer = 0;
        }
      }
      // 2. Authentic Squadron Form-Up Orbit above Carrier before heading out in Multi-Element Formation!
      else if (u.state === 'form_up') {
        const rallyCenter = u.carrier ? u.carrier.position.clone() : u.homePos.clone();
        const orbitAngle = battleTime * 0.72 + u.slotIndex * 0.28;
        const rallyPt = new THREE.Vector3(
          rallyCenter.x + Math.cos(orbitAngle) * 250,
          cruiseAlt + u.vOffset.y,
          rallyCenter.z + Math.sin(orbitAngle) * 250
        );
        const desiredVel = rallyPt.sub(u.position).normalize().multiplyScalar(u.speed);
        u.velocity.lerp(desiredVel, Math.min(1, dt * 3.0));

        if (!squadHasQueued.has(u.squadronId) && u.stateTimer >= 2.6) {
          u.state = 'approach';
          u.stateTimer = 0;
        }
      }
      // 2b. RTB (Return to Carrier or Airfield — MUST stay before fighter branch!)
      else if (u.state === 'rtb') {
        // First 2.8s after attack: aggressive pull-up & lateral egress out of close-in AA fire!
        if (u.carrier && !u.carrier.isSinking()) {
          const home = u.carrier.position.clone();
          home.y = u.stateTimer < 3.2 ? Math.max(250, cruiseAlt * 0.65) : u.carrier.config.freeboard + 8;
          const toHome = home.sub(u.position);
          const distHome = toHome.length();
          const egressSpeed = u.stateTimer < 3.2 ? u.speed * 1.12 : u.speed;
          u.velocity.lerp(toHome.normalize().multiplyScalar(egressSpeed), Math.min(1, dt * 3.0));

          if (distHome < 95 && u.stateTimer > 3.8) {
            u.carrier.recoverAircraft(u.role);
            this.removeUnit(i);
            continue;
          }
        } else if (!u.carrier) {
          const home = u.homePos.clone();
          home.y = u.stateTimer < 3.2 ? Math.max(250, cruiseAlt * 0.65) : home.y + 8;
          const toHome = home.sub(u.position);
          const distHome = toHome.length();
          const egressSpeed = u.stateTimer < 3.2 ? u.speed * 1.12 : u.speed;
          u.velocity.lerp(toHome.normalize().multiplyScalar(egressSpeed), Math.min(1, dt * 3.0));
          if (distHome < 105 && u.stateTimer > 3.8) {
            this.removeUnit(i);
            continue;
          }
        } else {
          u.velocity.y = 22;
          if (u.stateTimer > 12) {
            this.removeUnit(i);
            continue;
          }
        }
      }
      // 3. FIGHTER CAP PATROL & INTERCEPTION / AIR-TO-AIR DOGFIGHT!
      else if (u.role === 'fighter') {
        // Scan for hostile aircraft within 2800m (prioritize enemy bombers/torpedo planes threatening friendly ships!)
        let targetPlane: AircraftUnit | null = null;
        let bestScore = 2800;
        for (const other of this.units) {
          if (other.fleet === u.fleet || other.state === 'queued' || other.state === 'crashing') continue;
          const d = u.position.distanceTo(other.position);
          const priorityBonus = other.role === 'fighter' ? 0 : -420; // Prioritize intercepting bombers!
          if (d + priorityBonus < bestScore) {
            bestScore = d + priorityBonus;
            targetPlane = other;
          }
        }

        if (targetPlane) {
          u.state = 'dogfight';
          u.targetPlaneId = targetPlane.id;
          // High-speed diving lead pursuit onto enemy aircraft tail!
          const dist = u.position.distanceTo(targetPlane.position);
          const leadPt = targetPlane.position.clone().addScaledVector(targetPlane.velocity, Math.min(1.1, dist / 320));
          const toQuarry = leadPt.sub(u.position);
          const desiredVel = toQuarry.clone().normalize().multiplyScalar(u.speed * 1.12);
          u.velocity.lerp(desiredVel, Math.min(1, dt * 4.0));

          // Fire airborne machine guns / 20mm cannons when aligned within 300m!
          const forwardDir = u.velocity.clone().normalize();
          const dirToTarget = targetPlane.position.clone().sub(u.position).normalize();
          const alignment = forwardDir.dot(dirToTarget);
          if (dist <= 300 && alignment > 0.87 && u.gunCooldown <= 0) {
            u.gunCooldown = 0.25;
            this.effects.spawnAirTracer(u.position, dirToTarget, u.fleet);
            const fp = u.carrier?.config.airWing?.fighterFirepower ?? u.modelSpec?.firepower ?? 27;
            const fighterName = u.modelName;
            this.damageAircraft(
              targetPlane,
              fp * (0.65 + Math.random() * 0.55),
              u.carrier,
              fighterName,
              battleTime,
              onLog,
              true
            );
          }
        } else {
          // Orbit high over friendly fleet or island as Combat Air Patrol (CAP)
          u.state = 'cap';
          const patrolHost =
            u.carrier && !u.carrier.isSinking()
              ? u.carrier.position
              : !u.carrier
              ? u.homePos
              : allShips.find((s) => s.config.fleet === u.fleet && !s.isSinking())?.position ?? new THREE.Vector3();
          const ang = battleTime * 0.52 + u.slotIndex * 1.55;
          const capPt = new THREE.Vector3(
            patrolHost.x + Math.cos(ang) * 440,
            cruiseAlt + (u.slotIndex % 2) * 24,
            patrolHost.z + Math.sin(ang) * 440
          );
          const desiredVel = capPt.sub(u.position).normalize().multiplyScalar(u.speed * 0.86);
          u.velocity.lerp(desiredVel, Math.min(1, dt * 2.4));
        }

        // Return to carrier if low fuel/long patrol (> 80s)
        if (u.age > 80) {
          u.state = 'rtb';
          u.stateTimer = 0;
        }
      }
      // 4. BOMBER / TORPEDO BOMBER MULTI-ELEMENT FORMATION APPROACH (with Flak-Evasion Jinking!)
      else if (u.state === 'approach') {
        if ((!u.targetShip || u.targetShip.isSinking()) && !u.targetGroundPos) {
          const enemies = allShips.filter((s) => s.config.fleet !== u.fleet && !s.isSinking());
          u.targetShip = enemies.length > 0 ? enemies[0] : null;
          if (!u.targetShip) {
            u.state = 'rtb';
            continue;
          }
        }
        const activeTargetPos = u.targetShip && !u.targetShip.isSinking() ? u.targetShip.position : u.targetGroundPos!;

        const horizDist = Math.hypot(
          activeTargetPos.x - u.position.x,
          activeTargetPos.z - u.position.z
        );

        let desiredPos: THREE.Vector3;
        if (leader && leader.id !== u.id && leader.state === 'approach') {
          const lFwd = leader.velocity.clone().setY(0).normalize();
          const lRight = new THREE.Vector3(lFwd.z, 0, -lFwd.x);
          desiredPos = leader.position
            .clone()
            .addScaledVector(lRight, u.vOffset.x)
            .addScaledVector(lFwd, u.vOffset.z);
          desiredPos.y = cruiseAlt + u.vOffset.y;
        } else {
          desiredPos = activeTargetPos.clone();
          desiredPos.y = cruiseAlt;
        }

        // Gentle flak-evasion weaving when flying inside enemy heavy AA range (makes mechanical timed fuzes harder to solve!)
        if (horizDist < 1500 && horizDist > 520) {
          const dirFlat = activeTargetPos.clone().sub(u.position).setY(0).normalize();
          const perp = new THREE.Vector3(dirFlat.z, 0, -dirFlat.x);
          const phase = battleTime * 1.25 + u.squadronId * 1.7 + Math.floor(u.slotIndex / 3) * 0.9;
          desiredPos.addScaledVector(perp, Math.sin(phase) * 18);
          desiredPos.y += Math.cos(phase * 0.85) * 10;
        }

        const toDest = desiredPos.sub(u.position);
        const desiredVel = toDest.normalize().multiplyScalar(u.speed);
        u.velocity.lerp(desiredVel, Math.min(1, dt * 3.0));

        // Staggered attack entry: dive bombers plunge one element after another from high altitude;
        // torpedo bombers break into a left/right anvil fan ~950m out!
        const attackDist =
          u.role === 'dive_bomber'
            ? 580 - (u.slotIndex % 3) * 28
            : 940;
        if (horizDist <= attackDist) {
          u.state = 'attack';
          u.stateTimer = 0;
        }
      }
      // 5. BOMBER / TORPEDO BOMBER ATTACK RUN (Steep High-Speed Dive OR Sea-Skimming Anvil Torpedo Fan!)
      else if (u.state === 'attack' && (u.targetShip || u.targetGroundPos)) {
        const attackingShip = u.targetShip && !u.targetShip.isSinking() ? u.targetShip : null;
        if (!attackingShip && !u.targetGroundPos) {
          u.state = 'rtb';
          u.stateTimer = 0;
          continue;
        }
        const tPos = attackingShip ? attackingShip.position : u.targetGroundPos!;
        const tVel = attackingShip ? attackingShip.velocity : new THREE.Vector3();
        const horizDist = Math.hypot(tPos.x - u.position.x, tPos.z - u.position.z);

        if (u.role === 'dive_bomber' || !attackingShip) {
          // Steep 55°-65° high-speed dive from ~395m down to ~105m release window!
          const leadPos = tPos.clone().addScaledVector(tVel, 1.15);
          leadPos.y = (attackingShip ? attackingShip.config.freeboard : tPos.y) + 6;
          const desiredVel = leadPos.sub(u.position).normalize().multiplyScalar(u.speed * 1.38);
          u.velocity.lerp(desiredVel, Math.min(1, dt * 4.8));

          if (!u.droppedOrdnance && (u.position.y <= leadPos.y + 108 || horizDist <= 185)) {
            u.droppedOrdnance = true;
            if (u.ordnanceMesh) u.ordnanceMesh.visible = false;
            const airSpec = u.carrier?.config.airWing;
            const bombSpec: TurretSpec = {
              id: `bomb-${u.id}`,
              label: '500kg穿甲航弹',
              category: 'main',
              caliberMm: 380,
              barrels: 1,
              shellType: 'AP',
              position: [0, 0, 0],
              restYaw: 0,
              arcHalfWidth: Math.PI,
              minRange: 0,
              maxRange: 4000,
              reloadTime: 10,
              muzzleVelocity: 235,
              dragCoeff: 0.00014,
              damage: airSpec?.bombDamage ?? u.modelSpec?.bombDamage ?? 0.72,
              penetrationMm: airSpec?.bombPenetrationMm ?? u.modelSpec?.bombPenetrationMm ?? 195,
              fireChance: 0.30,
              floodChance: 0.14,
              dispersionRad: 0.042,
              traverseSpeed: 1,
              elevationSpeed: 1,
              maxElevation: 1,
              barrelLength: 1,
              turretScale: 1,
            };
            const bombTarget = tPos.clone().addScaledVector(tVel, 0.78);
            // Realistic WWII dive-bombing dispersion (~38m radius -> ~25-35% direct hits per 8-plane squadron)
            bombTarget.x += (Math.random() - 0.5) * 44;
            bombTarget.z += (Math.random() - 0.5) * 44;
            const bombVel = bombTarget.sub(u.position).normalize().multiplyScalar(235);
            drops.push({ carrier: u.carrier, fleet: u.fleet, position: u.position.clone(), velocity: bombVel, spec: bombSpec });
            u.state = 'rtb';
            u.stateTimer = 0;
          }
        } else {
          // Historical Anvil / Pincer Torpedo Attack:
          // Planes fan out left & right while diving from 215m -> 22m, then level off on final 510m drop line!
          const torpSpeed = 64;
          const estTime = horizDist / torpSpeed;
          const leadPt = attackingShip.position.clone().addScaledVector(attackingShip.velocity, estTime * 0.82);

          if (horizDist > 560) {
            // Swing wide onto anvil flank bearing while descending to sea-skimming altitude
            const away = u.position.clone().sub(leadPt).setY(0).normalize();
            const ang = u.attackAngleOffset;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            const flankDir = new THREE.Vector3(away.x * cos - away.z * sin, 0, away.x * sin + away.z * cos);
            const entryPt = leadPt.clone().addScaledVector(flankDir, 520);
            entryPt.y = 24;
            const desiredVel = entryPt.sub(u.position).normalize().multiplyScalar(u.speed * 1.08);
            u.velocity.lerp(desiredVel, Math.min(1, dt * 3.4));
          } else {
            // Final straight sea-skimming torpedo drop run (most vulnerable to 40mm close-in AA!)
            leadPt.y = 20;
            const desiredVel = leadPt.sub(u.position).normalize().multiplyScalar(u.speed * 0.94);
            u.velocity.lerp(desiredVel, Math.min(1, dt * 3.8));
          }

          if (!u.droppedOrdnance && horizDist <= 510 && u.position.y <= 34) {
            u.droppedOrdnance = true;
            if (u.ordnanceMesh) u.ordnanceMesh.visible = false;
            const airSpec = u.carrier?.config.airWing;
            const torpSpec: TurretSpec = {
              id: `airtorp-${u.id}`,
              label: '450mm航空鱼雷',
              category: 'torpedo',
              caliberMm: 450,
              barrels: 1,
              shellType: 'TORP',
              position: [0, 0, 0],
              restYaw: 0,
              arcHalfWidth: Math.PI,
              minRange: 0,
              maxRange: 1150,
              reloadTime: 10,
              muzzleVelocity: torpSpeed,
              dragCoeff: 0,
              damage: airSpec?.torpDamage ?? u.modelSpec?.torpDamage ?? 1.52,
              penetrationMm: 999,
              fireChance: 0.03,
              floodChance: 0.92,
              dispersionRad: 0.05,
              traverseSpeed: 1,
              elevationSpeed: 0.1,
              maxElevation: 0.1,
              barrelLength: 4,
              turretScale: 1,
            };
            const flatDir = new THREE.Vector3(u.velocity.x, 0, u.velocity.z).normalize();
            const angleJitter = (Math.random() - 0.5) * 0.08;
            const cos = Math.cos(angleJitter);
            const sin = Math.sin(angleJitter);
            const torpVel = new THREE.Vector3(
              (flatDir.x * cos - flatDir.z * sin) * torpSpeed,
              0,
              (flatDir.x * sin + flatDir.z * cos) * torpSpeed
            );
            const dropPos = new THREE.Vector3(u.position.x, -0.6, u.position.z);
            this.effects.spawnWaterSplash(new THREE.Vector3(dropPos.x, 0.5, dropPos.z), 105);
            drops.push({ carrier: u.carrier, fleet: u.fleet, position: dropPos, velocity: torpVel, spec: torpSpec });
            u.state = 'rtb';
            u.stateTimer = 0;
          }
        }
      }

      if (u.age > 180) {
        this.removeUnit(i);
        continue;
      }

      // Engine damage reduces airspeed; asymmetric wing damage induces real roll bank!
      const engineThrustMult = 0.48 + 0.52 * u.damage.engine;
      u.position.addScaledVector(u.velocity, dt * engineThrustMult);
      u.position.y = Math.max(10, u.position.y);
      u.mesh.position.copy(u.position);
      u.mesh.lookAt(u.position.clone().add(u.velocity));
      const wingImbalance = (u.damage.rightWing - u.damage.leftWing) * 0.55;
      const tailWobble = (1 - u.damage.tail) * Math.sin(battleTime * 9 + u.id) * 0.25;
      u.mesh.rotation.z += wingImbalance + tailWobble;
    }
  }

  private removeUnit(index: number): void {
    const u = this.units[index];
    this.scene.remove(u.mesh);
    this.units.splice(index, 1);
  }

  public clear(): void {
    for (const u of this.units) this.scene.remove(u.mesh);
    this.units.length = 0;
    for (const p of this.aaProjectiles) this.scene.remove(p.mesh);
    this.aaProjectiles.length = 0;
    this.turretAAReload.clear();
  }
}
