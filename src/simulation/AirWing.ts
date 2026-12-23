import * as THREE from 'three';
import {
  AAFuzeType,
  AircraftAirframeSpec,
  AircraftHitContext,
  AircraftModelId,
  AircraftModelSpec,
  BattleLogEntry,
  FleetSide,
  SelectableUnitInfo,
  TurretSpec,
} from '../types';
import { getAircraftModel } from '../config/aircraft';
import { CarrierWavePlan, LoadoutSpec } from './CarrierTaskAllocator';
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
  mission: 'strike' | 'cap' | 'escort';
  escortSquadronId: number | null;
  modelName: string;
  modelSpec?: AircraftModelSpec;
  targetShip: Battleship | null;
  targetGroundPos: THREE.Vector3 | null;
  targetPlaneId: number | null;
  assignedLoadout?: LoadoutSpec;
  state:
    | 'queued'
    | 'takeoff'
    | 'form_up'
    | 'approach'
    | 'attack'
    | 'escort'
    | 'dogfight'
    | 'flak_suppress'
    | 'cap'
    | 'rtb'
    | 'crashing';
  launchDelay: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  speed: number;
  damage: AircraftDamageState;
  age: number;
  stateTimer: number;
  gunCooldown: number;
  defensiveCooldown: number;
  strafePassesDone: number;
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
    leftEngineMat?: THREE.MeshStandardMaterial;
    rightEngineMat?: THREE.MeshStandardMaterial;
    leftProp?: THREE.Object3D;
    rightProp?: THREE.Object3D;
    singleProp?: THREE.Object3D;
    leftEngineOffsetX?: number;
    rightEngineOffsetX?: number;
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
    style: 'usn_midway' | 'usn_late' | 'usn_corsair' | 'ijn_midway' | 'ijn_late' | 'rn',
    hasLightBomb = false,
    airframe?: AircraftAirframeSpec
  ): {
    mesh: THREE.Group;
    ordnanceMesh: THREE.Object3D | null;
    partVisuals: AircraftUnit['partVisuals'];
  } {
    const g = new THREE.Group();
    const isFighter = role === 'fighter';
    const isIJN = style === 'ijn_midway' || style === 'ijn_late';
    const geom = airframe?.geometry ?? (style === 'usn_corsair' && isFighter ? 'gull_wing' : 'monoplane');
    const isTwin = (airframe?.engineCount ?? 1) === 2 || geom === 'twin_h_tail' || geom === 'twin_single_tail';
    const isCorsair = geom === 'gull_wing';
    const isBiplane = geom === 'biplane';
    const scale = airframe?.sizeScale ?? (isFighter ? 0.78 : role === 'torp_bomber' ? 1.06 : 0.98);

    // Historically distinctive WWII aircraft liveries!
    let bodyColor = 0x4f759b;
    if (style === 'usn_corsair') {
      bodyColor = isFighter ? 0x1d3557 : 0x2b4c72; // Deep Glossy Sea Blue (F4U Corsair / SB2C)
    } else if (style === 'usn_late') {
      bodyColor = isFighter ? 0x2f547a : isTwin ? 0x526554 : 0x446a8f; // Olive-drab B-25 Mitchell / Tri-Color Sea Blue F6F/TBF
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
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.2, metalness: 0.65 });
    const propMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.48 });

    // Fuselage (wider twin-engine bomber fuselage with glazed nose vs sleek single-engine fuselage)
    const fuseLen = isTwin ? 11.4 * scale : 10.5 * scale;
    const fuseGeo = new THREE.CylinderGeometry(
      (isTwin ? 0.68 : 0.45) * scale,
      (isTwin ? 0.88 : 0.72) * scale,
      fuseLen,
      8
    );
    fuseGeo.rotateX(Math.PI / 2);
    g.add(new THREE.Mesh(fuseGeo, fuselageMat));

    if (isTwin) {
      // Glazed bombardier nose cone
      const noseGlass = new THREE.Mesh(new THREE.SphereGeometry(0.66 * scale, 8, 6), glassMat);
      noseGlass.position.set(0, 0.05 * scale, fuseLen * 0.5);
      g.add(noseGlass);
      // B-25 iconic dorsal 12.7mm twin-gun power turret dome
      if (geom === 'twin_h_tail') {
        const dorsalTurret = new THREE.Mesh(new THREE.SphereGeometry(0.55 * scale, 8, 6), glassMat);
        dorsalTurret.position.set(0, 0.86 * scale, -0.6 * scale);
        g.add(dorsalTurret);
      }
    }

    // Separate Left & Right Wing groups so snapped wings visibly shear off in 3D!
    const leftWingGroup = new THREE.Group();
    const rightWingGroup = new THREE.Group();
    const halfSpan = isTwin ? 8.1 * scale : 7.25 * scale;
    const chord = isTwin ? 2.7 * scale : 2.5 * scale;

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
    } else if (isBiplane) {
      // Classic Fairey Swordfish Biplane: upper + lower stacked wings + interplane struts!
      const lwLow = new THREE.Mesh(new THREE.BoxGeometry(6.8 * scale, 0.24 * scale, 2.0 * scale), leftWingMat);
      lwLow.position.set(-3.4 * scale, -0.35 * scale, 0.8 * scale);
      leftWingGroup.add(lwLow);
      const lwUp = new THREE.Mesh(new THREE.BoxGeometry(7.4 * scale, 0.24 * scale, 2.1 * scale), leftWingMat);
      lwUp.position.set(-3.7 * scale, 1.45 * scale, 1.1 * scale);
      leftWingGroup.add(lwUp);
      for (const sx of [-2.3, -5.2]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 1.8 * scale, 0.16 * scale), darkMat);
        strut.position.set(sx * scale, 0.55 * scale, 0.95 * scale);
        leftWingGroup.add(strut);
      }

      const rwLow = new THREE.Mesh(new THREE.BoxGeometry(6.8 * scale, 0.24 * scale, 2.0 * scale), rightWingMat);
      rwLow.position.set(3.4 * scale, -0.35 * scale, 0.8 * scale);
      rightWingGroup.add(rwLow);
      const rwUp = new THREE.Mesh(new THREE.BoxGeometry(7.4 * scale, 0.24 * scale, 2.1 * scale), rightWingMat);
      rwUp.position.set(3.7 * scale, 1.45 * scale, 1.1 * scale);
      rightWingGroup.add(rwUp);
      for (const sx of [2.3, 5.2]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 1.8 * scale, 0.16 * scale), darkMat);
        strut.position.set(sx * scale, 0.55 * scale, 0.95 * scale);
        rightWingGroup.add(strut);
      }
    } else {
      const lwMesh = new THREE.Mesh(new THREE.BoxGeometry(halfSpan, 0.32 * scale, chord), leftWingMat);
      lwMesh.position.set(-halfSpan * 0.5, 0.1 * scale, 1.0 * scale);
      leftWingGroup.add(lwMesh);
      const rwMesh = new THREE.Mesh(new THREE.BoxGeometry(halfSpan, 0.32 * scale, chord), rightWingMat);
      rwMesh.position.set(halfSpan * 0.5, 0.1 * scale, 1.0 * scale);
      rightWingGroup.add(rwMesh);
    }

    // National wing insignia + Fleet-colored wingtips
    const insigY = isBiplane ? 1.52 * scale : 0.16 * scale;
    const insigX = isTwin ? 5.6 * scale : 4.1 * scale;
    const roundelGeo = new THREE.CylinderGeometry(0.85 * scale, 0.85 * scale, 0.36 * scale, 10);
    const lRoundel = new THREE.Mesh(roundelGeo, roundelMat);
    lRoundel.position.set(-insigX, insigY, 1.0 * scale);
    leftWingGroup.add(lRoundel);
    const rRoundel = new THREE.Mesh(roundelGeo, roundelMat);
    rRoundel.position.set(insigX, insigY, 1.0 * scale);
    rightWingGroup.add(rRoundel);

    const tipX = isTwin ? halfSpan - 0.7 * scale : 6.5 * scale;
    const lwTip = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.35 * scale, 2.1 * scale), accentMat);
    lwTip.position.set(-tipX, insigY - 0.02, 1.0 * scale);
    leftWingGroup.add(lwTip);
    const rwTip = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.35 * scale, 2.1 * scale), accentMat);
    rwTip.position.set(tipX, insigY - 0.02, 1.0 * scale);
    rightWingGroup.add(rwTip);

    // Engines & Propellers:
    // - Twin-engine (B-25 / Mosquito): 2 wing-mounted engine nacelles + 2 independent propeller discs!
    // - Single-engine: 1 nose propeller disc!
    let leftEngineMat: THREE.MeshStandardMaterial | undefined;
    let rightEngineMat: THREE.MeshStandardMaterial | undefined;
    let leftProp: THREE.Object3D | undefined;
    let rightProp: THREE.Object3D | undefined;
    let singleProp: THREE.Object3D | undefined;
    let leftEngineOffsetX: number | undefined;
    let rightEngineOffsetX: number | undefined;

    if (isTwin) {
      const nacX = 3.15 * scale;
      leftEngineOffsetX = -nacX;
      rightEngineOffsetX = nacX;
      leftEngineMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.45 });
      rightEngineMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.45 });

      const nacGeo = new THREE.CylinderGeometry(0.56 * scale, 0.62 * scale, 3.8 * scale, 8);
      nacGeo.rotateX(Math.PI / 2);
      const lNac = new THREE.Mesh(nacGeo, leftEngineMat);
      lNac.position.set(-nacX, -0.1 * scale, 2.0 * scale);
      leftWingGroup.add(lNac);
      const rNac = new THREE.Mesh(nacGeo, rightEngineMat);
      rNac.position.set(nacX, -0.1 * scale, 2.0 * scale);
      rightWingGroup.add(rNac);

      const twinPropGeo = new THREE.CylinderGeometry(1.38 * scale, 1.38 * scale, 0.12, 10);
      leftProp = new THREE.Mesh(twinPropGeo, propMat.clone());
      leftProp.rotation.x = Math.PI / 2;
      leftProp.position.set(-nacX, -0.1 * scale, 4.0 * scale);
      leftWingGroup.add(leftProp);

      rightProp = new THREE.Mesh(twinPropGeo, propMat.clone());
      rightProp.rotation.x = Math.PI / 2;
      rightProp.position.set(nacX, -0.1 * scale, 4.0 * scale);
      rightWingGroup.add(rightProp);
    } else {
      const prop = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45 * scale, 1.45 * scale, 0.12, 10),
        propMat.clone()
      );
      prop.rotation.x = Math.PI / 2;
      prop.position.set(0, 0, 5.4 * scale);
      g.add(prop);
      singleProp = prop;
    }

    g.add(leftWingGroup);
    g.add(rightWingGroup);

    // Tail assembly: B-25 iconic H-Tail (twin vertical fins) vs standard single vertical fin!
    const tailZ = isTwin ? -5.1 * scale : -4.5 * scale;
    const hTailSpan = geom === 'twin_h_tail' ? 6.0 * scale : 4.8 * scale;
    const hTail = new THREE.Mesh(new THREE.BoxGeometry(hTailSpan, 0.24 * scale, 1.35 * scale), tailMat);
    hTail.position.set(0, 0.25 * scale, tailZ);
    g.add(hTail);

    if (geom === 'twin_h_tail') {
      const finGeo = new THREE.BoxGeometry(0.24 * scale, 2.2 * scale, 1.65 * scale);
      const lFin = new THREE.Mesh(finGeo, accentMat);
      lFin.position.set(-hTailSpan * 0.48, 0.55 * scale, tailZ);
      g.add(lFin);
      const rFin = new THREE.Mesh(finGeo, accentMat);
      rFin.position.set(hTailSpan * 0.48, 0.55 * scale, tailZ);
      g.add(rFin);
    } else {
      const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 2.0 * scale, 1.5 * scale), accentMat);
      vFin.position.set(0, 1.1 * scale, tailZ);
      g.add(vFin);
    }

    let ordnanceMesh: THREE.Object3D | null = null;
    if (!isFighter) {
      const ordGeo =
        role === 'torp_bomber'
          ? new THREE.CylinderGeometry(0.32, 0.32, 5.2, 6)
          : new THREE.SphereGeometry(isTwin ? 0.80 : 0.65, 6, 6);
      if (role === 'torp_bomber') ordGeo.rotateX(Math.PI / 2);
      ordnanceMesh = new THREE.Mesh(ordGeo, darkMat);
      ordnanceMesh.position.set(0, -1.0 * Math.min(1.2, scale), 0.8);
      g.add(ordnanceMesh);
    } else if (hasLightBomb) {
      // Smaller underbelly light bomb carried by fighters for AA-suppression strikes under air superiority
      const smallBombGeo = new THREE.SphereGeometry(0.40, 6, 6);
      ordnanceMesh = new THREE.Mesh(smallBombGeo, darkMat);
      ordnanceMesh.position.set(0, -0.78, 0.5);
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
        leftEngineMat,
        rightEngineMat,
        leftProp,
        rightProp,
        singleProp,
        leftEngineOffsetX,
        rightEngineOffsetX,
      },
    };
  }

  private syncAircraftVisualDamage(u: AircraftUnit): void {
    const pv = u.partVisuals;
    const d = u.damage;
    pv.leftWingGroup.visible = d.snappedWing !== 'left';
    pv.rightWingGroup.visible = d.snappedWing !== 'right';

    // Stop/hide feathered propeller disc when an engine dies!
    if (pv.leftProp) pv.leftProp.visible = d.leftEngine > 0.05;
    if (pv.rightProp) pv.rightProp.visible = d.rightEngine > 0.05;
    if (pv.singleProp) pv.singleProp.visible = d.engine > 0.05;

    if (this.xrayMode) {
      const engOrFuel = Math.min(d.engine, d.fuelTank);
      pv.fuselageMat.color.setHex(getModuleColorHex(engOrFuel, d.fuelFire, d.engine <= 0.05 || !d.pilotAlive));
      pv.leftWingMat.color.setHex(getModuleColorHex(d.leftWing, false, d.leftWing <= 0.05));
      pv.rightWingMat.color.setHex(getModuleColorHex(d.rightWing, false, d.rightWing <= 0.05));
      pv.tailMat.color.setHex(getModuleColorHex(d.tail, false, d.tail <= 0.05));
      if (pv.leftEngineMat) {
        pv.leftEngineMat.color.setHex(getModuleColorHex(d.leftEngine, false, d.leftEngine <= 0.05));
      }
      if (pv.rightEngineMat) {
        pv.rightEngineMat.color.setHex(getModuleColorHex(d.rightEngine, false, d.rightEngine <= 0.05));
      }
    } else {
      pv.fuselageMat.color.setHex(d.fuelFire ? 0x6b2c1a : pv.baseColorHex);
      pv.leftWingMat.color.setHex(pv.baseColorHex);
      pv.rightWingMat.color.setHex(pv.baseColorHex);
      pv.tailMat.color.setHex(pv.baseColorHex);
      if (pv.leftEngineMat) pv.leftEngineMat.color.setHex(d.leftEngine <= 0.05 ? 0x26262a : pv.baseColorHex);
      if (pv.rightEngineMat) pv.rightEngineMat.color.setHex(d.rightEngine <= 0.05 ? 0x26262a : pv.baseColorHex);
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
    groundTargetPos: THREE.Vector3 | null = null,
    options?: {
      mission?: 'strike' | 'cap' | 'escort';
      escortSquadronId?: number | null;
      groundTargetPositions?: THREE.Vector3[];
      modelIds?: AircraftModelId[];
    }
  ): number {
    const spec = carrier.config.airWing;
    if (!spec || count <= 0) return -1;

    const squadronId = this.nextSquadronId++;
    const mission: 'strike' | 'cap' | 'escort' =
      options?.mission ?? (role === 'fighter' ? 'cap' : 'strike');
    const escortSquadronId = options?.escortSquadronId ?? null;
    const fwd = new THREE.Vector3(Math.sin(carrier.heading), 0, Math.cos(carrier.heading));
    const deckY = carrier.config.freeboard + 2.6;
    const vSlots = this.buildFormationOffsets(count, role);

    const defaultPlaneModelId =
      role === 'fighter'
        ? spec.fighterModelId
        : role === 'dive_bomber'
        ? spec.diveBomberModelId
        : spec.torpBomberModelId;
    const defaultPlaneLabel =
      role === 'fighter'
        ? spec.fighterName
        : role === 'dive_bomber'
        ? spec.diveBomberName
        : spec.torpBomberName;
    const launchedNames = new Set<string>();

    for (let i = 0; i < count; i++) {
      const startPos = carrier.position.clone().addScaledVector(fwd, -60);
      startPos.y = deckY;

      const planeModelId = options?.modelIds?.[i] ?? defaultPlaneModelId;
      const planeModel = planeModelId ? getAircraftModel(planeModelId) : undefined;
      const planeLabel = planeModel?.nameCn ?? defaultPlaneLabel;
      launchedNames.add(planeLabel);
      const effectiveSpeed = planeModel
        ? Math.round(planeModel.speed * (role === 'fighter' ? 1.15 : 1.1))
        : role === 'fighter'
        ? spec.fighterSpeed
        : spec.planeSpeed;

      const airStyle =
        planeModel?.style ??
        spec.airframeStyle ??
        (carrier.config.nation === '美国' ? 'usn_late' : carrier.config.nation === '英国' ? 'rn' : 'ijn_midway');
      const carriesLightBomb = role === 'fighter' && !!planeModel?.lightBomb;
      const { mesh, ordnanceMesh, partVisuals } = this.buildAircraftMesh(
        carrier.config.fleet,
        role,
        airStyle,
        carriesLightBomb,
        planeModel?.airframe
      );
      mesh.position.copy(startPos);

      // Alternating left/right anvil fan angle for torpedo bombers, subtle spread for dive bombers
      const sideSign = i % 2 === 0 ? 1 : -1;
      const rank = Math.floor(i / 2);
      const attackAngleOffset =
        role === 'torp_bomber'
          ? sideSign * (0.28 + Math.min(3, rank) * 0.14)
          : sideSign * (0.08 + Math.min(3, rank) * 0.06);

      const groundTargetsList = options?.groundTargetPositions;
      const assignedGroundTarget =
        !target && groundTargetsList && groundTargetsList.length > 0
          ? groundTargetsList[Math.floor(i / 2) % groundTargetsList.length].clone()
          : groundTargetPos
          ? groundTargetPos.clone()
          : null;

      const unit: AircraftUnit = {
        id: this.nextId++,
        squadronId,
        slotIndex: i,
        carrier,
        homePos: carrier.position.clone(),
        fleet: carrier.config.fleet,
        role,
        mission,
        escortSquadronId,
        modelName: planeLabel,
        modelSpec: planeModel,
        targetShip: target,
        targetGroundPos: assignedGroundTarget,
        targetPlaneId: null,
        state: i === 0 ? 'takeoff' : 'queued',
        launchDelay: i * 0.55,
        position: startPos,
        velocity: fwd.clone().multiplyScalar(carrier.speed + 52),
        speed: effectiveSpeed,
        damage: createAircraftDamage(planeModel?.airframe),
        age: 0,
        stateTimer: 0,
        gunCooldown: 0,
        defensiveCooldown: 0,
        strafePassesDone: 0,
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

    const launchedLabel = Array.from(launchedNames).join(' / ') || defaultPlaneLabel;
    const missionText =
      role === 'fighter'
        ? mission === 'escort'
          ? `护航攻击编队${target ? `奔袭 ${target.config.nameCn}` : ''}（夺权后压制防空并投轻弹）`
          : '执行舰队防空巡逻与拦截 (CAP)'
        : target
        ? `空中编队集结后奔袭 ${target.config.nameCn}`
        : '空中编队集结后对岛屿目标实施轰炸支援';

    onLog({
      time: battleTime,
      fleet: carrier.config.fleet,
      severity: 'info',
      text: `✈ ${carrier.config.nameCn} 依次放飞 ${count} 架 ${launchedLabel}，${missionText}！`,
    });
    return squadronId;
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
    modelId?: AircraftModelId,
    options?: {
      mission?: 'strike' | 'cap' | 'escort';
      escortSquadronId?: number | null;
      groundTargetPositions?: THREE.Vector3[];
    }
  ): number {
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
    const mission: 'strike' | 'cap' | 'escort' =
      options?.mission ?? (effectiveRole === 'fighter' ? 'cap' : 'strike');
    const escortSquadronId = options?.escortSquadronId ?? null;
    const effectiveSpeed = Math.round(model.speed * 1.15);

    for (let i = 0; i < count; i++) {
      const startPos = runwayPos.clone().addScaledVector(fwd, -45);
      startPos.y = runwayPos.y + 3.0;
      const carriesLightBomb = effectiveRole === 'fighter' && !!model.lightBomb;
      const { mesh, ordnanceMesh, partVisuals } = this.buildAircraftMesh(
        fleet,
        effectiveRole,
        model.style,
        carriesLightBomb,
        model.airframe
      );
      mesh.position.copy(startPos);

      const sideSign = i % 2 === 0 ? 1 : -1;
      const rank = Math.floor(i / 2);
      const attackAngleOffset =
        effectiveRole === 'torp_bomber'
          ? sideSign * (0.28 + Math.min(3, rank) * 0.14)
          : sideSign * (0.08 + Math.min(3, rank) * 0.06);

      const groundTargetsList = options?.groundTargetPositions;
      const assignedGroundTarget =
        !target && groundTargetsList && groundTargetsList.length > 0
          ? groundTargetsList[Math.floor(i / 2) % groundTargetsList.length].clone()
          : null;

      const unit: AircraftUnit = {
        id: this.nextId++,
        squadronId,
        slotIndex: i,
        carrier: null,
        homePos: runwayPos.clone(),
        fleet,
        role: effectiveRole,
        mission,
        escortSquadronId,
        modelName: model.nameCn,
        modelSpec: model,
        targetShip: target,
        targetGroundPos: assignedGroundTarget,
        targetPlaneId: null,
        state: i === 0 ? 'takeoff' : 'queued',
        launchDelay: i * 0.6,
        position: startPos,
        velocity: fwd.clone().multiplyScalar(68),
        speed: effectiveSpeed,
        damage: createAircraftDamage(model.airframe),
        age: 0,
        stateTimer: 0,
        gunCooldown: 0,
        defensiveCooldown: 0,
        strafePassesDone: 0,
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

    const missionTag =
      effectiveRole === 'fighter' && mission === 'escort'
        ? '执行护航与防空压制任务'
        : effectiveRole === 'fighter'
        ? '升空巡逻拦截'
        : target
        ? `奔袭 ${target.config.nameCn}`
        : '升空突击';

    onLog({
      time: battleTime,
      fleet,
      severity: 'info',
      text: `🛫 ${airfieldLabel} 跑道起飞 ${count} 架 ${model.nameCn}（${missionTag}）！`,
    });
    return squadronId;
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
          : u.state === 'flak_suppress'
          ? '压制防空/投轻弹'
          : u.state === 'escort'
          ? '编队护航'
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

    // 1. REAL PHYSICAL 3-TIER ANTI-AIRCRAFT GUNNERY (Heavy AA + Medium Autocannons + Close AA Machine Guns!)
    this.updateShipAAGuns(dt, battleTime, allShips, onLog);

    // 2. STEP AIRBORNE 3D AA SHELLS & RESOLVE CONTACT / TIMED / VT PROXIMITY FUZES!
    this.stepAAProjectiles(dt, battleTime, getWaveHeight, onLog);

    // 3. UPDATE ALL 3D AIRCRAFT (Staggered Takeoff -> Form Up -> V-Formation Attack / Fighter Dogfight -> RTB)
    this.updateAircraft(dt, battleTime, allShips, getWaveHeight, onLog, drops);

    return drops;
  }

  /**
   * Physical 3-Tier Anti-Aircraft Gunnery:
   * - Tier 1 (Outer ~1100-1350m): Heavy Dual-Purpose AA Guns (timed / VT proximity fuzes)
   * - Tier 2 (Mid ~650-850m): Medium AA Autocannons (40mm Bofors / 37mm / 25mm contact shells)
   * - Tier 3 (Inner ~440m): Close-Range AA Machine Guns (20mm Oerlikon / 12.7mm / 13.2mm rapid tracer fire)
   * - Each tier degrades smoothly in fire rate, density & accuracy as mounts take suppression or local blast damage!
   */
  private updateShipAAGuns(
    dt: number,
    battleTime: number,
    allShips: Battleship[],
    onLog: (entry: BattleLogEntry) => void
  ): void {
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
      // AA suppression from enemy strafing/light bombs degrades director tracking & fuze setting!
      const aaSup = ship.aaSuppression;
      const aaSum = ship.getAABatterySummary();
      const medEff = aaSum.mediumAA.efficiency;
      const timedFuzeErrorStd =
        (effectiveAAFireControl === 'radar_aa'
          ? 0.18
          : effectiveAAFireControl === 'optical_aa'
          ? 0.25
          : 0.62) *
        (1 + aaSup * 0.78);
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

        const isLightAA = spec.category === 'light';
        // If all distributed medium AA positions are temporarily pinned or destroyed, pause this tier cleanly
        if (isLightAA && aaSum.mediumAA.active <= 0) continue;
        // Exposed medium AA crews duck intermittently during heavy strafing suppression
        if (isLightAA && aaSup > 0.52 && Math.random() < (aaSup - 0.35) * 0.52) {
          this.turretAAReload.set(key, 0.75 + Math.random() * 0.55);
          continue;
        }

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
        // Gradual degradation: fire rate & accuracy drop smoothly with surviving/unsuppressed AA battery efficiency!
        const reloadBase = (spec.aaReloadTime ?? 2.5) / (1 + Math.max(0, spec.barrels - 1) * 0.38);
        const powerReloadMult = 0.65 + 0.35 * power;
        const tierRateFactor = isLightAA ? Math.max(0.24, medEff) : 1 / (1 + aaSup * 0.85);
        this.turretAAReload.set(
          key,
          (reloadBase / (powerReloadMult * tierRateFactor)) * (0.85 + Math.random() * 0.3)
        );

        // Pick one barrel tip to spawn tracer/shell cleanly (keeps performance crisp even with large squadrons!)
        const tip = turret.barrelTips[Math.floor(Math.random() * turret.barrelTips.length)];
        const spawnPos = new THREE.Vector3();
        tip.getWorldPosition(spawnPos);

        // Fast-moving / diving aircraft are harder to track; damaged/suppressed AA crews suffer wider dispersion!
        const targetSpeed = bestPlane.velocity.length();
        const speedPenalty = 1.0 + Math.max(0, targetSpeed - 150) / 360;
        const degradationDispMult = isLightAA
          ? 1 + (1 - medEff) * 1.35 + aaSup * 0.65
          : 1 + aaSup * 0.85;
        const effectiveDisp =
          baseAimDispersion * (spec.aaDispersionMult ?? 1.0) * speedPenalty * degradationDispMult;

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

      // ===== TIER 3 INNER AA RING: DISTRIBUTED CLOSE-RANGE AA MACHINE GUNS (20mm Oerlikon / 12.7mm / 13.2mm, <=440m) =====
      if (aaSum.closeMG.active > 0 && ship.aaBattery.closeMGReloadTimer <= 0) {
        const closeRange = isWWI ? 260 : 440;
        const closeCeiling = isWWI ? 160 : 275;
        const nearPlanes: Array<{ plane: AircraftUnit; dist: number }> = [];
        for (const p of activePlanes) {
          if (p.fleet === ship.config.fleet || p.position.y > closeCeiling) continue;
          const d = ship.position.distanceTo(p.position);
          if (d <= closeRange) nearPlanes.push({ plane: p, dist: d });
        }
        if (nearPlanes.length > 0) {
          const mgEff = aaSum.closeMG.efficiency;
          // Higher active MG count & efficiency = denser, faster close-range tracer fire!
          const activeMountScale = Math.min(2.6, Math.sqrt(aaSum.closeMG.active / 4));
          ship.aaBattery.closeMGReloadTimer =
            (0.68 / Math.max(0.22, mgEff * activeMountScale)) * (0.8 + Math.random() * 0.4);

          const targetEntry = nearPlanes[Math.floor(Math.random() * Math.min(4, nearPlanes.length))];
          const activeMGs = ship.aaBattery.closeMGMounts.filter((m) => !m.destroyed && m.disabledTimer <= 0);
          const mount = activeMGs[Math.floor(Math.random() * activeMGs.length)];
          if (mount) {
            const zLocal = mount.zNorm * ship.config.length * 0.45;
            const xLocal = mount.side * ship.config.beam * 0.36;
            const sinH = Math.sin(ship.heading);
            const cosH = Math.cos(ship.heading);
            const origin = new THREE.Vector3(
              ship.position.x + sinH * zLocal + cosH * xLocal,
              ship.config.freeboard + 3.5,
              ship.position.z + cosH * zLocal - sinH * xLocal
            );
            const dir = targetEntry.plane.position.clone().sub(origin).normalize();
            this.effects.spawnAirTracer(origin, dir, ship.config.fleet, 0xfca5a5);

            // Probabilistic close-range MG burst hit (degrades smoothly with suppression, range & target speed!)
            const rangeFactor = 1.0 - (targetEntry.dist / closeRange) * 0.65;
            const hitProb =
              (isWWI ? 0.05 : 0.14) *
              mgEff *
              rangeFactor *
              Math.min(1.5, activeMountScale * 0.75);
            if (Math.random() < hitProb) {
              this.damageAircraft(
                targetEntry.plane,
                11 + Math.random() * 10,
                ship,
                '近距防空机枪',
                battleTime,
                onLog,
                false,
                ship.config.fleet,
                'flak_below'
              );
            }
          }
        }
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
    killerFleetOverride?: FleetSide,
    hitContext: AircraftHitContext = 'flak_below'
  ): void {
    if (plane.state === 'crashing') return;
    const isShrapnel = !isAirToAir && weaponTag.includes('炮') && !weaponTag.includes('碰炸');
    const hit = applyAircraftModularHit(plane.damage, dmg, isShrapnel, hitContext);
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
    // Pre-compute squadron leaders, strike centroids & per-fleet active fighters (for escort & air superiority!)
    const squadLeaders = new Map<number, AircraftUnit>();
    const squadHasQueued = new Set<number>();
    const squadStrikeInfo = new Map<
      number,
      { posSum: THREE.Vector3; velSum: THREE.Vector3; count: number; targetShip: Battleship | null; fleet: FleetSide }
    >();
    const activeFightersByFleet: Record<FleetSide, AircraftUnit[]> = { teamA: [], teamB: [] };
    const activeStrikesByFleet: Record<FleetSide, AircraftUnit[]> = { teamA: [], teamB: [] };

    for (const u of this.units) {
      if (u.state === 'queued' || u.state === 'takeoff') squadHasQueued.add(u.squadronId);
      if (u.state !== 'crashing' && u.state !== 'queued') {
        const cur = squadLeaders.get(u.squadronId);
        if (!cur || u.slotIndex < cur.slotIndex) {
          squadLeaders.set(u.squadronId, u);
        }
        if (u.role === 'fighter') {
          activeFightersByFleet[u.fleet].push(u);
        } else if (u.state === 'form_up' || u.state === 'approach' || u.state === 'attack') {
          activeStrikesByFleet[u.fleet].push(u);
          let info = squadStrikeInfo.get(u.squadronId);
          if (!info) {
            info = {
              posSum: new THREE.Vector3(),
              velSum: new THREE.Vector3(),
              count: 0,
              targetShip: u.targetShip && !u.targetShip.isSinking() ? u.targetShip : null,
              fleet: u.fleet,
            };
            squadStrikeInfo.set(u.squadronId, info);
          }
          info.posSum.add(u.position);
          info.velSum.add(u.velocity);
          info.count++;
          if (!info.targetShip && u.targetShip && !u.targetShip.isSinking()) {
            info.targetShip = u.targetShip;
          }
        }
      }
    }

    const hasAirSuperiorityAt = (fleet: FleetSide, pos: THREE.Vector3): boolean => {
      const enemyFleet: FleetSide = fleet === 'teamA' ? 'teamB' : 'teamA';
      const friendlyF = activeFightersByFleet[fleet];
      const enemyF = activeFightersByFleet[enemyFleet];
      let localEnemyF = 0;
      for (const ef of enemyF) {
        if (ef.state === 'rtb') continue;
        if (ef.position.distanceTo(pos) < 2200) localEnemyF++;
      }
      if (localEnemyF > 0) return false;
      const totalEnemyCombatF = enemyF.filter((ef) => ef.state !== 'rtb').length;
      return totalEnemyCombatF === 0 || friendlyF.length >= totalEnemyCombatF * 1.6;
    };

    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      u.age += dt;
      u.stateTimer += dt;
      if (u.gunCooldown > 0) u.gunCooldown = Math.max(0, u.gunCooldown - dt);
      if (u.defensiveCooldown > 0) u.defensiveCooldown = Math.max(0, u.defensiveCooldown - dt);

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
      if (
        u.damage.fuelFire ||
        u.damage.engine < 0.72 ||
        (u.damage.engineCount === 2 && (u.damage.leftEngine < 0.65 || u.damage.rightEngine < 0.65))
      ) {
        u.smokeAccum += dt;
        if (u.smokeAccum >= 0.14) {
          u.smokeAccum = 0;
          if (u.damage.fuelFire) {
            this.effects.spawnFirePlume(u.position);
          } else if (u.damage.engineCount === 2) {
            // Emit dark smoke specifically from whichever wing engine nacelle is damaged/dead!
            const fwdFlat = u.velocity.clone().setY(0).normalize();
            const rightVec = new THREE.Vector3(fwdFlat.z, 0, -fwdFlat.x);
            if (u.damage.leftEngine < 0.65) {
              const pL = u.position.clone().addScaledVector(rightVec, u.partVisuals.leftEngineOffsetX ?? -4.0);
              this.effects.spawnFunnelSmoke(pL, u.velocity);
            }
            if (u.damage.rightEngine < 0.65) {
              const pR = u.position.clone().addScaledVector(rightVec, u.partVisuals.rightEngineOffsetX ?? 4.0);
              this.effects.spawnFunnelSmoke(pR, u.velocity);
            }
          } else {
            this.effects.spawnFunnelSmoke(u.position, u.velocity);
          }
        }
      }

      // Historical Bomber / Torpedo Bomber Defensive Gunner Fire (ONLY for models that historically carried defensive guns!)
      const defGun = u.modelSpec?.defensiveGun;
      if (
        defGun &&
        u.role !== 'fighter' &&
        u.state !== 'takeoff' &&
        u.damage.armament > 0.25 &&
        !(u.role === 'dive_bomber' && u.state === 'attack') &&
        u.defensiveCooldown <= 0
      ) {
        const fwdDir = u.velocity.lengthSq() > 1 ? u.velocity.clone().normalize() : new THREE.Vector3(0, 0, 1);
        let bestThreat: AircraftUnit | null = null;
        let bestThreatScore = defGun.range;

        for (const enemy of this.units) {
          if (enemy.fleet === u.fleet || enemy.state === 'queued' || enemy.state === 'crashing') continue;
          const dist = u.position.distanceTo(enemy.position);
          if (dist > defGun.range) continue;

          const dirToEnemy = enemy.position.clone().sub(u.position).normalize();
          // Rear-cockpit / dorsal-rear guns cannot fire straight forward through the propeller!
          if (defGun.rearHemisphereOnly && fwdDir.dot(dirToEnemy) > 0.32) continue;

          const fighterBonus = enemy.role === 'fighter' ? -60 : 0;
          if (dist + fighterBonus < bestThreatScore) {
            bestThreatScore = dist + fighterBonus;
            bestThreat = enemy;
          }
        }

        if (bestThreat) {
          u.defensiveCooldown = defGun.cooldownSec * (0.85 + Math.random() * 0.3);
          const dirToThreat = bestThreat.position.clone().sub(u.position).normalize();
          const gunPos = u.position.clone().addScaledVector(fwdDir, -3.5);
          gunPos.y += 1.0;
          this.effects.spawnAirTracer(gunPos, dirToThreat, u.fleet, 0xfef08a);
          const gunnerDamage = defGun.damagePerBurst * (0.72 + Math.random() * 0.52);
          this.damageAircraft(
            bestThreat,
            gunnerDamage,
            u.carrier,
            `${u.modelName}(${defGun.label})`,
            battleTime,
            onLog,
            true,
            u.fleet,
            'defensive_gun'
          );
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
          u.state = u.role === 'fighter' ? (u.mission === 'escort' ? 'escort' : 'cap') : 'form_up';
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
            u.carrier.recoverAircraft(u.role, u.modelSpec?.id);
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
      // 3. FIGHTER CAP / ESCORT / AIR-TO-AIR DOGFIGHT / AIR-SUPERIORITY AA SUPPRESSION & LIGHT BOMBING!
      else if (u.role === 'fighter') {
        const escortInfo =
          u.escortSquadronId !== null ? squadStrikeInfo.get(u.escortSquadronId) ?? null : null;
        const escortCentroid = escortInfo
          ? escortInfo.posSum.clone().divideScalar(Math.max(1, escortInfo.count))
          : null;

        // 3a. Scan for hostile aircraft (escorts protect their strike package; committed flak-suppress dives only break off for close threats)
        let targetPlane: AircraftUnit | null = null;
        const maxScan = u.state === 'flak_suppress' ? 1050 : u.mission === 'escort' ? 2100 : 2800;
        let bestScore = maxScan;
        for (const other of this.units) {
          if (other.fleet === u.fleet || other.state === 'queued' || other.state === 'crashing') continue;
          const d = u.position.distanceTo(other.position);
          if (u.state === 'flak_suppress' && other.role !== 'fighter') continue;
          let priorityBonus = other.role === 'fighter' ? 0 : -420;
          if (escortCentroid && other.position.distanceTo(escortCentroid) < 1250) {
            // Escort fighters aggressively intercept enemy fighters threatening their bombers!
            priorityBonus = other.role === 'fighter' ? -680 : -320;
          }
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
            // Compute real engagement aspect so hit parts reflect tail-chase vs head-on vs deflection beam shots!
            const targetFwd =
              targetPlane.velocity.lengthSq() > 1
                ? targetPlane.velocity.clone().normalize()
                : new THREE.Vector3(0, 0, 1);
            const aspectDot = targetFwd.dot(dirToTarget);
            const hitCtx: AircraftHitContext =
              aspectDot > 0.42 ? 'rear_pursuit' : aspectDot < -0.42 ? 'head_on' : 'side_beam';
            this.damageAircraft(
              targetPlane,
              fp * (0.65 + Math.random() * 0.55),
              u.carrier,
              fighterName,
              battleTime,
              onLog,
              true,
              u.fleet,
              hitCtx
            );
          }
        } else {
          // 3b. No immediate aerial threat -> Check Air Superiority for Pre-Strike AA Suppression & Light Bombing!
          let suppressTarget: Battleship | null = null;
          if (escortInfo?.targetShip && !escortInfo.targetShip.isSinking()) {
            suppressTarget = escortInfo.targetShip;
          } else if (u.targetShip && !u.targetShip.isSinking()) {
            suppressTarget = u.targetShip;
          } else {
            // Check if any friendly strike wave is approaching an enemy warship that needs pre-strike flak suppression!
            const friendlyStrikes = activeStrikesByFleet[u.fleet];
            for (const sp of friendlyStrikes) {
              if (sp.targetShip && !sp.targetShip.isSinking()) {
                suppressTarget = sp.targetShip;
                break;
              }
            }
            if (!suppressTarget && !u.droppedOrdnance) {
              // Under complete air superiority, CAP fighters carrying light bombs can also dive-strafe enemy ships!
              const enemies = allShips.filter((s) => s.config.fleet !== u.fleet && !s.isSinking());
              if (enemies.length > 0) {
                enemies.sort((a, b) => {
                  const pa = a.config.category === 'CV' ? -900 : a.config.category === 'BB' ? -450 : 0;
                  const pb = b.config.category === 'CV' ? -900 : b.config.category === 'BB' ? -450 : 0;
                  return (u.position.distanceTo(a.position) + pa) - (u.position.distanceTo(b.position) + pb);
                });
                suppressTarget = enemies[0];
              }
            }
          }

          const enemyFleet: FleetSide = u.fleet === 'teamA' ? 'teamB' : 'teamA';
          const enemyCombatFighters = activeFightersByFleet[enemyFleet].filter((ef) => ef.state !== 'rtb').length;
          const friendlyStrikeApproachingTarget =
            !!suppressTarget &&
            activeStrikesByFleet[u.fleet].some(
              (sp) =>
                sp.targetShip === suppressTarget &&
                sp.position.distanceTo(suppressTarget!.position) < 2350
            );
          const distToSuppress = suppressTarget ? u.position.distanceTo(suppressTarget.position) : Infinity;

          const canFlakSuppress =
            !!suppressTarget &&
            u.strafePassesDone < 2 &&
            hasAirSuperiorityAt(u.fleet, suppressTarget.position) &&
            (u.state === 'flak_suppress' ||
              (u.mission === 'escort' && distToSuppress < 1750) ||
              friendlyStrikeApproachingTarget ||
              (!u.droppedOrdnance && enemyCombatFighters === 0 && distToSuppress < 3200));

          if (canFlakSuppress && suppressTarget) {
            u.state = 'flak_suppress';
            u.targetShip = suppressTarget;
            const deckY = suppressTarget.config.freeboard + 6;
            const leadPos = suppressTarget.position.clone().addScaledVector(suppressTarget.velocity, 0.75);
            leadPos.y = deckY + 14;
            const horizDist = Math.hypot(
              suppressTarget.position.x - u.position.x,
              suppressTarget.position.z - u.position.z
            );
            const dist3D = u.position.distanceTo(leadPos);

            // High-speed oblique strafing dive onto enemy warship deck & AA gun tubs!
            const desiredVel = leadPos.clone().sub(u.position).normalize().multiplyScalar(u.speed * 1.24);
            u.velocity.lerp(desiredVel, Math.min(1, dt * 4.4));

            // Forward 12.7mm / 20mm cannon strafing run suppressing deck AA crews!
            const fwdDir = u.velocity.clone().normalize();
            const dirToDeck = leadPos.clone().sub(u.position).normalize();
            if (dist3D <= 700 && dist3D >= 120 && fwdDir.dot(dirToDeck) > 0.76 && u.gunCooldown <= 0) {
              u.gunCooldown = 0.16;
              this.effects.spawnAirTracer(u.position, dirToDeck, u.fleet);
              if (Math.random() < 0.65) {
                const sparkPt = suppressTarget.position.clone();
                sparkPt.x += (Math.random() - 0.5) * suppressTarget.config.beam * 0.7;
                sparkPt.y = suppressTarget.config.freeboard + 3 + Math.random() * 6;
                sparkPt.z += (Math.random() - 0.5) * suppressTarget.config.length * 0.45;
                this.effects.spawnHitExplosion(sparkPt, 'overpen', 25);
              }
              const strafePow = u.modelSpec?.strafeSuppressionPower ?? 1.0;
              const strafeLocal = new THREE.Vector3(
                (Math.random() - 0.5) * suppressTarget.config.beam * 0.7,
                suppressTarget.config.freeboard + 3,
                (Math.random() - 0.5) * suppressTarget.config.length * 0.76
              );
              suppressTarget.applyAASuppression(
                0.105 * strafePow,
                battleTime,
                `${u.modelName} 俯冲扫射`,
                onLog,
                'strafe',
                u.fleet,
                strafeLocal
              );
            }

            // Release smaller fighter-carried light bomb at bottom of strafing dive!
            const lightBomb = u.modelSpec?.lightBomb;
            if (!u.droppedOrdnance && lightBomb && (u.position.y <= deckY + 135 || horizDist <= 225)) {
              u.droppedOrdnance = true;
              if (u.ordnanceMesh) u.ordnanceMesh.visible = false;
              const bombSpec: TurretSpec = {
                id: `lbomb-${u.id}`,
                label: lightBomb.label,
                category: 'secondary',
                caliberMm: 127,
                barrels: 1,
                shellType: 'HE',
                position: [0, 0, 0],
                restYaw: 0,
                arcHalfWidth: Math.PI,
                minRange: 0,
                maxRange: 3000,
                reloadTime: 10,
                muzzleVelocity: 225,
                dragCoeff: 0.00018,
                damage: lightBomb.damage,
                penetrationMm: lightBomb.penetrationMm,
                fireChance: 0.42,
                floodChance: 0.02,
                dispersionRad: 0.05,
                traverseSpeed: 1,
                elevationSpeed: 1,
                maxElevation: 1,
                barrelLength: 1,
                turretScale: 1,
              };
              // Distribute light bombs along target ship's deck from bow AA tubs to stern AA mounts!
              const hullOffsetZ = (Math.random() - 0.5) * suppressTarget.config.length * 0.76;
              const bombTarget = suppressTarget.position.clone().addScaledVector(suppressTarget.velocity, 0.72);
              bombTarget.x += Math.sin(suppressTarget.heading) * hullOffsetZ + (Math.random() - 0.5) * 34;
              bombTarget.z += Math.cos(suppressTarget.heading) * hullOffsetZ + (Math.random() - 0.5) * 34;
              const bombVel = bombTarget.sub(u.position).normalize().multiplyScalar(225);
              drops.push({
                carrier: u.carrier,
                fleet: u.fleet,
                position: u.position.clone(),
                velocity: bombVel,
                spec: bombSpec,
              });
              if (u.slotIndex === 0) {
                onLog({
                  time: battleTime,
                  fleet: u.fleet,
                  severity: 'info',
                  text: `💣 ${u.modelName} 制空编队俯冲扫射并向 ${suppressTarget.config.nameCn} 投掷 ${lightBomb.label} 压制防空！`,
                });
              }
              u.strafePassesDone++;
              u.velocity.y = 78;
              u.state = u.strafePassesDone >= 2 ? 'rtb' : u.mission === 'escort' ? 'escort' : 'cap';
              u.stateTimer = 0;
            } else if (horizDist <= 155 || u.position.y <= deckY + 46) {
              // Completed strafing-only pass -> pull up sharply!
              u.strafePassesDone++;
              u.velocity.y = 82;
              u.state = u.strafePassesDone >= 2 ? 'rtb' : u.mission === 'escort' ? 'escort' : 'cap';
              u.stateTimer = 0;
            }
          } else if (u.mission === 'escort' && escortCentroid && escortInfo) {
            // 3c. High-cover Fighter Escort flying ahead & above friendly bomber/torpedo squadron!
            u.state = 'escort';
            const strikeFwd =
              escortInfo.velSum.lengthSq() > 1
                ? escortInfo.velSum.clone().setY(0).normalize()
                : new THREE.Vector3(1, 0, 0);
            const strikeRight = new THREE.Vector3(strikeFwd.z, 0, -strikeFwd.x);
            const side = u.slotIndex % 2 === 0 ? 1 : -1;
            const rank = Math.floor(u.slotIndex / 2);
            const weave = Math.sin(battleTime * 0.95 + u.slotIndex * 1.4) * 55;
            const escortPt = escortCentroid
              .clone()
              .addScaledVector(strikeFwd, 85 - rank * 48)
              .addScaledVector(strikeRight, side * (88 + rank * 32) + weave);
            escortPt.y = Math.max(cruiseAlt, escortCentroid.y + 72);
            const desiredVel = escortPt.sub(u.position).normalize().multiplyScalar(u.speed * 0.96);
            u.velocity.lerp(desiredVel, Math.min(1, dt * 3.0));
          } else {
            // 3d. Standard Combat Air Patrol (CAP) orbiting friendly carrier / island / fleet
            if (u.mission === 'escort' && u.strafePassesDone > 0) {
              u.state = 'rtb';
              u.stateTimer = 0;
            } else {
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
          }
        }

        // Return to carrier/airfield when fuel runs low (escorts get extra fuel endurance for deep strike runs)
        const maxFighterEndurance = u.mission === 'escort' ? 115 : 85;
        if (u.age > maxFighterEndurance) {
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
            const lo = u.assignedLoadout;
            const bombCount = !attackingShip && lo && lo.bombCount > 0 ? lo.bombCount : 1;
            const bombLabel = lo ? lo.label : '500kg穿甲航弹';
            const shellType = lo ? lo.shellType : 'AP';
            const dmg = lo ? lo.damagePerBomb : airSpec?.bombDamage ?? u.modelSpec?.bombDamage ?? 0.72;
            const pen = lo ? lo.penetrationMm : airSpec?.bombPenetrationMm ?? u.modelSpec?.bombPenetrationMm ?? 195;
            const spread = !attackingShip && lo ? Math.max(22, lo.blastRadius * 1.1) : 38;

            for (let b = 0; b < bombCount; b++) {
              const bombSpec: TurretSpec = {
                id: `bomb-${u.id}-${b}`,
                label: bombLabel,
                category: 'main',
                caliberMm: shellType === 'AP' ? 380 : 220,
                barrels: 1,
                shellType,
                position: [0, 0, 0],
                restYaw: 0,
                arcHalfWidth: Math.PI,
                minRange: 0,
                maxRange: 4000,
                reloadTime: 10,
                muzzleVelocity: 235,
                dragCoeff: 0.00014,
                damage: dmg,
                penetrationMm: pen,
                fireChance: shellType === 'HE' ? 0.36 : 0.28,
                floodChance: 0.14,
                dispersionRad: 0.042,
                traverseSpeed: 1,
                elevationSpeed: 1,
                maxElevation: 1,
                barrelLength: 1,
                turretScale: 1,
              };
              const bombTarget = tPos.clone().addScaledVector(tVel, 0.78);
              if (attackingShip) {
                const alongHull = (Math.random() - 0.5) * attackingShip.config.length * 0.80;
                bombTarget.x += Math.sin(attackingShip.heading) * alongHull;
                bombTarget.z += Math.cos(attackingShip.heading) * alongHull;
              } else if (bombCount > 1) {
                // Ripple-stick spread along flight path for multi-bomb ground loadouts
                const stick = (b - (bombCount - 1) * 0.5) * (spread * 0.55);
                const flatDir = new THREE.Vector3(u.velocity.x, 0, u.velocity.z).normalize();
                bombTarget.x += flatDir.x * stick;
                bombTarget.z += flatDir.z * stick;
              }
              bombTarget.x += (Math.random() - 0.5) * spread;
              bombTarget.z += (Math.random() - 0.5) * spread;
              const bombVel = bombTarget.sub(u.position).normalize().multiplyScalar(235);
              drops.push({ carrier: u.carrier, fleet: u.fleet, position: u.position.clone(), velocity: bombVel, spec: bombSpec });
            }
            u.state = 'rtb';
            u.stateTimer = 0;
          }
        } else {
          // Historical Anvil / Pincer Torpedo Attack:
          // Planes fan out left & right while diving from 215m -> 22m, aiming along different hull sections (bow/midship/stern rudder)!
          const torpSpeed = 64;
          const estTime = horizDist / torpSpeed;
          const hullSectionBias = ((u.slotIndex % 5) - 2) * 0.16 * attackingShip.config.length;
          const leadPt = attackingShip.position
            .clone()
            .addScaledVector(attackingShip.velocity, estTime * 0.82);
          leadPt.x += Math.sin(attackingShip.heading) * hullSectionBias;
          leadPt.z += Math.cos(attackingShip.heading) * hullSectionBias;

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

      // Engine damage reduces airspeed (twin-engine planes retain ~74% cruise thrust on one good engine!);
      // asymmetric wing or single-engine-out thrust induces realistic roll bank!
      const engineThrustMult = 0.48 + 0.52 * u.damage.engine;
      u.position.addScaledVector(u.velocity, dt * engineThrustMult);
      u.position.y = Math.max(10, u.position.y);
      u.mesh.position.copy(u.position);
      u.mesh.lookAt(u.position.clone().add(u.velocity));
      const wingImbalance = (u.damage.rightWing - u.damage.leftWing) * 0.55;
      const engineImbalance =
        u.damage.engineCount === 2 ? (u.damage.rightEngine - u.damage.leftEngine) * 0.22 : 0;
      const tailWobble = (1 - u.damage.tail) * Math.sin(battleTime * 9 + u.id) * 0.25;
      u.mesh.rotation.z += wingImbalance + engineImbalance + tailWobble;
    }
  }

  private removeUnit(index: number): void {
    const u = this.units[index];
    this.scene.remove(u.mesh);
    this.units.splice(index, 1);
  }

  public applyRTSAttackShip(
    unitIds: string[],
    targetShip: Battleship,
    allowedFleet: FleetSide | 'both'
  ): number {
    const idSet = new Set(unitIds);
    let count = 0;
    for (const u of this.units) {
      if (u.state === 'queued' || u.state === 'crashing') continue;
      if (!idSet.has(`air-${u.id}`)) continue;
      if (allowedFleet !== 'both' && u.fleet !== allowedFleet) continue;
      if (u.fleet === targetShip.config.fleet) continue;
      u.targetShip = targetShip;
      u.targetGroundPos = null;
      u.targetPlaneId = null;
      u.state = u.role === 'fighter' ? 'flak_suppress' : 'approach';
      count++;
    }
    return count;
  }

  public applyRTSAttackGroundTargets(
    unitIds: string[],
    groundTargets: THREE.Vector3[],
    allowedFleet: FleetSide | 'both'
  ): number {
    if (groundTargets.length === 0) return 0;
    const idSet = new Set(unitIds);
    const matched = this.units.filter(
      (u) =>
        u.state !== 'queued' &&
        u.state !== 'crashing' &&
        idSet.has(`air-${u.id}`) &&
        (allowedFleet === 'both' || u.fleet === allowedFleet)
    );
    matched.forEach((u, i) => {
      u.targetShip = null;
      u.targetPlaneId = null;
      u.targetGroundPos = groundTargets[Math.floor(i / 2) % groundTargets.length].clone();
      u.state = 'approach';
      u.droppedOrdnance = false;
    });
    return matched.length;
  }

  public applyRTSMoveToAircraft(
    unitIds: string[],
    targetPos: THREE.Vector3,
    allowedFleet: FleetSide | 'both'
  ): number {
    const idSet = new Set(unitIds);
    const matched = this.units.filter(
      (u) =>
        u.state !== 'queued' &&
        u.state !== 'crashing' &&
        idSet.has(`air-${u.id}`) &&
        (allowedFleet === 'both' || u.fleet === allowedFleet)
    );
    matched.forEach((u, i) => {
      const offX = ((i % 4) - 1.5) * 35;
      const offZ = Math.floor(i / 4) * 35;
      u.targetShip = null;
      u.targetPlaneId = null;
      u.targetGroundPos = new THREE.Vector3(targetPos.x + offX, Math.max(0, targetPos.y), targetPos.z + offZ);
      u.state = 'approach';
    });
    return matched.length;
  }

  public applyRTSStopToAircraft(unitIds: string[], allowedFleet: FleetSide | 'both'): number {
    const idSet = new Set(unitIds);
    let count = 0;
    for (const u of this.units) {
      if (u.state === 'queued' || u.state === 'crashing') continue;
      if (!idSet.has(`air-${u.id}`)) continue;
      if (allowedFleet !== 'both' && u.fleet !== allowedFleet) continue;
      u.targetGroundPos = null;
      u.state = u.role === 'fighter' ? 'cap' : 'rtb';
      count++;
    }
    return count;
  }

  /**
   * Launches an entire pre-planned island-assault wave from CarrierTaskAllocator,
   * preserving each sortie's assigned loadout, target, role, and staggered launchDelay (SEAD first!).
   */
  public launchPlannedIslandWave(
    carrier: Battleship,
    plan: CarrierWavePlan,
    battleTime: number,
    onLog: (entry: BattleLogEntry) => void,
    modelIdsByRole?: Partial<Record<AircraftRole, AircraftModelId[]>>
  ): number {
    const spec = carrier.config.airWing;
    if (!spec || plan.sorties.length === 0) return -1;

    const squadronId = this.nextSquadronId++;
    const fwd = new THREE.Vector3(Math.sin(carrier.heading), 0, Math.cos(carrier.heading));
    const deckY = carrier.config.freeboard + 2.6;
    const vSlots = this.buildFormationOffsets(plan.sorties.length, 'dive_bomber');
    const roleCursor: Record<AircraftRole, number> = {
      fighter: 0,
      dive_bomber: 0,
      torp_bomber: 0,
    };

    plan.sorties.forEach((sortie, i) => {
      const role: AircraftRole = sortie.airframe;
      const startPos = carrier.position.clone().addScaledVector(fwd, -60);
      startPos.y = deckY;

      const pool = modelIdsByRole?.[role];
      const drawnModelId = pool && roleCursor[role] < pool.length ? pool[roleCursor[role]++] : undefined;
      const planeModelId =
        drawnModelId ??
        (role === 'fighter'
          ? spec.fighterModelId
          : role === 'dive_bomber'
          ? spec.diveBomberModelId
          : spec.torpBomberModelId);
      const planeModel = planeModelId ? getAircraftModel(planeModelId) : undefined;
      const planeLabel =
        planeModel?.nameCn ??
        (role === 'fighter'
          ? spec.fighterName
          : role === 'dive_bomber'
          ? spec.diveBomberName
          : spec.torpBomberName);
      const effectiveSpeed = planeModel
        ? Math.round(planeModel.speed * (role === 'fighter' ? 1.15 : 1.1))
        : role === 'fighter'
        ? spec.fighterSpeed
        : spec.planeSpeed;

      const airStyle =
        planeModel?.style ??
        spec.airframeStyle ??
        (carrier.config.nation === '美国' ? 'usn_late' : carrier.config.nation === '英国' ? 'rn' : 'ijn_midway');
      const carriesLightBomb = sortie.loadout.bombCount > 0 && role === 'fighter';
      const { mesh, ordnanceMesh, partVisuals } = this.buildAircraftMesh(
        carrier.config.fleet,
        role,
        airStyle,
        carriesLightBomb,
        planeModel?.airframe
      );
      mesh.position.copy(startPos);

      const sideSign = i % 2 === 0 ? 1 : -1;
      const rank = Math.floor(i / 2);
      const attackAngleOffset = sideSign * (0.08 + Math.min(3, rank) * 0.06);
      const mission: 'strike' | 'cap' | 'escort' =
        sortie.sortieRole === 'CAP' ? 'cap' : sortie.sortieRole === 'Escort' ? 'escort' : 'strike';

      const unit: AircraftUnit = {
        id: this.nextId++,
        squadronId,
        slotIndex: i,
        carrier,
        homePos: carrier.position.clone(),
        fleet: carrier.config.fleet,
        role,
        mission,
        escortSquadronId: mission === 'escort' ? squadronId : null,
        modelName: planeLabel,
        modelSpec: planeModel,
        targetShip: null,
        targetGroundPos: sortie.targetPos ? sortie.targetPos.clone() : null,
        targetPlaneId: null,
        assignedLoadout: sortie.loadout,
        state: i === 0 && sortie.launchDelay <= 0.1 ? 'takeoff' : 'queued',
        launchDelay: sortie.launchDelay,
        position: startPos,
        velocity: fwd.clone().multiplyScalar(carrier.speed + 52),
        speed: effectiveSpeed,
        damage: createAircraftDamage(planeModel?.airframe),
        age: 0,
        stateTimer: 0,
        gunCooldown: 0,
        defensiveCooldown: 0,
        strafePassesDone: 0,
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
      if (unit.state === 'takeoff') mesh.visible = true;
    });

    onLog({
      time: battleTime,
      fleet: carrier.config.fleet,
      severity: 'info',
      text: `✈ ${carrier.config.nameCn} 整备放飞攻岛编队：${plan.summaryText}`,
    });
    return squadronId;
  }

  public clear(): void {
    for (const u of this.units) this.scene.remove(u.mesh);
    this.units.length = 0;
    for (const p of this.aaProjectiles) this.scene.remove(p.mesh);
    this.aaProjectiles.length = 0;
    this.turretAAReload.clear();
  }
}
