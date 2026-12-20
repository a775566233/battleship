import * as THREE from 'three';
import { FleetSide, GroundUnitType, InfantryWeaponType } from '../types';
import { AAGunModelSpec, ArtilleryModelSpec, TankModelSpec } from '../config/landUnits';
import { AmphibiousShipSpec } from '../config/amphibiousUnits';

function addSandbagRing(
  parent: THREE.Group,
  radius: number,
  rows: number,
  countPerRow: number,
  mat: THREE.Material
): void {
  const bagGeo = new THREE.BoxGeometry(2.5, 0.92, 1.35);
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : (Math.PI / countPerRow);
    const y = 0.46 + r * 0.86;
    const rad = radius - r * 0.16;
    for (let i = 0; i < countPerRow; i++) {
      const a = (i / countPerRow) * Math.PI * 2 + offset;
      const bag = new THREE.Mesh(bagGeo, mat);
      bag.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      bag.rotation.y = -a + Math.PI / 2;
      bag.castShadow = true;
      bag.receiveShadow = true;
      parent.add(bag);
    }
  }
}

function addMuzzleBrake(barrelParent: THREE.Group, zPos: number, radius: number, mat: THREE.Material): void {
  const mb = new THREE.Mesh(new THREE.BoxGeometry(radius * 3.1, radius * 2.4, radius * 3.6), mat);
  mb.position.set(0, 0, zPos);
  barrelParent.add(mb);
}

function addWheelPair(
  parent: THREE.Group,
  xSpread: number,
  y: number,
  z: number,
  radius: number,
  width: number,
  tireMat: THREE.Material,
  hubMat: THREE.Material
): void {
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 12);
  tireGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.12, 8);
  hubGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1]) {
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.position.set(side * xSpread, y, z);
    tire.castShadow = true;
    parent.add(tire);
    const hub = new THREE.Mesh(hubGeo, hubMat);
    hub.position.set(side * xSpread, y, z);
    parent.add(hub);
  }
}

function addTaperedBarrel(
  parent: THREE.Group,
  rTip: number,
  rBase: number,
  len: number,
  mat: THREE.Material,
  muzzleBrake = false
): THREE.Group {
  const holder = new THREE.Group();
  const geo = new THREE.CylinderGeometry(rTip, rBase, len, 10);
  geo.rotateX(Math.PI / 2);
  const tube = new THREE.Mesh(geo, mat);
  tube.position.z = len * 0.5;
  tube.castShadow = true;
  holder.add(tube);
  if (muzzleBrake) {
    addMuzzleBrake(holder, len + rTip * 1.1, rTip * 1.25, mat);
  }
  parent.add(holder);
  return holder;
}

function addCruciformBase(
  parent: THREE.Group,
  armLen: number,
  armCount: 4 | 5,
  steelMat: THREE.Material,
  darkMat: THREE.Material
): void {
  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.3, 1.0, 10), steelMat);
  centerHub.position.y = 0.55;
  parent.add(centerHub);

  for (let i = 0; i < armCount; i++) {
    const a = (i / armCount) * Math.PI * 2 + (armCount === 4 ? Math.PI / 4 : 0);
    const legGroup = new THREE.Group();
    legGroup.rotation.y = a;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, armLen), steelMat);
    beam.position.set(0, 0.42, armLen * 0.5);
    legGroup.add(beam);
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 0.9, 6), darkMat);
    jack.position.set(0, 0.35, armLen - 0.5);
    legGroup.add(jack);
    parent.add(legGroup);
  }
}

export function buildTankModel(
  spec: TankModelSpec,
  fleet: FleetSide
): { group: THREE.Group; turretGroup: THREE.Group; hullMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const s = spec.scale;
  const hullMat = new THREE.MeshStandardMaterial({ color: spec.hullColor, roughness: 0.78, metalness: 0.14 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.78, metalness: 0.32 });
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.92, metalness: 0.2 });
  const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.9 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });
  const starMat = new THREE.MeshBasicMaterial({ color: spec.accentColor });

  const root = new THREE.Group();
  root.scale.setScalar(s);
  g.add(root);

  const isTiger = spec.hullStyle === 'tiger';
  const isT34 = spec.hullStyle === 't34';
  const isSherman = spec.hullStyle === 'sherman';
  const isPershing = spec.hullStyle === 'pershing';
  const isPanzer4 = spec.hullStyle === 'panzer4';
  const isChiha = spec.hullStyle === 'chiha';

  const hullW = isTiger ? 6.6 : isPershing ? 6.0 : isT34 ? 5.6 : isChiha ? 4.8 : 5.4;
  const hullH = isTiger ? 2.4 : isSherman ? 2.95 : isChiha ? 2.15 : 2.35;
  const hullL = isTiger ? 10.6 : isPershing ? 10.8 : isT34 ? 10.6 : isChiha ? 9.4 : 10.2;
  const trackW = isTiger ? 1.55 : isPershing ? 1.3 : 1.05;
  const trackOffsetX = hullW * 0.5 + trackW * 0.42;

  // Lower hull tub
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(hullW - 0.3, 1.35, hullL - 0.8), hullMat);
  lowerHull.position.y = 1.05;
  lowerHull.castShadow = true;
  root.add(lowerHull);

  // Upper hull + sloped glacis front armor plate
  const upperHull = new THREE.Mesh(new THREE.BoxGeometry(hullW, hullH * 0.58, hullL - 2.2), hullMat);
  upperHull.position.set(0, 1.65 + hullH * 0.25, -0.35);
  upperHull.castShadow = true;
  root.add(upperHull);

  const glacisLen = isT34 ? 3.2 : isTiger ? 1.6 : 2.5;
  const glacisSlope = isT34 ? 0.62 : isTiger ? 1.25 : isPershing ? 0.72 : 0.85;
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(hullW, 0.55, glacisLen), hullMat);
  glacis.position.set(0, 1.85, hullL * 0.42 - 0.2);
  glacis.rotation.x = glacisSlope;
  root.add(glacis);

  // Track fenders
  for (const side of [-1, 1]) {
    const fender = new THREE.Mesh(new THREE.BoxGeometry(trackW + 0.35, 0.22, hullL + 0.2), hullMat);
    fender.position.set(side * trackOffsetX, 2.08, 0);
    root.add(fender);

    // Track belt top & bottom
    const trackTop = new THREE.Mesh(new THREE.BoxGeometry(trackW, 0.36, hullL - 0.2), trackMat);
    trackTop.position.set(side * trackOffsetX, 1.82, 0);
    root.add(trackTop);
    const trackBot = new THREE.Mesh(new THREE.BoxGeometry(trackW, 0.34, hullL - 1.5), trackMat);
    trackBot.position.set(side * trackOffsetX, 0.22, 0);
    root.add(trackBot);

    // Front drive sprocket & rear idler wheel
    const sprocketGeo = new THREE.CylinderGeometry(0.76, 0.76, trackW + 0.14, 10);
    sprocketGeo.rotateZ(Math.PI / 2);
    const frontSp = new THREE.Mesh(sprocketGeo, darkMat);
    frontSp.position.set(side * trackOffsetX, 1.15, hullL * 0.46);
    root.add(frontSp);
    const rearId = new THREE.Mesh(sprocketGeo, darkMat);
    rearId.position.set(side * trackOffsetX, 1.15, -hullL * 0.46);
    root.add(rearId);

    // Road wheels (interleaved large wheels for Tiger, wide bogies for others)
    const wheelCount = isTiger ? 6 : isT34 ? 5 : isPanzer4 ? 6 : 5;
    const wheelR = isTiger || isT34 ? 0.78 : isChiha ? 0.56 : 0.62;
    const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, trackW * 0.9, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < wheelCount; i++) {
      const z = -hullL * 0.36 + (i / (wheelCount - 1)) * (hullL * 0.72);
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.position.set(side * (trackOffsetX + (isTiger && i % 2 === 1 ? 0.12 : 0)), wheelR + 0.12, z);
      root.add(w);
    }

    // German Schürzen side armor skirts (Panzer IV H)
    if (spec.hasSideSkirts) {
      for (let k = 0; k < 4; k++) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 2.3), hullMat);
        plate.position.set(side * (trackOffsetX + trackW * 0.56), 1.45, -3.4 + k * 2.35);
        root.add(plate);
      }
    }
  }

  // Rear engine deck louvers & twin exhaust pipes
  const engineDeck = new THREE.Mesh(new THREE.BoxGeometry(hullW * 0.68, 0.25, 2.6), darkMat);
  engineDeck.position.set(0, 1.9 + hullH * 0.54, -hullL * 0.28);
  root.add(engineDeck);

  for (const ox of [-hullW * 0.24, hullW * 0.24]) {
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.6, 7), exhaustMat);
    exh.rotation.x = Math.PI * 0.5;
    exh.position.set(ox, 1.95, -hullL * 0.49);
    root.add(exh);
  }

  // External cylindrical fuel drums on Soviet T-34/85
  if (spec.hasFuelDrums) {
    const drumGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.9, 8);
    drumGeo.rotateX(Math.PI / 2);
    for (const side of [-1, 1]) {
      const drum = new THREE.Mesh(drumGeo, hullMat);
      drum.position.set(side * (trackOffsetX + 0.1), 2.55, -hullL * 0.28);
      root.add(drum);
    }
  }

  // Rotating Turret Group
  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, 1.95 + hullH * 0.52, isT34 ? 0.9 : 0.35);

  if (isSherman || isT34 || isPershing) {
    // Cast rounded turret + rear bustle
    const tCore = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.25, 1.75, 10), hullMat);
    tCore.position.y = 0.88;
    tCore.castShadow = true;
    turretGroup.add(tCore);
    const bustle = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.45, 2.1), hullMat);
    bustle.position.set(0, 0.86, -1.65);
    turretGroup.add(bustle);
  } else if (isTiger) {
    // Iconic horseshoe-shaped heavy flat Tiger I turret
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 4.6), hullMat);
    tBox.position.set(0, 0.95, -0.2);
    tBox.castShadow = true;
    turretGroup.add(tBox);
    const bin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 1.25), hullMat);
    bin.position.set(0, 0.9, -2.9);
    turretGroup.add(bin);
  } else if (isPanzer4) {
    const tBox = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.65, 3.8), hullMat);
    tBox.position.y = 0.82;
    tBox.castShadow = true;
    turretGroup.add(tBox);
    // Turret spaced armor skirt (Schürzen)
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 1.25, 8, 1, true, Math.PI * 0.32, Math.PI * 1.36), hullMat);
    skirt.position.set(0, 0.8, -0.2);
    turretGroup.add(skirt);
  } else {
    // IJA Type 97 Chi-Ha / Type 3 Chi-Nu angled hexagonal turret
    const tHex = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.0, 1.65, 6), hullMat);
    tHex.position.y = 0.82;
    tHex.castShadow = true;
    turretGroup.add(tHex);
  }

  // Gun mantlet
  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.15), darkMat);
  mantlet.position.set(0, 0.95, 2.05);
  turretGroup.add(mantlet);

  // Commander cupola
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.62, 8), darkMat);
  cupola.position.set(-0.65, 1.9, -0.55);
  turretGroup.add(cupola);

  // Iconic IJA Type 97 Chi-Ha horseshoe radio handrail antenna!
  if (spec.hasHorseshoeAntenna) {
    const ant = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.1, 6, 16, Math.PI * 1.4), darkMat);
    ant.rotation.x = Math.PI / 2;
    ant.rotation.z = -Math.PI * 1.2;
    ant.position.set(0, 1.75, -0.15);
    turretGroup.add(ant);
  }

  // Identification insignia plate + team marker on turret roof
  const mark = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 1.65), starMat);
  mark.position.set(0.35, 1.82, -0.35);
  turretGroup.add(mark);
  const teamPip = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.75), accentMat);
  teamPip.position.set(0.35, 1.94, -0.35);
  turretGroup.add(teamPip);

  // Tapered main gun barrel (+ muzzle brake if historical)
  const bTip = spec.caliberMm >= 85 ? 0.24 : 0.19;
  const bBase = spec.caliberMm >= 85 ? 0.34 : 0.28;
  const barrelMount = addTaperedBarrel(turretGroup, bTip, bBase, spec.barrelLength, darkMat, spec.hasMuzzleBrake);
  barrelMount.position.set(0, 0.96, 2.3);

  root.add(turretGroup);
  return { group: g, turretGroup, hullMat };
}

export function buildArtilleryModel(
  spec: ArtilleryModelSpec,
  fleet: FleetSide
): { group: THREE.Group; turretGroup: THREE.Group; hullMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.scale.setScalar(spec.scale);
  g.add(root);

  const hullMat = new THREE.MeshStandardMaterial({ color: spec.paintColor, roughness: 0.8, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.65, metalness: 0.45 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.92 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x6f5a3d, roughness: 0.92 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  const turretGroup = new THREE.Group();
  root.add(turretGroup);

  if (spec.carriageStyle === 'cruciform') {
    // German 88mm Flak 18 AT position on cruciform outriggers
    addCruciformBase(turretGroup, 6.2, 4, hullMat, darkMat);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 2.4, 8), hullMat);
    pedestal.position.y = 1.8;
    turretGroup.add(pedestal);
  } else {
    // Wheeled carriage with split trails & ground spades
    const wheelR = spec.carriageStyle === 'heavy_bogie' ? 1.45 : spec.carriageStyle === 'at_low' ? 1.1 : 1.35;
    addWheelPair(turretGroup, 2.7, wheelR, 0.7, wheelR, 0.72, tireMat, hullMat);
    if (spec.carriageStyle === 'heavy_bogie') {
      addWheelPair(turretGroup, 2.7, wheelR, -1.6, wheelR, 0.72, tireMat, hullMat);
    }
    const axle = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 0.85), darkMat);
    axle.position.set(0, wheelR, 0.7);
    turretGroup.add(axle);

    // Split trails angled backward with digging spades
    const trailLen = spec.carriageStyle === 'heavy_bogie' ? 7.8 : 6.2;
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, trailLen), hullMat);
      leg.position.set(side * 2.2, 0.85, -trailLen * 0.45 + 0.5);
      leg.rotation.y = side * -0.34;
      leg.rotation.x = 0.14;
      leg.castShadow = true;
      turretGroup.add(leg);
      const spade = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.9, 0.35), darkMat);
      spade.position.set(side * 3.25, 0.35, -trailLen * 0.88 + 0.5);
      turretGroup.add(spade);
    }
  }

  // Angled multi-plate armored gun shield
  const shieldY = spec.carriageStyle === 'at_low' ? 2.0 : 2.55;
  const shieldH = spec.carriageStyle === 'at_low' ? 2.4 : 3.2;
  const shield = new THREE.Mesh(new THREE.BoxGeometry(5.0, shieldH, 0.42), hullMat);
  shield.position.set(0, shieldY, 1.55);
  shield.rotation.x = -0.26;
  shield.castShadow = true;
  turretGroup.add(shield);

  // Elevating cradle + recuperator cylinder + tapered barrel
  const elevGroup = new THREE.Group();
  elevGroup.position.set(0, shieldY + 0.25, 0.9);
  elevGroup.rotation.x = -spec.elevationRad;

  const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 4.4), hullMat);
  cradle.position.set(0, 0, 1.4);
  elevGroup.add(cradle);
  const recup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 4.0, 8), darkMat);
  recup.rotation.x = Math.PI / 2;
  recup.position.set(0, -0.52, 2.2);
  elevGroup.add(recup);

  const bTip = spec.caliberMm >= 150 ? 0.34 : 0.22;
  const bBase = spec.caliberMm >= 150 ? 0.52 : 0.36;
  addTaperedBarrel(elevGroup, bTip, bBase, spec.barrelLength, darkMat, spec.hasMuzzleBrake);
  turretGroup.add(elevGroup);

  // Stacked ammo crates beside trail
  for (let i = 0; i < 2; i++) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.2), crateMat);
    crate.position.set(3.6, 0.45 + i * 0.92, -2.1);
    crate.rotation.y = 0.22;
    root.add(crate);
  }

  // Team ID pip
  const pip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.4), accentMat);
  pip.position.set(0, shieldY + shieldH * 0.5 + 0.4, 1.1);
  turretGroup.add(pip);

  return { group: g, turretGroup, hullMat };
}

export function buildAAGunFortModel(
  spec: AAGunModelSpec,
  fleet: FleetSide
): { group: THREE.Group; turretGroup: THREE.Group; primaryMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const s = spec.scale;
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0x8b7e62, roughness: 0.95 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x676b66, roughness: 0.92 });
  const gunMat = new THREE.MeshStandardMaterial({ color: spec.paintColor, roughness: 0.72, metalness: 0.28 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.58, metalness: 0.48 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  // Poured concrete pad + stacked individual sandbag parapet wall
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.2, 0.85, 12), concreteMat);
  pad.position.y = 0.4;
  pad.receiveShadow = true;
  g.add(pad);
  addSandbagRing(g, 11.4, 3, 16, sandbagMat);

  // Separate optical rangefinder / fire-control director stand for heavy AA batteries
  if (spec.hasDirector) {
    const dirG = new THREE.Group();
    dirG.position.set(6.8, 0.8, -5.2);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 2.8, 8), darkMat);
    stand.position.y = 1.4;
    dirG.add(stand);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.75, 0.8), gunMat);
    rfBar.position.y = 3.1;
    dirG.add(rfBar);
    g.add(dirG);
  }

  // Rotating AA mount
  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, 0.85, 0);
  turretGroup.scale.setScalar(s);

  if (spec.mountStyle === 'heavy_cruciform') {
    addCruciformBase(turretGroup, 6.4, 4, gunMat, darkMat);
  } else if (spec.mountStyle === 'type88_star') {
    addCruciformBase(turretGroup, 5.8, 5, gunMat, darkMat);
  } else {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 1.6, 10), gunMat);
    ped.position.y = 0.8;
    turretGroup.add(ped);
  }

  // Trunnion frame & gunner seats
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 3.2), gunMat);
  frame.position.set(0, 2.3, 0);
  turretGroup.add(frame);

  if (spec.hasShield) {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 0.4), gunMat);
    shield.position.set(0, 2.75, 1.85);
    shield.rotation.x = -0.2;
    turretGroup.add(shield);
  }

  // Elevation assembly with authentic multi-barrel layout
  const elev = new THREE.Group();
  elev.position.set(0, 3.1, 0.2);
  elev.rotation.x = -0.62;

  if (spec.mountStyle === 'quad_20') {
    // 2x2 Flakvierling 38 barrel cluster + side drum magazines
    const offsets: Array<[number, number]> = [
      [-0.75, 0.55],
      [0.75, 0.55],
      [-0.75, -0.45],
      [0.75, -0.45],
    ];
    for (const [ox, oy] of offsets) {
      const b = addTaperedBarrel(elev, 0.11, 0.16, spec.barrelLength, darkMat, false);
      b.position.set(ox, oy, 0.2);
      const fh = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), darkMat);
      fh.rotation.x = -Math.PI / 2;
      fh.position.set(ox, oy, spec.barrelLength + 0.25);
      elev.add(fh);
    }
    for (const side of [-1.4, 1.4]) {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 1.0), darkMat);
      mag.position.set(side, 0.25, 0.4);
      elev.add(mag);
    }
  } else if (spec.mountStyle === 'triple_25') {
    // IJA Type 96 25mm triple parallel barrels with top stick magazines
    for (const ox of [-0.72, 0, 0.72]) {
      const b = addTaperedBarrel(elev, 0.12, 0.18, spec.barrelLength, darkMat, false);
      b.position.set(ox, 0, 0.2);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.65), darkMat);
      mag.position.set(ox, 0.65, 0.5);
      elev.add(mag);
    }
  } else if (spec.mountStyle === 'bofors_twin') {
    // Twin 40mm Bofors with recoil jackets & conical flash suppressors
    for (const ox of [-0.88, 0.88]) {
      const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 2.2), gunMat);
      jacket.position.set(ox, 0, 0.5);
      elev.add(jacket);
      const b = addTaperedBarrel(elev, 0.16, 0.26, spec.barrelLength, darkMat, false);
      b.position.set(ox, 0, 0.6);
      const fh = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 8), darkMat);
      fh.rotation.x = -Math.PI / 2;
      fh.position.set(ox, 0, spec.barrelLength + 0.7);
      elev.add(fh);
    }
  } else {
    // Heavy single-barrel 75mm/88mm/90mm AA gun with recoil recuperator cylinder
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 4.0), gunMat);
    cradle.position.set(0, 0, 0.8);
    elev.add(cradle);
    const recup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 3.6, 8), darkMat);
    recup.rotation.x = Math.PI / 2;
    recup.position.set(0, 0.6, 1.5);
    elev.add(recup);
    addTaperedBarrel(elev, 0.22, 0.36, spec.barrelLength, darkMat, false);
  }

  turretGroup.add(elev);

  const pip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 1.9), accentMat);
  pip.position.set(0, 3.6, -1.3);
  turretGroup.add(pip);

  g.add(turretGroup);
  return { group: g, turretGroup, primaryMat: sandbagMat };
}

export function buildCoastalBatteryModel(
  caliberMm: number,
  fleet: FleetSide
): {
  group: THREE.Group;
  turretGroup: THREE.Group;
  barrelGroup: THREE.Group;
  concreteMat: THREE.MeshStandardMaterial;
  steelMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6f7370, roughness: 0.92 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0x8b7e62, roughness: 0.95 });
  const earthMat = new THREE.MeshStandardMaterial({ color: 0x4b4338, roughness: 0.96 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x383d43, roughness: 0.52, metalness: 0.48 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.65, metalness: 0.45 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  const turretGroup = new THREE.Group();
  const barrelGroup = new THREE.Group();

  if (caliberMm < 180) {
    // ===== 150mm 海岸快炮: Open-backed pedestal rapid-fire mount in sandbagged pit (SK C/28 / 6-inch coastal gun) =====
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 11.4, 2.2, 10), concreteMat);
    pad.position.y = 1.0;
    pad.receiveShadow = true;
    g.add(pad);
    addSandbagRing(g, 10.6, 2, 14, sandbagMat);

    // Side ready-ammo lockers
    for (const side of [-1, 1]) {
      const locker = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.1, 3.6), steelMat);
      locker.position.set(side * 6.8, 2.1, -3.5);
      g.add(locker);
    }

    turretGroup.position.y = 2.2;
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.1, 3.2, 10), steelMat);
    pedestal.position.y = 1.6;
    turretGroup.add(pedestal);

    // Curved open-backed gun shield
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.7, 4.2, 8, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      steelMat
    );
    shield.position.set(0, 3.8, 1.0);
    shield.castShadow = true;
    turretGroup.add(shield);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 3.8), steelMat);
    roofCap.position.set(0, 5.9, 1.4);
    turretGroup.add(roofCap);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 2.6), accentMat);
    stripe.position.set(0, 6.25, 1.4);
    turretGroup.add(stripe);

    // Single slender high-velocity 150mm barrel + recoil sleeve
    barrelGroup.position.set(0, 4.1, 2.6);
    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 4.0, 8), darkMat);
    jacket.rotation.x = Math.PI / 2;
    jacket.position.z = 1.8;
    barrelGroup.add(jacket);
    addTaperedBarrel(barrelGroup, 0.26, 0.42, 12.8, steelMat, false);

    turretGroup.add(barrelGroup);
    g.add(turretGroup);
  } else if (caliberMm < 260) {
    // ===== 203mm 要塞重炮: Armored octagonal concrete casemate with twin 203mm turret =====
    const berm = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 20.5, 4.2, 10), earthMat);
    berm.position.y = 1.6;
    berm.receiveShadow = true;
    g.add(berm);

    const bunker = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 14.8, 6.8, 8), concreteMat);
    bunker.position.y = 3.2;
    bunker.castShadow = true;
    bunker.receiveShadow = true;
    g.add(bunker);

    const entry = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.4, 7.2), concreteMat);
    entry.position.set(0, 2.2, -13.5);
    g.add(entry);

    turretGroup.position.y = 6.6;
    const gunHouse = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.8, 12.2), steelMat);
    gunHouse.position.y = 1.9;
    gunHouse.castShadow = true;
    turretGroup.add(gunHouse);

    const slopedFace = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.6, 3.2), steelMat);
    slopedFace.position.set(0, 1.75, 5.4);
    slopedFace.rotation.x = 0.42;
    turretGroup.add(slopedFace);

    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.35, 1.6), steelMat);
    rfBar.position.set(0, 2.8, -3.4);
    turretGroup.add(rfBar);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.3, 6.8), accentMat);
    stripe.position.set(0, 3.92, -0.4);
    turretGroup.add(stripe);

    barrelGroup.position.set(0, 2.2, 5.2);
    for (const ox of [-1.6, 1.6]) {
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 4.5, 8), darkMat);
      jacket.rotation.x = Math.PI / 2;
      jacket.position.set(ox, 0, 2.1);
      barrelGroup.add(jacket);
      const b = addTaperedBarrel(barrelGroup, 0.36, 0.54, 16.5, steelMat, false);
      b.position.set(ox, 0, 0.8);
    }
    turretGroup.add(barrelGroup);
    g.add(turretGroup);
  } else {
    // ===== 305mm 巨型岸防炮: Massive stepped battleship-caliber fortress (Battery Lindemann / Fort Drum style) =====
    const glacis = new THREE.Mesh(new THREE.CylinderGeometry(23.0, 29.5, 5.5, 12), earthMat);
    glacis.position.y = 2.0;
    glacis.receiveShadow = true;
    g.add(glacis);

    const citadelBase = new THREE.Mesh(new THREE.BoxGeometry(28, 8.2, 30), concreteMat);
    citadelBase.position.set(0, 4.0, -2.5);
    citadelBase.castShadow = true;
    citadelBase.receiveShadow = true;
    g.add(citadelBase);

    const barbette = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 16.8, 4.5, 12), concreteMat);
    barbette.position.set(0, 9.2, 0);
    g.add(barbette);

    // Tall armored fire-control observation tower beside the main turret!
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 13.5, 8), concreteMat);
    tower.position.set(11.5, 11.2, -10.5);
    tower.castShadow = true;
    g.add(tower);
    const towerCap = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.6, 2.4, 8), steelMat);
    towerCap.position.set(11.5, 18.6, -10.5);
    g.add(towerCap);
    const towerRf = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.4, 1.6), darkMat);
    towerRf.position.set(11.5, 19.0, -10.5);
    g.add(towerRf);

    // Massive Triple 305mm Battleship-Grade Armored Turret
    turretGroup.position.set(0, 11.4, 0);
    const gunHouse = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.4, 18.0), steelMat);
    gunHouse.position.set(0, 2.7, -1.0);
    gunHouse.castShadow = true;
    turretGroup.add(gunHouse);

    const slopedFront = new THREE.Mesh(new THREE.BoxGeometry(14.8, 5.0, 4.6), steelMat);
    slopedFront.position.set(0, 2.3, 7.6);
    slopedFront.rotation.x = 0.52;
    turretGroup.add(slopedFront);

    // Rear counterweight armored bustle + twin rangefinder ears
    const bustle = new THREE.Mesh(new THREE.BoxGeometry(13.6, 4.2, 5.8), darkMat);
    bustle.position.set(0, 2.9, -11.4);
    turretGroup.add(bustle);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.9, 2.2), steelMat);
    rfBar.position.set(0, 4.2, -5.8);
    turretGroup.add(rfBar);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.4, 9.6), accentMat);
    stripe.position.set(0, 5.55, -1.2);
    turretGroup.add(stripe);

    // Heavy triple 305mm tapered barrels with thick blast bags & recoil jackets
    barrelGroup.position.set(0, 2.9, 7.8);
    for (const ox of [-3.4, 0, 3.4]) {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 2.6), darkMat);
      bag.position.set(ox, 0, 0.8);
      barrelGroup.add(bag);
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.24, 6.2, 10), darkMat);
      jacket.rotation.x = Math.PI / 2;
      jacket.position.set(ox, 0, 4.0);
      barrelGroup.add(jacket);
      const b = addTaperedBarrel(barrelGroup, 0.54, 0.86, 22.8, steelMat, false);
      b.position.set(ox, 0, 1.5);
    }
    turretGroup.add(barrelGroup);
    g.add(turretGroup);
  }

  return { group: g, turretGroup, barrelGroup, concreteMat, steelMat };
}

export function buildPillboxModel(fleet: FleetSide): {
  group: THREE.Group;
  primaryMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6b6f6a, roughness: 0.94 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0x8b7e62, roughness: 0.95 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x202428, roughness: 0.7, metalness: 0.4 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  addSandbagRing(g, 10.6, 1, 14, sandbagMat);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 10.0, 4.4, 8), concreteMat);
  base.position.y = 2.0;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const slit = new THREE.Mesh(new THREE.CylinderGeometry(8.45, 8.45, 0.85, 8), darkMat);
  slit.position.y = 3.1;
  g.add(slit);

  const roof = new THREE.Mesh(new THREE.CylinderGeometry(9.4, 9.8, 1.35, 8), concreteMat);
  roof.position.y = 4.65;
  roof.castShadow = true;
  g.add(roof);

  // Twin protruding MG barrels
  for (const ox of [-1.2, 1.2]) {
    const b = addTaperedBarrel(g, 0.14, 0.18, 4.0, darkMat, false);
    b.position.set(ox, 3.1, 7.2);
  }

  const mark = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 2.6), accentMat);
  mark.position.y = 5.45;
  g.add(mark);

  return { group: g, primaryMat: concreteMat };
}

export function buildATBunkerModel(fleet: FleetSide): {
  group: THREE.Group;
  turretGroup: THREE.Group;
  primaryMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6b6f6a, roughness: 0.94 });
  const earthMat = new THREE.MeshStandardMaterial({ color: 0x453d34, roughness: 0.96 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2c3137, metalness: 0.5, roughness: 0.48 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  const berm = new THREE.Mesh(new THREE.BoxGeometry(19.0, 2.4, 16.5), earthMat);
  berm.position.y = 1.0;
  g.add(berm);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(14.8, 4.6, 12.6), concreteMat);
  hull.position.y = 2.2;
  hull.castShadow = true;
  g.add(hull);

  // Stepped wing walls around firing embrasure
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.6, 4.5), concreteMat);
    wing.position.set(side * 5.2, 2.2, 6.8);
    wing.rotation.y = side * 0.25;
    g.add(wing);
  }

  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, 3.2, 1.0);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.9, 4.0), steelMat);
  turretGroup.add(shield);
  const b = addTaperedBarrel(turretGroup, 0.24, 0.36, 12.2, steelMat, true);
  b.position.set(0, 0.2, 1.6);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 2.8), accentMat);
  mark.position.set(0, 2.0, -1.0);
  turretGroup.add(mark);
  g.add(turretGroup);

  return { group: g, turretGroup, primaryMat: concreteMat };
}

export function buildTrenchModel(len: number, fleet: FleetSide): {
  group: THREE.Group;
  primaryMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0x8b7e62, roughness: 0.95 });
  const earthMat = new THREE.MeshStandardMaterial({ color: 0x3e352b, roughness: 0.97 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x624d34, roughness: 0.92 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  const segs = 3;
  const segL = len / segs;
  for (let s = 0; s < segs; s++) {
    const zOff = (s - 1) * segL * 0.9;
    const xOff = s % 2 === 0 ? -3.6 : 3.6;

    // Dug trench floor with timber duckboards
    const ditch = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.85, segL + 0.6), earthMat);
    ditch.position.set(xOff, 0.35, zOff);
    g.add(ditch);

    for (let p = -1; p <= 1; p++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, segL * 0.26), woodMat);
      board.position.set(xOff, 0.82, zOff + p * (segL * 0.3));
      g.add(board);
    }

    // Timber revetments + sandbag parapet lips
    for (const side of [-3.3, 3.3]) {
      const revet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.0, segL + 1.0), woodMat);
      revet.position.set(xOff + side * 0.86, 1.05, zOff);
      g.add(revet);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, segL + 1.2), sandbagMat);
      parapet.position.set(xOff + side, 1.15, zOff);
      parapet.castShadow = true;
      g.add(parapet);
    }
  }

  const mark = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 0.35), accentMat);
  mark.position.set(0, 3.6, 0);
  g.add(mark);

  return { group: g, primaryMat: sandbagMat };
}

export function buildLandingCraftModel(
  fleet: FleetSide,
  cargo: GroundUnitType
): { group: THREE.Group; hullMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x566057, roughness: 0.78, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.72, metalness: 0.35 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x464a47, roughness: 0.88 });
  const accentMat = new THREE.MeshBasicMaterial({ color: fleet === 'teamA' ? 0xff6b4a : 0x38bdf8 });

  // LCVP / Higgins-boat hull bottom + armored side gunwales (open well deck!)
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.1, 17.5), hullMat);
  bottom.position.y = 0.55;
  bottom.castShadow = true;
  g.add(bottom);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 13.5), deckMat);
  deck.position.set(0, 1.15, 0.8);
  g.add(deck);

  for (const side of [-2.8, 2.8]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.2, 17.2), hullMat);
    wall.position.set(side, 1.8, 0);
    wall.castShadow = true;
    g.add(wall);
  }

  // Rear coxswain armored cab & transom
  const stern = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.8, 3.2), hullMat);
  stern.position.set(0, 1.9, -7.2);
  g.add(stern);

  for (const side of [-1.8, 1.8]) {
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.1, 8), darkMat);
    tub.position.set(side, 3.2, -6.8);
    g.add(tub);
  }

  // Sloped bow landing ramp + twin hoist cables
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.6, 0.65), darkMat);
  ramp.position.set(0, 2.0, 9.1);
  ramp.rotation.x = 0.22;
  g.add(ramp);

  // Visible cargo silhouette inside well deck
  if (cargo === 'tank') {
    const cHull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.5, 6.2), new THREE.MeshStandardMaterial({ color: 0x4b5b3c, roughness: 0.85 }));
    cHull.position.set(0, 2.0, 1.5);
    g.add(cHull);
    const cTur = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 2.8), new THREE.MeshStandardMaterial({ color: 0x4b5b3c, roughness: 0.85 }));
    cTur.position.set(0, 3.1, 1.8);
    g.add(cTur);
  } else {
    for (const [ox, oz] of [[-1.1, 0], [1.1, 0], [-1.1, 2.4], [1.1, 2.4]]) {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 6), darkMat);
      head.position.set(ox, 2.35, oz);
      g.add(head);
    }
  }

  const marker = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 2.8), accentMat);
  marker.position.set(0, 3.45, -7.2);
  g.add(marker);

  return { group: g, hullMat };
}

export function buildInfantrySquadModel(
  fleet: FleetSide,
  weapon: InfantryWeaponType
): THREE.Group {
  const g = new THREE.Group();
  const isRed = fleet === 'teamA';
  const uniformMat = new THREE.MeshStandardMaterial({ color: isRed ? 0x4f6142 : 0x73694f, roughness: 0.88 });
  const gearMat = new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.85 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.65, metalness: 0.35 });
  const accentMat = new THREE.MeshBasicMaterial({ color: isRed ? 0xff6b4a : 0x38bdf8 });

  const offsets: Array<[number, number]> = [
    [-3.8, -2.0],
    [3.8, -2.0],
    [-2.0, 2.8],
    [2.5, 2.5],
  ];

  for (const [ox, oz] of offsets) {
    const soldier = new THREE.Group();
    soldier.position.set(ox, 0, oz);
    // Legs
    for (const lx of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 1.35, 6), uniformMat);
      leg.position.set(lx, 0.68, 0);
      soldier.add(leg);
    }
    // Torso & web pack
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 1.65, 6), uniformMat);
    torso.position.set(0, 2.05, 0);
    soldier.add(torso);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.45), gearMat);
    pack.position.set(0, 2.1, -0.58);
    soldier.add(pack);
    // Helmet with brim (authentic M1 / Type 90 silhouette)
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.65), metalMat);
    helmet.position.set(0, 3.2, 0);
    soldier.add(helmet);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.14, 8), metalMat);
    brim.position.set(0, 3.16, 0);
    soldier.add(brim);
    // Rifle
    const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.6), metalMat);
    rifle.position.set(0.52, 2.15, 0.95);
    soldier.add(rifle);
    g.add(soldier);
  }

  // Specialist weapon prop in squad center
  if (weapon === 'flamethrower') {
    const tankMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
    for (const ox of [-0.36, 0.36]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 6), tankMat);
      tank.position.set(ox, 2.0, 0);
      g.add(tank);
    }
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 6), metalMat);
    wand.rotation.x = Math.PI / 2;
    wand.position.set(0.6, 1.9, 1.5);
    g.add(wand);
  } else if (weapon === 'mortar') {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 1.5), metalMat);
    plate.position.set(0, 0.15, -0.5);
    g.add(plate);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.6, 8), metalMat);
    tube.rotation.x = 0.55;
    tube.position.set(0, 1.7, 0.5);
    g.add(tube);
    for (const side of [-0.7, 0.7]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.3, 5), metalMat);
      leg.position.set(side, 1.1, 1.1);
      leg.rotation.z = side * -0.3;
      g.add(leg);
    }
  } else if (weapon === 'mg') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 2.4), metalMat);
    receiver.position.set(0, 1.5, 1.1);
    g.add(receiver);
    const barrel = addTaperedBarrel(g, 0.12, 0.18, 2.4, metalMat, false);
    barrel.position.set(0, 1.55, 2.2);
  } else if (weapon === 'grenade') {
    const satchel = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.9, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.85 })
    );
    satchel.position.set(0, 2.2, 0.8);
    g.add(satchel);
  }

  // Squad identification pip
  const pip = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 0.28), accentMat);
  pip.position.set(0, 6.0, 0);
  g.add(pip);

  return g;
}

/**
 * Historical WWII Amphibious Carrier Ship 3D Silhouettes:
 * - APA (Attack Transport): tall bridge, twin cargo derricks, flank LCVP davit boats
 * - LSD (Dock Landing Ship): open flooded stern well-deck carrying LCM/LVT craft, twin stacks
 * - LST (Tank Landing Ship): flat wide hull with clamshell bow doors, open tank deck, aft bridge
 */
export function buildAmphibiousShipModel(
  spec: AmphibiousShipSpec,
  fleet: FleetSide
): { group: THREE.Group; hullMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const isRed = fleet === 'teamA';
  const hullMat = new THREE.MeshStandardMaterial({
    color: isRed ? 0x526170 : 0x595e55,
    roughness: 0.72,
    metalness: 0.26,
  });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x3a4149, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.7, metalness: 0.4 });
  const boatMat = new THREE.MeshStandardMaterial({ color: 0x6b7064, roughness: 0.85 });
  const accentMat = new THREE.MeshBasicMaterial({ color: isRed ? 0xff6b4a : 0x38bdf8 });

  const L = spec.length;
  const B = spec.beam;

  // Hull base
  const hull = new THREE.Mesh(new THREE.BoxGeometry(B, 11, L), hullMat);
  hull.position.y = 5.0;
  hull.castShadow = true;
  hull.receiveShadow = true;
  g.add(hull);

  if (spec.id === 'apa_transport') {
    // Classic Attack Transport with tall central bridge, funnel, kingposts & flank LCVP boats
    const deck = new THREE.Mesh(new THREE.BoxGeometry(B - 1, 0.8, L - 2), deckMat);
    deck.position.y = 10.6;
    g.add(deck);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(B * 0.74, 15, L * 0.26), hullMat);
    bridge.position.set(0, 17.5, -4);
    g.add(bridge);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.3, 12, 10), darkMat);
    funnel.position.set(0, 27, -10);
    g.add(funnel);
    for (const pz of [-L * 0.30, L * 0.26]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 24, 6), darkMat);
      mast.position.set(0, 21, pz);
      g.add(mast);
    }
    // Visible LCVP boats hanging on port/starboard davits
    for (const side of [-1, 1]) {
      for (const bz of [-L * 0.26, 0, L * 0.24]) {
        const boat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 12), boatMat);
        boat.position.set(side * (B * 0.5 + 1.8), 11.5, bz);
        g.add(boat);
      }
    }
  } else if (spec.id === 'lsd_dock') {
    // Wide Dock Landing Ship with forward bridge, twin side stacks & open stern flooded well deck!
    const fwdBridge = new THREE.Mesh(new THREE.BoxGeometry(B * 0.82, 14, L * 0.24), hullMat);
    fwdBridge.position.set(0, 17, L * 0.30);
    g.add(fwdBridge);
    // Open stern well-deck side wing walls
    for (const side of [-1, 1]) {
      const wingWall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.5, L * 0.66), hullMat);
      wingWall.position.set(side * (B * 0.5 - 1.8), 13.5, -L * 0.14);
      g.add(wingWall);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.2, 11, 8), darkMat);
      stack.position.set(side * (B * 0.34), 21.5, L * 0.08);
      g.add(stack);
    }
    // Well-deck water trough + parked LCM silhouette
    const trough = new THREE.Mesh(new THREE.BoxGeometry(B - 7.8, 0.6, L * 0.64), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.4 }));
    trough.position.set(0, 10.6, -L * 0.14);
    g.add(trough);
    for (const cz of [-L * 0.28, -L * 0.05]) {
      const craft = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.6, 18), boatMat);
      craft.position.set(0, 12.6, cz);
      g.add(craft);
    }
  } else {
    // LST Tank Landing Ship: clamshell bow doors, long flat tank deck, compact aft superstructure
    const deck = new THREE.Mesh(new THREE.BoxGeometry(B - 0.8, 0.8, L - 1), deckMat);
    deck.position.y = 10.6;
    g.add(deck);
    // Clamshell bow door seam
    const bowDoor = new THREE.Mesh(new THREE.BoxGeometry(B * 0.66, 10.2, 1.4), darkMat);
    bowDoor.position.set(0, 5.4, L * 0.5 + 0.3);
    g.add(bowDoor);
    // Aft bridge house
    const aftBridge = new THREE.Mesh(new THREE.BoxGeometry(B * 0.78, 12, L * 0.22), hullMat);
    aftBridge.position.set(0, 16.5, -L * 0.33);
    g.add(aftBridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 16, 6), darkMat);
    mast.position.set(0, 25, -L * 0.33);
    g.add(mast);
    // Parked tank silhouettes on upper deck
    for (const tz of [-L * 0.06, L * 0.18]) {
      const tHull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 9.6), boatMat);
      tHull.position.set(0, 12.3, tz);
      g.add(tHull);
    }
  }

  // Team identification stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(B * 0.55, 0.5, 10), accentMat);
  stripe.position.set(0, spec.id === 'apa_transport' ? 25.4 : spec.id === 'lsd_dock' ? 24.4 : 22.9, spec.id === 'lsd_dock' ? L * 0.30 : spec.id === 'lst_tank' ? -L * 0.33 : -4);
  g.add(stripe);

  return { group: g, hullMat };
}
