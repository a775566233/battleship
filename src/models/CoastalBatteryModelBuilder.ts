import * as THREE from 'three';
import { FleetSide } from '../types';
import { CoastalBatteryModelSpec } from '../config/landUnits';

export interface BuiltCoastalBatteryModel {
  group: THREE.Group;
  turretGroup: THREE.Group;
  barrelGroup: THREE.Group;
  concreteMat: THREE.MeshStandardMaterial;
  steelMat: THREE.MeshStandardMaterial;
  muzzlePoints: THREE.Object3D[];
  baseConcreteHex: number;
  baseSteelHex: number;
}

interface Palette {
  steelDark: THREE.MeshStandardMaterial;
  steelMid: THREE.MeshStandardMaterial;
  steelLight: THREE.MeshStandardMaterial;
  steelPrimary: THREE.MeshStandardMaterial;
  barrelGunmetal: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  sandbag: THREE.MeshStandardMaterial;
  volcanicRock: THREE.MeshStandardMaterial;
  earthCover: THREE.MeshStandardMaterial;
  camoNet: THREE.MeshStandardMaterial;
  woodCrate: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  darkInterior: THREE.MeshStandardMaterial;
  accent: THREE.MeshBasicMaterial;
}

function makeMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function createBarrelAssembly(
  pal: Palette,
  opts: {
    length: number;
    breechR: number;
    muzzleR: number;
    mat?: THREE.Material;
    hasRecuperator?: boolean;
    recuperatorSide?: 'top' | 'twin' | 'bottom';
    breechBox?: boolean;
  }
): { group: THREE.Group; muzzlePoint: THREE.Object3D } {
  const {
    length,
    breechR,
    muzzleR,
    mat = pal.barrelGunmetal,
    hasRecuperator = false,
    recuperatorSide = 'top',
    breechBox = true,
  } = opts;
  const group = new THREE.Group();

  const rearLen = length * 0.35;
  const frontLen = length * 0.65;

  const rearGeo = new THREE.CylinderGeometry(breechR * 0.86, breechR, rearLen, 14);
  rearGeo.rotateX(Math.PI / 2);
  group.add(makeMesh(rearGeo, mat, [0, 0, rearLen * 0.5]));

  const frontGeo = new THREE.CylinderGeometry(muzzleR, breechR * 0.84, frontLen, 14);
  frontGeo.rotateX(Math.PI / 2);
  group.add(makeMesh(frontGeo, mat, [0, 0, rearLen + frontLen * 0.5]));

  const muzzleRingGeo = new THREE.CylinderGeometry(muzzleR * 1.18, muzzleR * 1.18, muzzleR * 1.2, 14);
  muzzleRingGeo.rotateX(Math.PI / 2);
  group.add(makeMesh(muzzleRingGeo, mat, [0, 0, length - muzzleR * 0.6]));

  const boreGeo = new THREE.CylinderGeometry(muzzleR * 0.68, muzzleR * 0.68, 0.08, 10);
  boreGeo.rotateX(Math.PI / 2);
  group.add(makeMesh(boreGeo, pal.darkInterior, [0, 0, length + 0.01]));

  if (breechBox) {
    const bSize = breechR * 2.3;
    group.add(makeMesh(new THREE.BoxGeometry(bSize, bSize, bSize * 1.4), pal.steelDark, [0, 0, -bSize * 0.55]));
  }

  if (hasRecuperator) {
    const recLen = length * 0.42;
    const recR = breechR * 0.48;
    const recGeo = new THREE.CylinderGeometry(recR, recR, recLen, 10);
    recGeo.rotateX(Math.PI / 2);
    if (recuperatorSide === 'top') {
      group.add(makeMesh(recGeo, pal.steelMid, [0, breechR * 1.35, recLen * 0.4]));
    } else if (recuperatorSide === 'twin') {
      group.add(makeMesh(recGeo, pal.steelMid, [-breechR * 1.15, -breechR * 0.3, recLen * 0.35]));
      group.add(makeMesh(recGeo, pal.steelMid, [breechR * 1.15, -breechR * 0.3, recLen * 0.35]));
    } else {
      group.add(makeMesh(recGeo, pal.steelMid, [0, -breechR * 1.35, recLen * 0.45]));
    }
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, length + 0.08);
  group.add(muzzlePoint);

  return { group, muzzlePoint };
}

function createSandbagRing(
  pal: Palette,
  radius: number,
  height: number,
  segments: number,
  openAngleStart = 0,
  openAngleSpan = 0
): THREE.Group {
  const g = new THREE.Group();
  const rows = Math.max(2, Math.round(height / 0.28));
  for (let r = 0; r < rows; r++) {
    const y = 0.14 + r * 0.26;
    const offset = (r % 2) * (Math.PI / segments);
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2 + offset;
      if (openAngleSpan > 0) {
        const norm = (((ang - openAngleStart) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (norm < openAngleSpan) continue;
      }
      const bagLen = ((2 * Math.PI * radius) / segments) * 0.92;
      g.add(
        makeMesh(
          new THREE.BoxGeometry(bagLen, 0.26, 0.45),
          pal.sandbag,
          [Math.sin(ang) * radius, y, Math.cos(ang) * radius],
          [0, ang, 0]
        )
      );
    }
  }
  return g;
}

function getNationSteelHex(spec: CoastalBatteryModelSpec): number {
  if (spec.nation === '美国') return 0x4b5340;
  if (spec.nation === '德国') return 0x495057;
  if (spec.nation === '苏联') return 0x445242;
  if (spec.nation === '英国') return 0x575b4c;
  return 0x525d68; // 日本海军灰
}

/**
 * Builds one of the 12 historical WWII coastal artillery 3D models.
 * Preserves authentic silhouettes across all 4 configurations:
 * - Cat 1: Open dual-purpose high-angle guns (Type 10 120mm, M1/M2 90mm, FlaK 36 88mm)
 * - Cat 2: Shielded medium coastal guns (Type 3 140mm, B-13 130mm, M1918 155mm Panama Mount)
 * - Cat 3: Concrete casemate bunkers (Regelbau M272 150mm, US 16" Mk 2, Iwo Jima 152mm volcanic cave)
 * - Cat 4: Enclosed heavy armored turrets (Soviet MB-2-180 twin, German 40.6cm Adolf, British BL 9.2" Mk X)
 */
export function buildHistoricalCoastalBatteryModel(
  spec: CoastalBatteryModelSpec,
  fleet: FleetSide
): BuiltCoastalBatteryModel {
  const baseConcreteHex = 0x85837c;
  const baseSteelHex = getNationSteelHex(spec);

  // Per-instance primary materials for independent X-ray & destruction tinting
  const concreteMat = new THREE.MeshStandardMaterial({ color: baseConcreteHex, roughness: 0.92, metalness: 0.05 });
  const steelPrimary = new THREE.MeshStandardMaterial({ color: baseSteelHex, roughness: 0.56, metalness: 0.48 });

  const pal: Palette = {
    steelDark: new THREE.MeshStandardMaterial({ color: 0x3b444e, roughness: 0.55, metalness: 0.65 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x525d68, roughness: 0.5, metalness: 0.6 }),
    steelLight: new THREE.MeshStandardMaterial({ color: 0x6b7682, roughness: 0.45, metalness: 0.55 }),
    steelPrimary,
    barrelGunmetal: new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.38, metalness: 0.82 }),
    concrete: concreteMat,
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x5e5d58, roughness: 0.95, metalness: 0.05 }),
    sandbag: new THREE.MeshStandardMaterial({ color: 0x9b8c6e, roughness: 0.95, metalness: 0.02 }),
    volcanicRock: new THREE.MeshStandardMaterial({ color: 0x2c2a29, roughness: 0.96, metalness: 0.06 }),
    earthCover: new THREE.MeshStandardMaterial({ color: 0x4a4636, roughness: 0.95, metalness: 0.02 }),
    camoNet: new THREE.MeshStandardMaterial({ color: 0x3c4a32, roughness: 0.9, metalness: 0.05 }),
    woodCrate: new THREE.MeshStandardMaterial({ color: 0x7a5c3e, roughness: 0.85, metalness: 0.05 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb89446, roughness: 0.35, metalness: 0.85 }),
    darkInterior: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.95, metalness: 0.1 }),
    accent: new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 }),
  };

  const outerGroup = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(spec.modelScale);
  outerGroup.add(root);

  let yawNode = new THREE.Group();
  let pitchNode = new THREE.Group();
  let muzzlePoints: THREE.Object3D[] = [];
  let skirtRadius = 4.2;
  let markerPos: [number, number, number] = [0, 3.0, 0];

  switch (spec.id) {
    // -------------------------------------------------------------------------
    // 构型一 (1/3)：日本 十年式 120mm/45 高角炮
    // -------------------------------------------------------------------------
    case 'jp_type10_120': {
      skirtRadius = 3.6;
      root.add(makeMesh(new THREE.CylinderGeometry(3.4, 3.6, 0.25, 24), pal.concreteDark, [0, 0.125, 0]));
      const wallMat = pal.concrete.clone();
      wallMat.side = THREE.DoubleSide;
      root.add(
        makeMesh(
          new THREE.CylinderGeometry(3.35, 3.5, 1.05, 24, 1, true, 0.35, Math.PI * 2 - 0.7),
          wallMat,
          [0, 0.65, 0]
        )
      );
      for (let i = 0; i < 16; i++) {
        const ang = 0.4 + (i / 15) * (Math.PI * 2 - 0.8);
        root.add(
          makeMesh(
            new THREE.BoxGeometry(0.95, 1.05, 0.35),
            pal.concrete,
            [Math.sin(ang) * 3.3, 0.65, Math.cos(ang) * 3.3],
            [0, ang, 0]
          )
        );
      }
      root.add(makeMesh(new THREE.BoxGeometry(1.1, 0.55, 0.6), pal.woodCrate, [-2.1, 0.52, -1.2], [0, 0.4, 0]));
      root.add(makeMesh(new THREE.BoxGeometry(1.0, 0.5, 0.55), pal.woodCrate, [2.0, 0.5, -1.4], [0, -0.5, 0]));
      for (let i = 0; i < 4; i++) {
        root.add(makeMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), pal.brass, [-1.8 + i * 0.16, 0.62, -1.8]));
      }

      yawNode.position.set(0, 0.25, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.45, 0.85, 1.35, 14), pal.steelPrimary, [0, 0.68, 0]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(1.0, 1.05, 0.16, 14), pal.steelMid, [0, 0.08, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.18, 0.85, 0.65), pal.steelPrimary, [-0.55, 1.45, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.18, 0.85, 0.65), pal.steelPrimary, [0.55, 1.45, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), pal.steelDark, [-0.95, 0.95, -0.45]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), pal.steelDark, [0.95, 0.95, -0.45]));
      yawNode.add(makeMesh(new THREE.TorusGeometry(0.2, 0.03, 8, 14), pal.steelLight, [-0.72, 1.4, -0.15], [0, Math.PI / 2, 0]));

      pitchNode.position.set(0, 1.75, 0);
      yawNode.add(pitchNode);
      pitchNode.add(makeMesh(new THREE.BoxGeometry(0.75, 0.42, 1.5), pal.steelPrimary, [0, 0, 0.2]));
      const b = createBarrelAssembly(pal, {
        length: 5.0,
        breechR: 0.16,
        muzzleR: 0.095,
        hasRecuperator: true,
        recuperatorSide: 'twin',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 1.25, -3.1];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型一 (2/3)：美国 M1/M2 90mm 高平两用炮
    // -------------------------------------------------------------------------
    case 'us_m1_90': {
      skirtRadius = 3.5;
      root.add(createSandbagRing(pal, 3.4, 1.0, 22, Math.PI - 0.35, 0.7));
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const legGroup = new THREE.Group();
        legGroup.rotation.y = ang;
        legGroup.add(makeMesh(new THREE.BoxGeometry(0.32, 0.24, 2.7), pal.steelPrimary, [0, 0.16, 1.35]));
        legGroup.add(makeMesh(new THREE.CylinderGeometry(0.32, 0.35, 0.12, 10), pal.steelDark, [0, 0.06, 2.65]));
        legGroup.add(makeMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8), pal.steelLight, [0, 0.32, 2.65]));
        root.add(legGroup);
      }
      root.add(makeMesh(new THREE.CylinderGeometry(0.85, 0.95, 0.35, 14), pal.steelPrimary, [0, 0.22, 0]));

      yawNode.position.set(0, 0.4, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.75, 0.8, 0.25, 14), pal.steelPrimary, [0, 0.12, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.2, 1.05, 0.7), pal.steelPrimary, [-0.52, 0.72, -0.05]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.2, 1.05, 0.7), pal.steelPrimary, [0.52, 0.72, -0.05]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 8), pal.steelDark, [-0.68, 0.85, 0.25], [0.35, 0, 0]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 8), pal.steelDark, [0.68, 0.85, 0.25], [0.35, 0, 0]));
      yawNode.add(makeMesh(new THREE.TorusGeometry(0.18, 0.028, 8, 14), pal.brass, [0.72, 0.9, -0.25], [0, Math.PI / 2, 0]));

      pitchNode.position.set(0, 1.18, 0);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 4.5,
        breechR: 0.13,
        muzzleR: 0.075,
        mat: pal.steelPrimary,
        hasRecuperator: true,
        recuperatorSide: 'top',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 1.15, -3.1];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型一 (3/3)：德国 8.8cm FlaK 36 岸防炮位
    // -------------------------------------------------------------------------
    case 'de_flak36_88': {
      skirtRadius = 3.7;
      const octRadius = 3.5;
      for (let i = 0; i < 8; i++) {
        if (i === 4) continue;
        const ang = (i / 8) * Math.PI * 2;
        const sideLen = 2 * octRadius * Math.tan(Math.PI / 8);
        root.add(
          makeMesh(
            new THREE.BoxGeometry(sideLen, 0.9, 0.42),
            pal.concrete,
            [Math.sin(ang) * octRadius, 0.45, Math.cos(ang) * octRadius],
            [0, ang, 0]
          )
        );
        root.add(
          makeMesh(
            new THREE.BoxGeometry(sideLen * 0.92, 0.28, 0.35),
            pal.sandbag,
            [Math.sin(ang) * octRadius, 1.02, Math.cos(ang) * octRadius],
            [0, ang, 0]
          )
        );
      }
      root.add(makeMesh(new THREE.CylinderGeometry(3.4, 3.5, 0.16, 8), pal.concreteDark, [0, 0.08, 0]));
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const leg = new THREE.Group();
        leg.rotation.y = ang;
        leg.add(makeMesh(new THREE.BoxGeometry(0.28, 0.22, 2.5), pal.steelPrimary, [0, 0.25, 1.25]));
        leg.add(makeMesh(new THREE.CylinderGeometry(0.26, 0.28, 0.1, 10), pal.steelDark, [0, 0.18, 2.45]));
        root.add(leg);
      }

      yawNode.position.set(0, 0.36, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.5, 0.72, 0.95, 12), pal.steelPrimary, [0, 0.48, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.18, 0.8, 0.6), pal.steelPrimary, [-0.45, 1.15, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.18, 0.8, 0.6), pal.steelPrimary, [0.45, 1.15, 0]));

      const shieldGroup = new THREE.Group();
      shieldGroup.position.set(0, 1.25, 0.65);
      shieldGroup.rotation.x = -0.28;
      shieldGroup.add(makeMesh(new THREE.BoxGeometry(0.75, 1.65, 0.08), pal.steelPrimary, [-0.62, 0, 0]));
      shieldGroup.add(makeMesh(new THREE.BoxGeometry(0.75, 1.65, 0.08), pal.steelPrimary, [0.62, 0, 0]));
      shieldGroup.add(makeMesh(new THREE.BoxGeometry(0.55, 0.55, 0.08), pal.steelPrimary, [0, -0.55, 0]));
      shieldGroup.add(makeMesh(new THREE.BoxGeometry(0.08, 1.55, 0.55), pal.steelPrimary, [-1.02, -0.04, -0.24], [0, -0.25, 0]));
      shieldGroup.add(makeMesh(new THREE.BoxGeometry(0.08, 1.55, 0.55), pal.steelPrimary, [1.02, -0.04, -0.24], [0, 0.25, 0]));
      yawNode.add(shieldGroup);

      pitchNode.position.set(0, 1.45, 0);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 4.9,
        breechR: 0.135,
        muzzleR: 0.072,
        mat: pal.barrelGunmetal,
        hasRecuperator: true,
        recuperatorSide: 'top',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 1.25, -3.2];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型二 (1/3)：日本 三年式 140mm/50 舰炮
    // -------------------------------------------------------------------------
    case 'jp_type3_140': {
      skirtRadius = 4.3;
      root.add(makeMesh(new THREE.CylinderGeometry(4.0, 4.3, 0.45, 24), pal.concrete, [0, 0.225, 0]));
      root.add(makeMesh(new THREE.CylinderGeometry(3.2, 3.2, 0.5, 24), pal.concreteDark, [0, 0.26, 0]));

      yawNode.position.set(0, 0.5, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(2.3, 2.35, 0.2, 20), pal.steelDark, [0, 0.1, 0]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.65, 0.95, 1.25, 14), pal.steelPrimary, [0, 0.72, 0.1]));

      const shieldMat = pal.steelPrimary.clone();
      shieldMat.side = THREE.DoubleSide;
      const arcWall = new THREE.CylinderGeometry(2.15, 2.25, 1.9, 18, 1, true, -Math.PI * 0.62, Math.PI * 1.24);
      yawNode.add(makeMesh(arcWall, shieldMat, [0, 1.15, 0.1]));
      const roofGeo = new THREE.CylinderGeometry(2.15, 2.15, 0.12, 18, 1, false, -Math.PI * 0.6, Math.PI * 1.2);
      yawNode.add(makeMesh(roofGeo, pal.steelDark, [0, 2.12, 0.1]));
      for (let i = -2; i <= 2; i++) {
        yawNode.add(makeMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 8), pal.brass, [i * 0.22, 0.62, -1.65]));
      }

      pitchNode.position.set(0, 1.48, 0.35);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 6.6,
        breechR: 0.2,
        muzzleR: 0.115,
        hasRecuperator: true,
        recuperatorSide: 'top',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 2.75, 0.1];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型二 (2/3)：苏联 B-13 130mm/50 岸防炮
    // -------------------------------------------------------------------------
    case 'su_b13_130': {
      skirtRadius = 4.1;
      root.add(makeMesh(new THREE.CylinderGeometry(3.8, 4.1, 0.5, 24), pal.concrete, [0, 0.25, 0]));
      root.add(makeMesh(new THREE.CylinderGeometry(2.8, 2.8, 0.55, 24), pal.concreteDark, [0, 0.28, 0]));

      yawNode.position.set(0, 0.55, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(1.8, 1.9, 0.2, 18), pal.steelDark, [0, 0.1, 0]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.55, 0.85, 1.2, 14), pal.steelPrimary, [0, 0.7, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(2.3, 1.85, 0.14), pal.steelPrimary, [0, 1.25, 1.45], [-0.36, 0, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.12, 1.75, 2.2), pal.steelPrimary, [-1.28, 1.2, 0.35], [0, 0.12, 0.15]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.12, 1.75, 2.2), pal.steelPrimary, [1.28, 1.2, 0.35], [0, -0.12, -0.15]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(2.35, 0.12, 1.65), pal.steelPrimary, [0, 2.08, 0.3]));

      pitchNode.position.set(0, 1.38, 0.35);
      yawNode.add(pitchNode);
      pitchNode.add(makeMesh(new THREE.BoxGeometry(0.75, 0.65, 1.2), pal.steelDark, [0, 0, 0.9]));
      const b = createBarrelAssembly(pal, {
        length: 6.2,
        breechR: 0.19,
        muzzleR: 0.105,
        mat: pal.barrelGunmetal,
        hasRecuperator: true,
        recuperatorSide: 'bottom',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 2.75, 0.3];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型二 (3/3)：美国 M1918/M1 155mm“长脚汤姆”巴拿马炮座
    // -------------------------------------------------------------------------
    case 'us_m1918_155': {
      skirtRadius = 5.0;
      root.add(makeMesh(new THREE.CylinderGeometry(1.35, 1.5, 0.45, 20), pal.concrete, [0, 0.225, 0]));
      const ringGeo = new THREE.TorusGeometry(4.6, 0.42, 8, 32);
      ringGeo.rotateX(Math.PI / 2);
      root.add(makeMesh(ringGeo, pal.concrete, [0, 0.18, 0]));
      const railGeo = new THREE.TorusGeometry(4.6, 0.08, 8, 32);
      railGeo.rotateX(Math.PI / 2);
      root.add(makeMesh(railGeo, pal.steelLight, [0, 0.56, 0]));

      yawNode.position.set(0, 0.45, 0);
      root.add(yawNode);
      const wheelGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.32, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      yawNode.add(makeMesh(wheelGeo, pal.steelDark, [-1.15, 0.65, 0.15]));
      yawNode.add(makeMesh(wheelGeo, pal.steelDark, [1.15, 0.65, 0.15]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(2.5, 0.28, 0.35), pal.steelPrimary, [0, 0.65, 0.15]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.95, 0.55, 1.2), pal.steelPrimary, [0, 0.95, 0.1]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.28, 0.26, 4.9), pal.steelPrimary, [-0.82, 0.48, -2.2], [-0.1, -0.18, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.28, 0.26, 4.9), pal.steelPrimary, [0.82, 0.48, -2.2], [-0.1, 0.18, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.65, 0.35, 0.65), pal.steelDark, [-1.25, 0.18, -4.42]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.65, 0.35, 0.65), pal.steelDark, [1.25, 0.18, -4.42]));

      pitchNode.position.set(0, 1.32, 0.15);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 6.9,
        breechR: 0.21,
        muzzleR: 0.12,
        mat: pal.steelPrimary,
        hasRecuperator: true,
        recuperatorSide: 'bottom',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 0.72, 4.6];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型三 (1/3)：德国 大西洋壁垒 15cm SK C/28 暗堡 (Regelbau M272)
    // Pivot moved into embrasure throat + splayed 55° cheek walls + recessed roof lip -> zero barrel clipping within ±50° yaw / +36° pitch
    // -------------------------------------------------------------------------
    case 'de_m272_150': {
      skirtRadius = 5.2;
      root.add(makeMesh(new THREE.BoxGeometry(8.4, 0.7, 7.6), pal.concreteDark, [0, 0.35, -0.5]));
      // Side walls terminate behind embrasure throat (z <= +1.9)
      root.add(makeMesh(new THREE.BoxGeometry(1.8, 3.2, 5.4), pal.concrete, [-3.3, 2.3, -0.8]));
      root.add(makeMesh(new THREE.BoxGeometry(1.8, 3.2, 5.4), pal.concrete, [3.3, 2.3, -0.8]));
      root.add(makeMesh(new THREE.BoxGeometry(8.4, 3.2, 1.8), pal.concrete, [0, 2.3, -3.4]));
      root.add(makeMesh(new THREE.BoxGeometry(4.6, 2.9, 4.2), pal.darkInterior, [0, 2.15, -1.0]));
      // Wide splayed cheek walls angled at ±55° outside ±50° firing arc
      root.add(makeMesh(new THREE.BoxGeometry(1.1, 2.8, 2.2), pal.concrete, [-3.5, 2.1, 2.7], [0, -0.96, 0]));
      root.add(makeMesh(new THREE.BoxGeometry(1.1, 2.8, 2.2), pal.concrete, [3.5, 2.1, 2.7], [0, 0.96, 0]));
      // Recessed roof slab (ends at z = +2.6 so barrel elevates cleanly to +36° without clipping)
      root.add(makeMesh(new THREE.BoxGeometry(8.8, 1.15, 6.8), pal.concrete, [0, 4.35, -0.8]));
      root.add(makeMesh(new THREE.BoxGeometry(8.2, 0.55, 6.0), pal.earthCover, [0, 5.15, -1.0]));
      root.add(makeMesh(new THREE.BoxGeometry(7.6, 0.18, 5.4), pal.camoNet, [0, 5.48, -1.0]));

      yawNode.position.set(0, 0.7, 2.1);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.75, 1.0, 1.25, 14), pal.steelPrimary, [0, 0.65, 0]));

      pitchNode.position.set(0, 1.48, 0.35);
      yawNode.add(pitchNode);
      pitchNode.add(makeMesh(new THREE.BoxGeometry(1.4, 1.05, 0.25), pal.steelPrimary, [0, 0, 0.65]));
      const b = createBarrelAssembly(pal, {
        length: 7.4,
        breechR: 0.22,
        muzzleR: 0.13,
        mat: pal.barrelGunmetal,
        hasRecuperator: true,
        recuperatorSide: 'top',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 5.75, -1.0];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型三 (2/3)：美国 16英寸/50 Mk 2 超级暗堡
    // Forward pivot + ±50° flared wing walls + recessed roof lip -> zero barrel clipping within ±45° yaw / +36° pitch
    // -------------------------------------------------------------------------
    case 'us_mk2_406': {
      skirtRadius = 8.4;
      root.add(makeMesh(new THREE.BoxGeometry(14.0, 1.0, 12.0), pal.concreteDark, [0, 0.5, -1.5]));
      root.add(makeMesh(new THREE.BoxGeometry(3.4, 4.8, 8.6), pal.concrete, [-5.3, 3.4, -2.5]));
      root.add(makeMesh(new THREE.BoxGeometry(3.4, 4.8, 8.6), pal.concrete, [5.3, 3.4, -2.5]));
      root.add(makeMesh(new THREE.BoxGeometry(14.0, 4.8, 3.0), pal.concrete, [0, 3.4, -6.0]));
      root.add(makeMesh(new THREE.BoxGeometry(7.0, 4.5, 6.2), pal.darkInterior, [0, 3.2, -1.8]));
      // Flared blast wing walls angled at ±50° outside ±45° firing arc
      root.add(makeMesh(new THREE.BoxGeometry(2.0, 4.4, 4.4), pal.concrete, [-5.8, 3.2, 4.2], [0, -0.87, 0]));
      root.add(makeMesh(new THREE.BoxGeometry(2.0, 4.4, 4.4), pal.concrete, [5.8, 3.2, 4.2], [0, 0.87, 0]));
      // Heavy roof slab recessed to z = +2.8 so 406mm barrel elevates cleanly to +36°
      root.add(makeMesh(new THREE.BoxGeometry(15.2, 2.0, 10.6), pal.concrete, [0, 6.8, -2.5]));
      const moundGeo = new THREE.CylinderGeometry(6.0, 10.2, 2.5, 6);
      moundGeo.rotateY(Math.PI / 6);
      root.add(makeMesh(moundGeo, pal.earthCover, [0, 8.85, -3.0]));

      yawNode.position.set(0, 1.0, 2.2);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(1.6, 2.0, 1.8, 14), pal.steelPrimary, [0, 0.9, 0]));

      pitchNode.position.set(0, 2.35, 0.55);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 16.5,
        breechR: 0.55,
        muzzleR: 0.34,
        mat: pal.barrelGunmetal,
        hasRecuperator: false,
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 10.3, -3.0];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型三 (3/3)：日本 硫磺岛式 152mm 火山岩洞混凝土暗堡
    // Forward pivot + cleared front rock aperture + recessed roof lip -> zero clipping within ±38° yaw / +28° pitch
    // -------------------------------------------------------------------------
    case 'jp_iwo_152': {
      skirtRadius = 5.0;
      root.add(makeMesh(new THREE.BoxGeometry(6.6, 0.5, 6.2), pal.concreteDark, [0, 0.25, -0.8]));
      root.add(makeMesh(new THREE.BoxGeometry(1.5, 2.3, 4.6), pal.concreteDark, [-2.5, 1.65, -1.3]));
      root.add(makeMesh(new THREE.BoxGeometry(1.5, 2.3, 4.6), pal.concreteDark, [2.5, 1.65, -1.3]));
      root.add(makeMesh(new THREE.BoxGeometry(6.6, 2.3, 1.6), pal.concreteDark, [0, 1.65, -3.0]));
      root.add(makeMesh(new THREE.BoxGeometry(6.8, 0.95, 5.4), pal.concrete, [0, 3.25, -1.1]));
      root.add(makeMesh(new THREE.BoxGeometry(3.4, 2.1, 3.6), pal.darkInterior, [0, 1.55, -1.2]));

      const rockPositions: Array<[number, number, number, number]> = [
        [-4.5, 1.4, 0.4, 2.0],
        [4.5, 1.4, 0.4, 2.0],
        [-4.0, 1.8, -1.8, 2.7],
        [4.0, 1.8, -1.8, 2.7],
        [-2.4, 3.7, -1.2, 2.3],
        [2.4, 3.7, -1.2, 2.3],
        [0, 4.1, -1.9, 2.9],
        [0, 2.6, -3.8, 3.2],
        [-2.8, 2.2, -3.4, 2.6],
        [2.8, 2.2, -3.4, 2.6],
      ];
      rockPositions.forEach(([x, y, z, r], idx) => {
        const rock = makeMesh(new THREE.DodecahedronGeometry(r, 0), pal.volcanicRock, [x, y, z], [idx * 0.7, idx * 1.1, idx * 0.4]);
        rock.scale.set(1.15, 0.72, 1.05);
        root.add(rock);
      });

      yawNode.position.set(0, 0.5, 1.4);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.65, 0.9, 1.05, 12), pal.steelPrimary, [0, 0.52, 0]));

      pitchNode.position.set(0, 1.25, 0.3);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 6.4,
        breechR: 0.22,
        muzzleR: 0.125,
        mat: pal.barrelGunmetal,
        hasRecuperator: true,
        recuperatorSide: 'top',
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 6.2, -1.9];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型四 (1/3)：苏联 MB-2-180 双联 180mm 装甲炮塔
    // -------------------------------------------------------------------------
    case 'su_mb2_180': {
      skirtRadius = 6.2;
      root.add(makeMesh(new THREE.CylinderGeometry(5.6, 6.2, 1.35, 28), pal.concrete, [0, 0.675, 0]));
      root.add(makeMesh(new THREE.CylinderGeometry(4.4, 4.6, 0.4, 24), pal.steelDark, [0, 1.45, 0]));

      yawNode.position.set(0, 1.65, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.BoxGeometry(5.6, 2.2, 6.8), pal.steelPrimary, [0, 1.1, -0.4]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(5.55, 2.25, 0.9), pal.steelPrimary, [0, 1.08, 3.1], [-0.35, 0, 0]));
      const earGeo = new THREE.CylinderGeometry(0.32, 0.32, 7.6, 10);
      earGeo.rotateZ(Math.PI / 2);
      yawNode.add(makeMesh(earGeo, pal.steelDark, [0, 1.85, -1.8]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.65, 0.65, 0.8), pal.steelPrimary, [-3.6, 1.85, -1.8]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(0.65, 0.65, 0.8), pal.steelPrimary, [3.6, 1.85, -1.8]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.45, 0.5, 0.32, 12), pal.steelDark, [-1.5, 2.35, 1.0]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.45, 0.5, 0.32, 12), pal.steelDark, [1.5, 2.35, 1.0]));

      pitchNode.position.set(0, 1.15, 2.6);
      yawNode.add(pitchNode);
      const leftGun = createBarrelAssembly(pal, { length: 9.6, breechR: 0.28, muzzleR: 0.16, breechBox: false });
      leftGun.group.position.set(-1.15, 0, 0);
      const rightGun = createBarrelAssembly(pal, { length: 9.6, breechR: 0.28, muzzleR: 0.16, breechBox: false });
      rightGun.group.position.set(1.15, 0, 0);
      pitchNode.add(makeMesh(new THREE.BoxGeometry(0.95, 0.9, 1.1), pal.steelDark, [-1.15, 0, 0.45]));
      pitchNode.add(makeMesh(new THREE.BoxGeometry(0.95, 0.9, 1.1), pal.steelDark, [1.15, 0, 0.45]));
      pitchNode.add(leftGun.group);
      pitchNode.add(rightGun.group);
      muzzlePoints = [leftGun.muzzlePoint, rightGun.muzzlePoint];
      markerPos = [0, 4.05, -0.4];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型四 (2/3)：德国 40.6cm SK C/34“阿道夫炮”炮塔
    // -------------------------------------------------------------------------
    case 'de_adolf_406': {
      skirtRadius = 7.6;
      root.add(makeMesh(new THREE.CylinderGeometry(6.8, 7.6, 1.8, 28), pal.concrete, [0, 0.9, 0]));
      root.add(makeMesh(new THREE.CylinderGeometry(5.5, 5.8, 0.55, 24), pal.steelDark, [0, 1.95, 0]));

      yawNode.position.set(0, 2.2, 0);
      root.add(yawNode);
      yawNode.add(makeMesh(new THREE.BoxGeometry(6.4, 2.8, 8.6), pal.steelPrimary, [0, 1.4, -0.6]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(6.3, 2.9, 1.5), pal.steelPrimary, [0, 1.38, 3.8], [-0.45, 0, 0]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(1.1, 2.5, 8.4), pal.steelPrimary, [-3.4, 1.3, -0.6], [0, 0, 0.35]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(1.1, 2.5, 8.4), pal.steelPrimary, [3.4, 1.3, -0.6], [0, 0, -0.35]));
      yawNode.add(makeMesh(new THREE.BoxGeometry(5.2, 2.1, 2.4), pal.steelDark, [0, 1.25, -5.8]));
      yawNode.add(makeMesh(new THREE.CylinderGeometry(1.15, 1.3, 0.85, 14), pal.steelPrimary, [0, 3.15, -2.5]));

      pitchNode.position.set(0, 1.55, 3.2);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 17.8,
        breechR: 0.58,
        muzzleR: 0.35,
        mat: pal.barrelGunmetal,
        breechBox: false,
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 5.95, -2.5];
      break;
    }

    // -------------------------------------------------------------------------
    // 构型四 (3/3)：英国 BL 9.2英寸 Mk X 旋转炮塔
    // -------------------------------------------------------------------------
    case 'uk_bl92_mkx': {
      skirtRadius = 6.2;
      root.add(makeMesh(new THREE.CylinderGeometry(5.8, 6.2, 0.85, 28), pal.concrete, [0, 0.425, 0]));
      root.add(makeMesh(new THREE.BoxGeometry(1.1, 0.22, 1.1), pal.steelDark, [-3.8, 0.92, -2.6], [0, 0.4, 0]));
      root.add(makeMesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), pal.steelDark, [3.6, 0.92, -2.8], [0, -0.3, 0]));
      root.add(makeMesh(new THREE.CylinderGeometry(3.5, 3.7, 0.35, 24), pal.steelDark, [0, 1.0, 0]));

      yawNode.position.set(0, 1.18, 0);
      root.add(yawNode);
      const dome = makeMesh(
        new THREE.SphereGeometry(3.1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
        pal.steelPrimary,
        [0, 0.05, 0]
      );
      dome.scale.set(1.0, 0.68, 1.25);
      yawNode.add(dome);
      const skirt = makeMesh(new THREE.CylinderGeometry(3.1, 3.15, 0.65, 20), pal.steelPrimary, [0, 0.32, 0]);
      skirt.scale.set(1.0, 1.0, 1.25);
      yawNode.add(skirt);
      yawNode.add(makeMesh(new THREE.CylinderGeometry(0.55, 0.62, 0.28, 14), pal.steelDark, [0, 2.2, -0.6]));

      pitchNode.position.set(0, 1.1, 2.2);
      yawNode.add(pitchNode);
      const b = createBarrelAssembly(pal, {
        length: 9.8,
        breechR: 0.33,
        muzzleR: 0.19,
        mat: pal.barrelGunmetal,
        breechBox: false,
      });
      pitchNode.add(b.group);
      muzzlePoints = [b.muzzlePoint];
      markerPos = [0, 3.65, -0.6];
      break;
    }
  }

  // Underground concrete foundation skirt so batteries never float on steep mountain slopes
  const skirtMesh = makeMesh(
    new THREE.CylinderGeometry(skirtRadius * 0.98, skirtRadius * 1.12, 3.2, 20),
    pal.concreteDark,
    [0, -1.55, 0]
  );
  root.add(skirtMesh);

  // Subtle faction identification strip
  const iffMarker = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 1.6), pal.accent);
  iffMarker.position.set(markerPos[0], markerPos[1], markerPos[2]);
  root.add(iffMarker);

  return {
    group: outerGroup,
    turretGroup: yawNode,
    barrelGroup: pitchNode,
    concreteMat,
    steelMat: steelPrimary,
    muzzlePoints,
    baseConcreteHex,
    baseSteelHex,
  };
}
