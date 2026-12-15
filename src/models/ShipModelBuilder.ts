import * as THREE from 'three';
import { ShipConfig, TurretRuntime, TurretSpec } from '../types';
import { getNavalTextures } from './ShipTextures';

export interface RangeRingMeta {
  line: THREE.LineLoop;
  radius: number;
  weaponLabel: string;
  detail: string;
  baseOpacity: number;
  baseColor: number;
}

export interface BuiltShipModel {
  root: THREE.Group;
  hullGroup: THREE.Group;
  turrets: TurretRuntime[];
  funnelTips: THREE.Vector3[];
  fireAnchorPositions: THREE.Vector3[];
  rangeRingsGroup: THREE.Group;
  rangeRings: RangeRingMeta[];
  exteriorMaterials: THREE.MeshStandardMaterial[];
  xrayGroup: THREE.Group;
}

/**
 * Generates a realistic UV-mapped lofted warship hull geometry (Z+ = bow, Z- = stern, Y = up, X = beam).
 * Supports both WWII flared Atlantic bows and WWI plumb/ram bows!
 */
function createLoftedHullGeometry(
  length: number,
  beam: number,
  yBottom: number,
  yTop: number,
  bowFlare: number,
  taperBottom: number,
  bowRake = 9.5
): THREE.BufferGeometry {
  const halfLen = length / 2;
  const halfBeam = beam / 2;

  const stations: Array<[number, number, number]> = [
    [-1.00, 0.03, 0.0],
    [-0.95, 0.28, 0.0],
    [-0.86, 0.58, 0.0],
    [-0.72, 0.84, 0.0],
    [-0.52, 0.97, 0.0],
    [-0.25, 1.00, 0.0],
    [0.05, 1.00, 0.0],
    [0.32, 0.97, 0.0],
    [0.54, 0.85, 0.08],
    [0.72, 0.62, 0.24],
    [0.86, 0.34, 0.48],
    [0.95, 0.14, 0.75],
    [1.00, 0.015, 1.0],
  ];

  const vSteps = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringSize = (vSteps + 1) * 2;

  for (let s = 0; s < stations.length; s++) {
    const [zNorm, widthFactor, bowSheer] = stations[s];
    const zBase = zNorm * halfLen;
    const sheerY = bowSheer * (length > 140 ? 2.5 : 1.3);
    const uCoord = (zNorm + 1) * 0.5;

    // Starboard side (bottom -> top)
    for (let v = 0; v <= vSteps; v++) {
      const vt = v / vSteps;
      const y = THREE.MathUtils.lerp(yBottom, yTop + sheerY, vt);
      const flare = 1.0 + bowSheer * bowFlare * vt;
      const bottomPinch = THREE.MathUtils.lerp(taperBottom, 1.0, Math.pow(vt, 0.65));
      const x = halfBeam * widthFactor * bottomPinch * flare;
      const z = zBase + (zNorm > 0.7 ? (zNorm - 0.7) * bowRake * vt : 0);
      positions.push(x, y, z);
      uvs.push(uCoord, 1 - vt);
    }

    // Port side (top -> bottom)
    for (let v = vSteps; v >= 0; v--) {
      const vt = v / vSteps;
      const y = THREE.MathUtils.lerp(yBottom, yTop + sheerY, vt);
      const flare = 1.0 + bowSheer * bowFlare * vt;
      const bottomPinch = THREE.MathUtils.lerp(taperBottom, 1.0, Math.pow(vt, 0.65));
      const x = -halfBeam * widthFactor * bottomPinch * flare;
      const z = zBase + (zNorm > 0.7 ? (zNorm - 0.7) * bowRake * vt : 0);
      positions.push(x, y, z);
      uvs.push(uCoord, 1 - vt);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    const rowA = s * ringSize;
    const rowB = (s + 1) * ringSize;
    for (let i = 0; i < ringSize; i++) {
      const next = (i + 1) % ringSize;
      const a = rowA + i;
      const b = rowB + i;
      const c = rowB + next;
      const d = rowA + next;
      indices.push(a, c, b);
      indices.push(a, d, c);
    }
  }

  // Cap top deck surface across stations
  for (let s = 0; s < stations.length - 1; s++) {
    const rowA = s * ringSize;
    const rowB = (s + 1) * ringSize;
    const stbdA = rowA + vSteps;
    const portA = rowA + vSteps + 1;
    const stbdB = rowB + vSteps;
    const portB = rowB + vSteps + 1;
    indices.push(stbdA, stbdB, portB);
    indices.push(stbdA, portB, portA);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createDeckPlankingMesh(
  length: number,
  beam: number,
  y: number,
  deckMat: THREE.MeshStandardMaterial
): THREE.Mesh {
  const shape = new THREE.Shape();
  const hl = length * 0.488;
  const hb = beam * 0.478;
  shape.moveTo(0, hl);
  shape.bezierCurveTo(hb * 0.48, hl * 0.72, hb, hl * 0.35, hb, 0);
  shape.bezierCurveTo(hb, -hl * 0.55, hb * 0.72, -hl * 0.88, 0, -hl);
  shape.bezierCurveTo(-hb * 0.72, -hl * 0.88, -hb, -hl * 0.55, -hb, 0);
  shape.bezierCurveTo(-hb, hl * 0.35, -hb * 0.48, hl * 0.72, 0, hl);

  const geo = new THREE.ShapeGeometry(shape, 22);
  // Normalize UVs across deck for crisp plank tiling
  const posAttr = geo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = (posAttr.getX(i) / (hb * 2)) + 0.5;
    uvArr[i * 2 + 1] = (posAttr.getY(i) / (hl * 2)) + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geo.rotateX(-Math.PI / 2);

  const mesh = new THREE.Mesh(geo, deckMat);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Adds underwater bronze propellers, propeller shafts, and twin/single rudders
 * (looks incredible when a ship capsizes keel-up!).
 */
function addPropellersAndRudders(
  hullGroup: THREE.Group,
  config: ShipConfig,
  darkMat: THREE.Material,
  bronzeMat: THREE.Material
): void {
  const sternZ = -config.length * 0.44;
  const keelY = -config.draft * 0.78;
  const scale = THREE.MathUtils.clamp(config.length / 220, 0.25, 1.15);

  // Rudder(s)
  const rudderCount = config.category === 'BB' || config.category === 'BC' ? 2 : 1;
  for (let r = 0; r < rudderCount; r++) {
    const rx = rudderCount === 2 ? (r === 0 ? -3.4 * scale : 3.4 * scale) : 0;
    const rudder = new THREE.Mesh(
      new THREE.BoxGeometry(0.65 * scale, 4.4 * scale, 5.2 * scale),
      darkMat
    );
    rudder.position.set(rx, keelY + 1.2 * scale, sternZ - 3.0 * scale);
    hullGroup.add(rudder);
  }

  // Bronze Screws (Propellers) & Shafts
  const screwOffsets =
    config.category === 'BB' || config.category === 'BC'
      ? [-7.2 * scale, -2.5 * scale, 2.5 * scale, 7.2 * scale]
      : [-3.2 * scale, 3.2 * scale];

  for (const sx of screwOffsets) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.32 * scale, 14 * scale, 6),
      darkMat
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(sx, keelY + 0.5 * scale, sternZ + 6 * scale);
    hullGroup.add(shaft);

    const propGroup = new THREE.Group();
    propGroup.position.set(sx, keelY + 0.5 * scale, sternZ - 0.5 * scale);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.75 * scale, 8, 6), bronzeMat);
    propGroup.add(hub);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.2 * scale, 2.6 * scale, 0.9 * scale),
        bronzeMat
      );
      const ang = (b / 3) * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 1.3 * scale, Math.sin(ang) * 1.3 * scale, 0);
      blade.rotation.z = ang + Math.PI / 2;
      blade.rotation.y = 0.45;
      propGroup.add(blade);
    }
    hullGroup.add(propGroup);
  }
}

/**
 * Adds bow anchor chains, capstans, and hull anchors on the forecastle!
 */
function addBowAnchorsAndChains(
  hullGroup: THREE.Group,
  config: ShipConfig,
  darkMat: THREE.Material
): void {
  if (config.length < 70) return;
  const s = THREE.MathUtils.clamp(config.length / 220, 0.4, 1.15);
  const deckY = config.freeboard + 0.7;
  const bowZ = config.length * 0.41;

  for (const side of [-1, 1]) {
    // Anchor chain running back to windlass capstans
    const chain = new THREE.Mesh(
      new THREE.BoxGeometry(0.55 * s, 0.25 * s, 16 * s),
      darkMat
    );
    chain.position.set(side * 2.2 * s, deckY + 0.35 * s, bowZ - 5 * s);
    chain.rotation.y = side * -0.11;
    hullGroup.add(chain);

    // Capstan drum
    const capstan = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1 * s, 1.3 * s, 1.4 * s, 10),
      darkMat
    );
    capstan.position.set(side * 3.1 * s, deckY + 0.7 * s, bowZ - 12.5 * s);
    hullGroup.add(capstan);

    // Stockless naval anchor recessed on bow cheek
    const anchor = new THREE.Mesh(
      new THREE.BoxGeometry(0.8 * s, 3.2 * s, 2.1 * s),
      darkMat
    );
    anchor.position.set(side * (config.beam * 0.22), config.freeboard - 2.2 * s, bowZ + 2 * s);
    anchor.rotation.y = side * 0.35;
    hullGroup.add(anchor);
  }

  // Bow Jackstaff pole
  const jackstaff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 6.5 * s, 6),
    darkMat
  );
  jackstaff.position.set(0, deckY + 3.5 * s, config.length * 0.475);
  hullGroup.add(jackstaff);
}

/**
 * Detailed elliptical warship funnel with black cowl cap, external steam pipes, and grill ring.
 */
function addDetailedFunnel(
  hullGroup: THREE.Group,
  funnelTips: THREE.Vector3[],
  x: number,
  baseY: number,
  z: number,
  radius: number,
  height: number,
  zStretch: number,
  rake: number,
  bodyMat: THREE.Material,
  darkMat: THREE.Material,
  bandMat?: THREE.Material
): void {
  const group = new THREE.Group();
  group.position.set(x, baseY, z);
  group.rotation.x = -rake;

  // Funnel casing
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius, height, 16),
    bodyMat
  );
  body.scale.set(0.82, 1, zStretch);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Optional decorative/ID band
  if (bandMat) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.91, radius * 0.93, height * 0.14, 16),
      bandMat
    );
    band.scale.set(0.83, 1, zStretch * 1.01);
    band.position.y = height * 0.72;
    group.add(band);
  }

  // Black funnel cap & recessed dark flue interior
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.90, radius * 0.88, height * 0.15, 16),
    darkMat
  );
  cap.scale.set(0.83, 1, zStretch * 1.02);
  cap.position.y = height + height * 0.06;
  group.add(cap);

  // External steam exhaust pipes running up front & aft faces
  for (const pipeZ of [radius * zStretch * 0.92, -radius * zStretch * 0.92]) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, height * 0.92, 6),
      darkMat
    );
    pipe.position.set(0, height * 0.48, pipeZ);
    group.add(pipe);
  }

  hullGroup.add(group);
  funnelTips.push(
    new THREE.Vector3(x, baseY + height * 1.15, z - Math.sin(rake) * height)
  );
}

/**
 * Classic naval tripod mast with crow's nest spotting top, searchlight platform, yardarms, and optional WWII radar!
 */
function addTripodMast(
  hullGroup: THREE.Group,
  baseY: number,
  z: number,
  height: number,
  spread: number,
  mastMat: THREE.Material,
  darkMat: THREE.Material,
  withWW2Radar: boolean
): void {
  const mainLeg = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.022, height * 0.036, height, 8),
    mastMat
  );
  mainLeg.position.set(0, baseY + height * 0.5, z);
  mainLeg.castShadow = true;
  hullGroup.add(mainLeg);

  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.015, height * 0.022, height * 0.78, 6),
      mastMat
    );
    strut.position.set(side * spread, baseY + height * 0.36, z - spread * 0.85);
    strut.rotation.z = side * 0.19;
    strut.rotation.x = 0.17;
    hullGroup.add(strut);
  }

  // Spotting Top (Crow's Nest)
  const spotTop = new THREE.Mesh(
    new THREE.CylinderGeometry(spread * 0.92, spread * 0.72, height * 0.09, 10),
    mastMat
  );
  spotTop.position.set(0, baseY + height * 0.68, z);
  hullGroup.add(spotTop);

  // Director cupola / rangefinder on spotting top
  const dirBar = new THREE.Mesh(
    new THREE.BoxGeometry(spread * 2.1, height * 0.032, height * 0.032),
    darkMat
  );
  dirBar.position.set(0, baseY + height * 0.75, z);
  hullGroup.add(dirBar);

  // Crossed signal yardarms
  const yard1 = new THREE.Mesh(new THREE.BoxGeometry(spread * 3.8, 0.34, 0.34), darkMat);
  yard1.position.set(0, baseY + height * 0.84, z);
  hullGroup.add(yard1);
  const yard2 = new THREE.Mesh(new THREE.BoxGeometry(spread * 2.3, 0.25, 0.25), darkMat);
  yard2.position.set(0, baseY + height * 0.93, z);
  hullGroup.add(yard2);

  // WWII Mattress Radar Antenna Array
  if (withWW2Radar) {
    const radarFrame = new THREE.Mesh(
      new THREE.BoxGeometry(spread * 1.45, height * 0.08, 0.45),
      darkMat
    );
    radarFrame.position.set(0, baseY + height * 0.98, z + 0.5);
    hullGroup.add(radarFrame);
  }
}

/**
 * Adds ship's lifeboats / motor launches along waist deckhouse!
 */
function addShipBoats(
  hullGroup: THREE.Group,
  zPositions: number[],
  xOffset: number,
  y: number,
  scale: number,
  boatMat: THREE.Material,
  darkMat: THREE.Material
): void {
  for (const z of zPositions) {
    for (const side of [-1, 1]) {
      const boat = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.95 * scale, 4.6 * scale, 4, 8),
        boatMat
      );
      boat.rotation.x = Math.PI / 2;
      boat.scale.set(1.0, 1.0, 0.72);
      boat.position.set(side * xOffset, y + 0.9 * scale, z);
      hullGroup.add(boat);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.2 * scale, 0.7 * scale, 2.2 * scale),
        darkMat
      );
      cabin.position.set(side * xOffset, y + 1.45 * scale, z);
      hullGroup.add(cabin);
    }
  }
}

/**
 * Adds a WWII cross-deck or stern aircraft catapult with an authentic miniature reconnaissance floatplane!
 */
function addFloatplaneCatapult(
  hullGroup: THREE.Group,
  x: number,
  y: number,
  z: number,
  yaw: number,
  darkMat: THREE.Material,
  planeMat: THREE.Material
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;

  // Catapult rail girder
  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 15.0), darkMat);
  rail.position.y = 0.45;
  g.add(rail);

  // Miniature floatplane (fuselage, wings, tail, pontoons)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 7.2, 7), planeMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, 2.1, 0);
  g.add(fuselage);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.22, 1.8), planeMat);
  wing.position.set(0, 2.25, 0.6);
  g.add(wing);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 0.9), planeMat);
  tail.position.set(0, 2.3, -3.2);
  g.add(tail);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 1.1), planeMat);
  fin.position.set(0, 2.9, -3.2);
  g.add(fin);

  for (const fx of [-1.2, 1.2]) {
    const floatPontoon = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.4, 6), darkMat);
    floatPontoon.rotation.x = Math.PI / 2;
    floatPontoon.position.set(fx, 1.25, 0.4);
    g.add(floatPontoon);
  }

  hullGroup.add(g);
}

/**
 * Adds classic WWI boiler-room cowl ventilators & hull casemate sponsons.
 */
function addWWIVentilators(
  hullGroup: THREE.Group,
  positions: Array<[number, number, number]>,
  ventMat: THREE.Material,
  darkMat: THREE.Material
): void {
  for (const [x, y, z] of positions) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 3.2, 8), ventMat);
    stem.position.set(x, y + 1.6, z);
    hullGroup.add(stem);
    const cowl = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), ventMat);
    cowl.position.set(x, y + 3.2, z + 0.3);
    hullGroup.add(cowl);
    const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 8), darkMat);
    mouth.rotation.x = Math.PI / 2;
    mouth.position.set(x, y + 3.2, z + 0.9);
    hullGroup.add(mouth);
  }
}

/**
 * Creates a realistic beveled polygonal main turret gunhouse instead of a raw cube!
 */
function createPolygonalTurretGeo(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hl = length * 0.5;
  const s = new THREE.Shape();
  // Chamfered 8-sided historical naval turret planform
  s.moveTo(-hw * 0.72, hl);
  s.lineTo(hw * 0.72, hl);
  s.lineTo(hw, hl * 0.55);
  s.lineTo(hw, -hl * 0.68);
  s.lineTo(hw * 0.72, -hl);
  s.lineTo(-hw * 0.72, -hl);
  s.lineTo(-hw, -hl * 0.68);
  s.lineTo(-hw, hl * 0.55);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: height * 0.14,
    bevelSize: width * 0.05,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function buildTurretMesh(
  spec: TurretSpec,
  classId: ShipConfig['classId'],
  turretMat: THREE.Material,
  roofMat: THREE.Material,
  barrelMat: THREE.Material,
  blastBagMat: THREE.Material
): TurretRuntime {
  const yawGroup = new THREE.Group();
  yawGroup.position.set(spec.position[0], spec.position[1], spec.position[2]);
  yawGroup.rotation.y = spec.restYaw;

  const s = spec.turretScale;

  // Armored Barbette ring underneath main/secondary turrets
  if (spec.category !== 'light' && spec.category !== 'torpedo') {
    const barbette = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5 * s, 5.9 * s, 3.2 * s, 16),
      turretMat
    );
    barbette.position.y = -1.6 * s;
    barbette.castShadow = true;
    barbette.receiveShadow = true;
    yawGroup.add(barbette);
  }

  // Turret Gunhouse
  if (spec.category === 'torpedo') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.0 * s, 3.5 * s, 1.3 * s, 10), turretMat);
    base.position.y = 0.65 * s;
    yawGroup.add(base);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(5.5 * s, 2.2 * s, 2.4 * s), turretMat);
    shield.position.set(0, 1.6 * s, -0.8 * s);
    yawGroup.add(shield);
  } else if (spec.category === 'main') {
    const isTriple = spec.barrels >= 3;
    const houseWidth = (isTriple ? 12.8 : classId === 'bismarck' ? 10.8 : 10.0) * s;
    const houseHeight = 4.0 * s;
    const houseLen = (classId === 'bismarck' || classId === 'yamato' ? 13.0 : 12.0) * s;

    const houseGeo = createPolygonalTurretGeo(houseWidth, houseHeight, houseLen);
    const house = new THREE.Mesh(houseGeo, turretMat);
    house.position.set(0, 0.2 * s, -0.7 * s);
    house.castShadow = true;
    house.receiveShadow = true;
    yawGroup.add(house);

    // Turret Roof ID Plate + Sighting Hoods
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(houseWidth * 0.78, 0.38 * s, houseLen * 0.78),
      roofMat
    );
    roof.position.set(0, houseHeight + 0.55 * s, -0.7 * s);
    yawGroup.add(roof);

    // Sighting hoods on turret roof
    for (const hx of [-houseWidth * 0.26, houseWidth * 0.26]) {
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, 0.85 * s, 1.5 * s), turretMat);
      hood.position.set(hx, houseHeight + 0.7 * s, houseLen * 0.15);
      yawGroup.add(hood);
    }

    // Armored optical rangefinder ears protruding from turret sides
    if (spec.caliberMm >= 280) {
      const ear = new THREE.Mesh(
        new THREE.BoxGeometry(houseWidth + 2.8 * s, 1.0 * s, 1.2 * s),
        turretMat
      );
      ear.position.set(0, houseHeight * 0.72, -3.4 * s);
      yawGroup.add(ear);
    }
  } else if (spec.category === 'secondary') {
    const houseGeo = createPolygonalTurretGeo(6.8 * s, 3.4 * s, 7.8 * s);
    const house = new THREE.Mesh(houseGeo, turretMat);
    house.position.set(0, 0.1 * s, -0.4 * s);
    house.castShadow = true;
    yawGroup.add(house);
  } else {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.6 * s, 4.1 * s, 2.4 * s, 10), turretMat);
    base.position.y = 1.2 * s;
    base.castShadow = true;
    yawGroup.add(base);
  }

  // Pitch group & Stepped Tapered Barrels + Blast Bags
  const pitchGroup = new THREE.Group();
  const pivotY = spec.category === 'main' ? 2.4 * s : spec.category === 'torpedo' ? 1.5 * s : 2.0 * s;
  const pivotZ = spec.category === 'main' ? 4.4 * s : spec.category === 'torpedo' ? 0 : 2.2 * s;
  pitchGroup.position.set(0, pivotY, pivotZ);
  yawGroup.add(pitchGroup);

  const barrelMeshes: THREE.Object3D[] = [];
  const barrelTips: THREE.Object3D[] = [];

  const barrelRadius =
    spec.category === 'torpedo'
      ? 0.34
      : spec.category === 'main'
      ? Math.max(0.18, 0.52 * s)
      : spec.category === 'secondary'
      ? 0.24
      : 0.13;
  const spacing =
    spec.category === 'torpedo'
      ? 0.92
      : spec.category === 'main'
      ? 2.75 * s
      : spec.category === 'secondary'
      ? 1.3
      : 0.48;

  for (let b = 0; b < spec.barrels; b++) {
    const offset = (b - (spec.barrels - 1) / 2) * spacing;
    const barrelHolder = new THREE.Group();
    barrelHolder.position.set(offset, 0, 0);

    if (spec.category === 'torpedo') {
      const tubeGeo = new THREE.CylinderGeometry(barrelRadius, barrelRadius, spec.barrelLength, 8);
      tubeGeo.rotateX(Math.PI / 2);
      const tube = new THREE.Mesh(tubeGeo, barrelMat);
      tube.position.z = spec.barrelLength * 0.4;
      barrelHolder.add(tube);
    } else {
      // Canvas Blast Bag (炮衣) at turret face
      if (spec.category === 'main' || spec.category === 'secondary') {
        const bag = new THREE.Mesh(
          new THREE.SphereGeometry(barrelRadius * 2.0, 8, 6),
          blastBagMat
        );
        bag.scale.set(1.0, 1.0, 1.55);
        bag.position.z = 0.5 * s;
        barrelHolder.add(bag);
      }

      // 2-Stage Stepped Naval Gun Barrel (thick breech jacket + tapered chase + muzzle ring)
      const jacketLen = spec.barrelLength * 0.42;
      const chaseLen = spec.barrelLength * 0.58;

      const jacketGeo = new THREE.CylinderGeometry(barrelRadius * 1.05, barrelRadius * 1.32, jacketLen, 10);
      jacketGeo.rotateX(Math.PI / 2);
      const jacket = new THREE.Mesh(jacketGeo, barrelMat);
      jacket.position.z = jacketLen * 0.5;
      jacket.castShadow = true;
      barrelHolder.add(jacket);

      const chaseGeo = new THREE.CylinderGeometry(barrelRadius * 0.70, barrelRadius * 0.98, chaseLen, 10);
      chaseGeo.rotateX(Math.PI / 2);
      const chase = new THREE.Mesh(chaseGeo, barrelMat);
      chase.position.z = jacketLen + chaseLen * 0.5;
      chase.castShadow = true;
      barrelHolder.add(chase);

      // Muzzle collar swell
      const muzzleRingGeo = new THREE.CylinderGeometry(barrelRadius * 0.85, barrelRadius * 0.85, barrelRadius * 1.4, 8);
      muzzleRingGeo.rotateX(Math.PI / 2);
      const muzzleRing = new THREE.Mesh(muzzleRingGeo, barrelMat);
      muzzleRing.position.z = spec.barrelLength - barrelRadius * 0.7;
      barrelHolder.add(muzzleRing);
    }

    const tip = new THREE.Object3D();
    tip.position.set(0, 0, spec.barrelLength + 0.4);
    barrelHolder.add(tip);

    pitchGroup.add(barrelHolder);
    barrelMeshes.push(barrelHolder);
    barrelTips.push(tip);
  }

  return {
    spec,
    yawGroup,
    pitchGroup,
    barrelMeshes,
    barrelTips,
    currentYaw: spec.restYaw,
    currentPitch: 0.06,
    reloadTimer: Math.random() * 2.0,
    recoilOffset: 0,
    integrity: 1.0,
    jammedTimer: 0,
    destroyed: false,
    ammoLost: false,
    inRange: false,
    inArc: false,
    aimed: false,
  };
}

function createRangeRing(radius: number, color: number, opacity: number): THREE.LineLoop {
  const segments = 96;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 1.5, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  return new THREE.LineLoop(geo, mat);
}

export function buildHistoricalShipModel(config: ShipConfig): BuiltShipModel {
  const root = new THREE.Group();
  const hullGroup = new THREE.Group();
  root.add(hullGroup);

  const tex = getNavalTextures();
  const cid = config.classId;
  const isTeamA = config.fleet === 'teamA';
  const isWWI = config.era === 'WWI';

  // Era- and Nation-authentic naval paint schemes!
  const hullTint =
    cid === 'emden'
      ? 0xd6d1c2 // Iconic WWI East Asia Squadron tropical white/buff!
      : cid === 'dreadnought' || cid === 'warspite' || cid === 'hood' || cid === 'kgv' || cid === 'illustrious'
      ? 0x546270 // Royal Navy Admiralty Grey
      : cid === 'derfflinger' || cid === 'v25'
      ? 0x7b858e // Imperial German High Seas Fleet Pale Grey
      : cid === 'yamato' || cid === 'kaga' || cid === 'hiryu' || cid === 'soryu' || cid === 'shokaku' || cid === 'tone' || cid === 'mogami' || cid === 'yukikaze'
      ? 0x5c6670 // IJN Kure Naval Grey
      : cid === 'iowa' || cid === 'yorktown' || cid === 'hornet' || cid === 'essex' || cid === 'atlanta' || cid === 'enterprise'
      ? 0x516880 // USN Measure 21/22 Navy Blue-Grey
      : cid === 's100'
      ? 0x9aa4ac
      : 0x68737e; // Kriegsmarine Grey

  const superTint =
    cid === 'emden'
      ? 0xe8d7a8 // Warm ochre-buff upperworks & funnels!
      : isWWI
      ? 0x869099
      : cid === 'yamato'
      ? 0x6f7b86
      : cid === 'iowa'
      ? 0x6f859c
      : 0x828e99;

  const hullMat = new THREE.MeshStandardMaterial({
    color: hullTint,
    map: tex.hullSteel,
    roughness: 0.72,
    metalness: 0.28,
  });
  const superMat = new THREE.MeshStandardMaterial({
    color: superTint,
    map: tex.superStructure,
    roughness: 0.74,
    metalness: 0.22,
  });
  const turretMat = new THREE.MeshStandardMaterial({
    color: superTint,
    map: tex.turretArmor,
    roughness: 0.65,
    metalness: 0.34,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x262c33, roughness: 0.62, metalness: 0.48 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x722320, roughness: 0.80, metalness: 0.16 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xc89643, roughness: 0.35, metalness: 0.82 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: isTeamA ? 0x943c2c : 0x2b6294,
    roughness: 0.68,
    metalness: 0.24,
  });
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x2e353d, roughness: 0.42, metalness: 0.72 });
  const blastBagMat = new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.92, metalness: 0.02 });
  const boatMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.78, metalness: 0.08 });
  const planeMat = new THREE.MeshStandardMaterial({ color: 0x9fb2c2, roughness: 0.55, metalness: 0.35 });

  const useWoodDeck = config.category !== 'DD' && config.category !== 'TB';
  const deckMat = new THREE.MeshStandardMaterial({
    color: useWoodDeck ? 0xd2be9e : 0x68737e,
    map: useWoodDeck ? tex.woodDeck : tex.steelDeck,
    roughness: useWoodDeck ? 0.86 : 0.72,
    metalness: useWoodDeck ? 0.06 : 0.25,
  });

  // 1. Upper Armored Hull (WWI plumb/ram bow vs WWII flared clipper bow)
  const bowFlare = isWWI ? 0.06 : cid === 'bismarck' || cid === 'scharnhorst' ? 0.18 : 0.24;
  const bowRake = isWWI ? (cid === 'emden' ? -4.0 : 2.5) : 10.5;
  const upperHullGeo = createLoftedHullGeometry(
    config.length,
    config.beam,
    -0.8,
    config.freeboard,
    bowFlare,
    0.92,
    bowRake
  );
  const upperHull = new THREE.Mesh(upperHullGeo, hullMat);
  upperHull.castShadow = true;
  upperHull.receiveShadow = true;
  hullGroup.add(upperHull);

  // 2. Lower Red Antifouling Hull (below waterline)
  const lowerHullGeo = createLoftedHullGeometry(
    config.length * 0.97,
    config.beam * 0.95,
    -config.draft,
    -0.5,
    0.04,
    0.58,
    bowRake * 0.3
  );
  const lowerHull = new THREE.Mesh(lowerHullGeo, redMat);
  hullGroup.add(lowerHull);

  // 3. Boot-topping dark waterline armor belt strake
  const stripeGeo = createLoftedHullGeometry(
    config.length * 0.99,
    config.beam * 0.992,
    -1.0,
    1.25,
    0.06,
    0.96,
    bowRake * 0.45
  );
  const stripe = new THREE.Mesh(stripeGeo, darkMat);
  hullGroup.add(stripe);

  // 4. Main Planked / Steel Deck
  const mainDeck = createDeckPlankingMesh(config.length, config.beam, config.freeboard + 0.16, deckMat);
  hullGroup.add(mainDeck);

  // 5. Underwater Bronze Propellers & Rudders + Bow Anchors & Chains!
  addPropellersAndRudders(hullGroup, config, darkMat, bronzeMat);
  addBowAnchorsAndChains(hullGroup, config, darkMat);

  const exteriorMaterials: THREE.MeshStandardMaterial[] = [
    hullMat,
    superMat,
    turretMat,
    darkMat,
    redMat,
    roofMat,
    deckMat,
    boatMat,
    planeMat,
  ];

  const funnelTips: THREE.Vector3[] = [];
  const fb = config.freeboard;

  // =========================================================================
  // BESPOKE SUPERSTRUCTURE ARCHITECTURE FOR ALL 13 HISTORICAL SHIPS
  // =========================================================================

  if (cid === 'dreadnought') {
    // ===== HMS DREADNOUGHT (1906): Fore-funnel in FRONT of the Tripod Mast! =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(11.2, 3.6, 54), superMat);
    deckhouse.position.set(0, fb + 1.8, 0);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    // Armored Conning Tower & Forward Compass Bridge
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.6, 8.2, 11), superMat);
    bridge.position.set(0, fb + 6.4, 29);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(16.0, 1.6, 4.2), superMat);
    bridgeWings.position.set(0, fb + 9.4, 30);
    hullGroup.add(bridgeWings);

    // Famous historical Dreadnought layout: Fore Funnel BEFORE the Tripod Foremast!
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.4, 19, 3.1, 15.5, 1.35, 0.04, superMat, darkMat);
    addTripodMast(hullGroup, fb + 3.6, 11, 29, 3.3, superMat, darkMat, false);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.4, -4, 3.1, 15.2, 1.35, 0.04, superMat, darkMat);

    // Aft pole mainmast & spotting top
    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.62, 23, 8), darkMat);
    aftMast.position.set(0, fb + 15, -15);
    hullGroup.add(aftMast);

    addWWIVentilators(hullGroup, [[-5.2, fb + 3.5, 14], [5.2, fb + 3.5, 14], [-5.2, fb + 3.5, -10], [5.2, fb + 3.5, -10]], superMat, darkMat);
    addShipBoats(hullGroup, [4, -14], 7.4, fb + 3.5, 0.9, boatMat, darkMat);
  } else if (cid === 'derfflinger') {
    // ===== SMS DERFFLINGER (1914): WWI Jutland "Iron Dog" Battlecruiser =====
    // Hull casemate citadel deckhouse
    const casemateBlock = new THREE.Mesh(new THREE.BoxGeometry(24.5, 4.2, 70), hullMat);
    casemateBlock.position.set(0, fb + 1.2, -2);
    casemateBlock.castShadow = true;
    hullGroup.add(casemateBlock);

    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(14.5, 4.0, 62), superMat);
    upperDeck.position.set(0, fb + 5.0, -2);
    hullGroup.add(upperDeck);

    // Forward Armored Conning Tower & Bridge
    const conning = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 8.8, 12), superMat);
    conning.position.set(0, fb + 10.2, 21);
    conning.castShadow = true;
    hullGroup.add(conning);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(18.5, 1.8, 5.4), superMat);
    wings.position.set(0, fb + 12.2, 23);
    hullGroup.add(wings);

    // Tall WWI Imperial German Tripod Foremast (1916 refit)
    addTripodMast(hullGroup, fb + 6.5, 14, 32, 3.6, superMat, darkMat, false);

    // Two wide WWI German funnels
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 6.5, 2, 3.9, 15.8, 1.4, 0.05, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 6.5, -19, 3.9, 15.2, 1.4, 0.05, superMat, darkMat);

    const aftTower = new THREE.Mesh(new THREE.BoxGeometry(9.5, 6.2, 11), superMat);
    aftTower.position.set(0, fb + 9.2, -26);
    hullGroup.add(aftTower);
    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 26, 8), darkMat);
    aftMast.position.set(0, fb + 21, -28);
    hullGroup.add(aftMast);

    addWWIVentilators(hullGroup, [[-6.5, fb + 6.5, -8], [6.5, fb + 6.5, -8]], superMat, darkMat);
    addShipBoats(hullGroup, [-7, -14], 9.2, fb + 6.5, 1.0, boatMat, darkMat);
  } else if (cid === 'warspite') {
    // ===== HMS WARSPITE (1915): Queen Elizabeth Super-Dreadnought =====
    const casemateHull = new THREE.Mesh(new THREE.BoxGeometry(23.6, 4.2, 64), hullMat);
    casemateHull.position.set(0, fb + 1.2, 0);
    hullGroup.add(casemateHull);

    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.2, 56), superMat);
    deckhouse.position.set(0, fb + 5.2, -2);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    // Heavy Armored Bridge & Compass Platform
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(12.2, 9.8, 15), superMat);
    bridge.position.set(0, fb + 10.6, 18);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(19.0, 1.9, 5.2), superMat);
    bridgeWings.position.set(0, fb + 13.6, 20);
    hullGroup.add(bridgeWings);

    // Iconic Royal Navy Tripod Foremast + Spotting Top
    addTripodMast(hullGroup, fb + 7.0, 12, 33, 3.8, superMat, darkMat, false);

    // Two paired WWI Queen Elizabeth funnels
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 6.8, -1, 3.7, 15.8, 1.35, 0.05, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 6.8, -17, 3.6, 15.2, 1.35, 0.05, superMat, darkMat);

    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.65, 25, 8), darkMat);
    aftMast.position.set(0, fb + 19, -27);
    hullGroup.add(aftMast);

    addWWIVentilators(hullGroup, [[-6.0, fb + 6.8, -9], [6.0, fb + 6.8, -9]], superMat, darkMat);
    addShipBoats(hullGroup, [3, -10], 8.6, fb + 6.8, 1.0, boatMat, darkMat);
  } else if (cid === 'emden') {
    // ===== SMS EMDEN (1909): Iconic THREE Tall Thin Funnels + Tropical Paint! =====
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 10), superMat);
    bridge.position.set(0, fb + 2.6, 24);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.2, 3.2), superMat);
    bridgeWings.position.set(0, fb + 4.8, 25);
    hullGroup.add(bridgeWings);

    // Fore & Aft slim WWI pole masts with crow's nests
    for (const mz of [29, -29]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 24, 6), superMat);
      m.position.set(0, fb + 12, mz);
      hullGroup.add(m);
      const nest = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.85, 1.2, 8), superMat);
      nest.position.set(0, fb + 16, mz);
      hullGroup.add(nest);
      const yd = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.22, 0.22), darkMat);
      yd.position.set(0, fb + 18.5, mz);
      hullGroup.add(yd);
    }

    // THREE iconic Emden funnels!
    for (const fz of [11, -2, -15]) {
      addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.2, fz, 1.9, 13.5, 1.15, 0.04, superMat, darkMat);
    }
    addWWIVentilators(hullGroup, [[-3.4, fb + 1.2, 4], [3.4, fb + 1.2, 4], [-3.4, fb + 1.2, -9], [3.4, fb + 1.2, -9]], superMat, darkMat);
    addShipBoats(hullGroup, [4, -10], 4.8, fb + 1.4, 0.65, boatMat, darkMat);
  } else if (cid === 'v25') {
    // ===== SMS V-25 (1914): WWI Imperial German Torpedo-Boat Destroyer =====
    // Stepped forecastle bow
    const forecastle = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.4, 24), hullMat);
    forecastle.position.set(0, fb + 0.6, 26);
    hullGroup.add(forecastle);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.8, 7.5), superMat);
    bridge.position.set(0, fb + 2.8, 15);
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.30, 13, 6), darkMat);
    mast.position.set(0, fb + 9.5, 13);
    hullGroup.add(mast);

    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, 2, 1.35, 7.8, 1.15, 0.06, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, -10, 1.35, 7.5, 1.15, 0.06, superMat, darkMat);
  } else if (cid === 'bismarck') {
    // ===== KMS BISMARCK (1940): Baltic Camo + Armored Command Tower + Ar-196 Floatplane =====
    const camoMat = new THREE.MeshStandardMaterial({ color: 0x333a42, roughness: 0.78, metalness: 0.22 });
    exteriorMaterials.push(camoMat);
    for (const zOff of [-38, 12, 54]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(config.beam * 0.945, 6.4, 13), camoMat);
      band.position.set(0, 5.0, zOff);
      hullGroup.add(band);
    }

    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(20.5, 5.2, 74), superMat);
    deckhouse.position.set(0, fb + 2.6, -2);
    deckhouse.castShadow = true;
    deckhouse.receiveShadow = true;
    hullGroup.add(deckhouse);

    // Multi-tier German Armored Bridge & Command Tower
    const bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(15.5, 8.8, 24), superMat);
    bridgeBase.position.set(0, fb + 9.2, 22);
    bridgeBase.castShadow = true;
    hullGroup.add(bridgeBase);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(22.6, 2.2, 7.5), superMat);
    bridgeWings.position.set(0, fb + 11.8, 25);
    hullGroup.add(bridgeWings);
    const commandTower = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.2, 13.5, 10), superMat);
    commandTower.position.set(0, fb + 19.5, 21);
    commandTower.castShadow = true;
    hullGroup.add(commandTower);

    // Rotating Rangefinder Cupola + FuMO-23 Radar Mattress
    const rfCupola = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 3.0, 12), darkMat);
    rfCupola.position.set(0, fb + 27.2, 21);
    hullGroup.add(rfCupola);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.1, 1.1), darkMat);
    rfBar.position.set(0, fb + 27.6, 21);
    hullGroup.add(rfBar);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.45), darkMat);
    radar.position.set(0, fb + 29.5, 22.4);
    hullGroup.add(radar);

    const foremast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 17, 8), darkMat);
    foremast.position.set(0, fb + 34.5, 19);
    hullGroup.add(foremast);
    const yardarm = new THREE.Mesh(new THREE.BoxGeometry(15, 0.35, 0.35), darkMat);
    yardarm.position.set(0, fb + 37, 19);
    hullGroup.add(yardarm);

    // Single Massive Raked Bismarck Funnel
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.0, -3, 5.2, 16.5, 1.45, 0.09, superMat, darkMat);

    // Aft Aircraft Hangar & Director Tower
    const aftTower = new THREE.Mesh(new THREE.BoxGeometry(12.5, 9.0, 18), superMat);
    aftTower.position.set(0, fb + 9.2, -26);
    aftTower.castShadow = true;
    hullGroup.add(aftTower);
    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 22, 8), darkMat);
    aftMast.position.set(0, fb + 23.0, -28);
    aftMast.rotation.x = -0.08;
    hullGroup.add(aftMast);

    // Cross-deck Ar-196 Floatplane Catapult + Cranes + Lifeboats
    addFloatplaneCatapult(hullGroup, 0, fb + 5.2, -14, Math.PI / 2, darkMat, planeMat);
    for (const side of [-1, 1]) {
      const crane = new THREE.Mesh(new THREE.BoxGeometry(0.95, 12.2, 0.95), darkMat);
      crane.position.set(side * 12.2, fb + 9.8, -14);
      crane.rotation.z = side * -0.25;
      hullGroup.add(crane);
    }
    addShipBoats(hullGroup, [7, -4], 11.4, fb + 5.2, 1.15, boatMat, darkMat);
  } else if (cid === 'hood') {
    // ===== HMS HOOD (1920/1941): Long Sleek Battlecruiser + Twin Funnels + Tripod Foremast =====
    const shelterDeck = new THREE.Mesh(new THREE.BoxGeometry(18.0, 4.4, 82), superMat);
    shelterDeck.position.set(0, fb + 2.2, -3);
    shelterDeck.castShadow = true;
    hullGroup.add(shelterDeck);

    const bridgeTower = new THREE.Mesh(new THREE.BoxGeometry(13.8, 10.5, 20), superMat);
    bridgeTower.position.set(0, fb + 9.4, 28);
    bridgeTower.castShadow = true;
    hullGroup.add(bridgeTower);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(21.0, 2.0, 6.2), superMat);
    bridgeWings.position.set(0, fb + 13.0, 31);
    hullGroup.add(bridgeWings);

    // Classic Royal Navy Tripod Foremast with 1941 Type 284 Radar Director
    addTripodMast(hullGroup, fb + 11.0, 25, 34, 4.2, superMat, darkMat, true);

    // Two Iconic HMS Hood Funnels
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.4, 7, 4.3, 15.8, 1.28, 0.05, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.4, -14, 4.3, 15.8, 1.28, 0.05, superMat, darkMat);

    const aftControl = new THREE.Mesh(new THREE.BoxGeometry(11.0, 7.2, 14), superMat);
    aftControl.position.set(0, fb + 7.8, -32);
    aftControl.castShadow = true;
    hullGroup.add(aftControl);
    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 25, 8), darkMat);
    aftMast.position.set(0, fb + 23.0, -35);
    aftMast.rotation.x = -0.06;
    hullGroup.add(aftMast);

    addShipBoats(hullGroup, [15, -3, -24], 10.4, fb + 4.5, 1.1, boatMat, darkMat);
  } else if (cid === 'yamato') {
    // ===== IJN YAMATO (1941): Iconic Pagoda Mast + Swept Funnel + Stern Floatplane Deck =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(22, 5.4, 72), superMat);
    deckhouse.position.set(0, fb + 2.7, -4);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    // Multi-tiered Japanese Pagoda Command Tower
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 9, 18), superMat);
    p1.position.set(0, fb + 9.5, 11);
    p1.castShadow = true;
    hullGroup.add(p1);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(12.0, 11, 13.5), superMat);
    p2.position.set(0, fb + 19.5, 11);
    p2.castShadow = true;
    hullGroup.add(p2);
    const p3 = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.8, 9.5, 10), superMat);
    p3.position.set(0, fb + 29.2, 11);
    hullGroup.add(p3);
    // Huge 15-meter optical rangefinder + Type 21 radar ears
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(16.5, 1.5, 1.5), darkMat);
    rfBar.position.set(0, fb + 34.4, 11);
    hullGroup.add(rfBar);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.4, 0.5), darkMat);
    radar.position.set(0, fb + 37.0, 11);
    hullGroup.add(radar);

    // Massive Swept-Back Single Funnel
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.2, -10, 5.8, 17.5, 1.5, 0.22, superMat, darkMat);

    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 26, 8), darkMat);
    aftMast.position.set(0, fb + 22, -26);
    aftMast.rotation.x = -0.16;
    hullGroup.add(aftMast);

    // Stern Floatplane Catapults & Stern Aircraft Crane
    addFloatplaneCatapult(hullGroup, 8.5, fb + 0.5, -102, 0.35, darkMat, planeMat);
    addFloatplaneCatapult(hullGroup, -8.5, fb + 0.5, -102, -0.35, darkMat, planeMat);
    const sternCrane = new THREE.Mesh(new THREE.BoxGeometry(1.1, 14, 1.1), darkMat);
    sternCrane.position.set(0, fb + 7, -112);
    sternCrane.rotation.x = -0.35;
    hullGroup.add(sternCrane);
  } else if (cid === 'iowa') {
    // ===== USS IOWA (1943): Fast Battleship Twin Raked Funnels + Tall Citadel + Stern Kingfishers =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(19.2, 5.0, 86), superMat);
    deckhouse.position.set(0, fb + 2.5, -2);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    const tower = new THREE.Mesh(new THREE.BoxGeometry(13.8, 16, 18), superMat);
    tower.position.set(0, fb + 12.5, 24);
    tower.castShadow = true;
    hullGroup.add(tower);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(20.0, 2.0, 5.8), superMat);
    bridgeWings.position.set(0, fb + 16.5, 26);
    hullGroup.add(bridgeWings);
    const topDir = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 11, 10), darkMat);
    topDir.position.set(0, fb + 25.5, 24);
    hullGroup.add(topDir);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 19, 8), darkMat);
    mast.position.set(0, fb + 36.5, 22);
    hullGroup.add(mast);
    const skRadar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 0.45), darkMat);
    skRadar.position.set(0, fb + 42.5, 22);
    hullGroup.add(skRadar);

    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.0, 6, 4.4, 16.5, 1.35, 0.14, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.0, -22, 4.4, 16.5, 1.35, 0.14, superMat, darkMat);

    // Twin Stern OS2U Kingfisher Catapults
    addFloatplaneCatapult(hullGroup, 7.5, fb + 0.5, -108, 0.4, darkMat, planeMat);
    addFloatplaneCatapult(hullGroup, -7.5, fb + 0.5, -108, -0.4, darkMat, planeMat);
    addShipBoats(hullGroup, [-6], 10.6, fb + 5.0, 1.05, boatMat, darkMat);
  } else if (cid === 'scharnhorst') {
    // ===== KMS SCHARNHORST (1939): Sleek German Battlecruiser + Armored Bridge + Ar-196 Catapult =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(17.5, 4.8, 72), superMat);
    deckhouse.position.set(0, fb + 2.4, -2);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(13.2, 9.2, 20), superMat);
    bridge.position.set(0, fb + 9.2, 22);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 12.5, 10), superMat);
    tower.position.set(0, fb + 19.2, 21);
    hullGroup.add(tower);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.0, 1.0), darkMat);
    rfBar.position.set(0, fb + 26.2, 21);
    hullGroup.add(rfBar);
    const radar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 0.45), darkMat);
    radar.position.set(0, fb + 28.0, 22.0);
    hullGroup.add(radar);

    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.8, -3, 4.5, 16.0, 1.45, 0.12, superMat, darkMat);

    const aftTower = new THREE.Mesh(new THREE.BoxGeometry(10.5, 8.2, 16), superMat);
    aftTower.position.set(0, fb + 8.6, -26);
    hullGroup.add(aftTower);
    const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.72, 22, 8), darkMat);
    aftMast.position.set(0, fb + 21.5, -28);
    aftMast.rotation.x = -0.10;
    hullGroup.add(aftMast);

    addFloatplaneCatapult(hullGroup, 0, fb + 4.8, -14, Math.PI / 2, darkMat, planeMat);
    addShipBoats(hullGroup, [7, -4], 10.0, fb + 4.8, 1.05, boatMat, darkMat);
  } else if (cid === 'prinz_eugen') {
    // ===== KMS PRINZ EUGEN (1940): Admiral Hipper Heavy Cruiser =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(12.8, 4.0, 62), superMat);
    deckhouse.position.set(0, fb + 2.0, -2);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(10.5, 11, 16), superMat);
    bridge.position.set(0, fb + 9.2, 20);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.85, 0.85), darkMat);
    rfBar.position.set(0, fb + 15.6, 20);
    hullGroup.add(rfBar);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 22, 8), darkMat);
    mast.position.set(0, fb + 22, 18);
    hullGroup.add(mast);

    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.0, -3, 3.6, 13.5, 1.4, 0.10, superMat, darkMat);
    addFloatplaneCatapult(hullGroup, 0, fb + 4.0, -15, Math.PI / 2, darkMat, planeMat);
    addShipBoats(hullGroup, [6, -6], 7.4, fb + 4.0, 0.85, boatMat, darkMat);
  } else if (cid === 'fletcher') {
    // ===== USS FLETCHER (1942): Classic Twin-Funnel US Destroyer =====
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 12), superMat);
    bridge.position.set(0, fb + 3.1, 14);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mk37 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.5), darkMat);
    mk37.position.set(0, fb + 7.2, 15);
    hullGroup.add(mk37);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 15, 6), darkMat);
    mast.position.set(0, fb + 13.0, 12);
    hullGroup.add(mast);
    const scRadar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.3), darkMat);
    scRadar.position.set(0, fb + 19.5, 12);
    hullGroup.add(scRadar);

    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, 2, 1.9, 8.6, 1.15, 0.06, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, -13, 1.9, 8.2, 1.15, 0.06, superMat, darkMat);
  } else if (cid === 'shimakaze') {
    // ===== IJN SHIMAKAZE (1943): Twin raked funnels & compact IJN destroyer bridge =====
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(6.4, 6.4, 11.5), superMat);
    bridge.position.set(0, fb + 3.2, 24);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 14, 6), darkMat);
    mast.position.set(0, fb + 13.0, 22);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.2, 16, 1.8, 8.8, 1.35, 0.16, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.2, -10, 1.7, 8.2, 1.25, 0.16, superMat, darkMat);
  } else if (cid === 'helena') {
    // ===== USS HELENA (1939): Brooklyn/St. Louis Cruiser with twin raked funnels =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.8, 56), superMat);
    deckhouse.position.set(0, fb + 1.9, -4);
    hullGroup.add(deckhouse);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.6, 10.5, 14), superMat);
    bridge.position.set(0, fb + 8.8, 14);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 20, 8), darkMat);
    mast.position.set(0, fb + 21, 12);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.8, 1, 3.0, 12.5, 1.25, 0.12, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.8, -18, 2.9, 12.0, 1.25, 0.12, superMat, darkMat);
  } else if (cid === 'richelieu') {
    // ===== MN RICHELIEU (1940): Towering aft-shifted French bridge + combined funnel-mast =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(18.5, 5.2, 68), superMat);
    deckhouse.position.set(0, fb + 2.6, -12);
    hullGroup.add(deckhouse);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(13.0, 22.0, 16), superMat);
    tower.position.set(0, fb + 15.5, 6);
    tower.castShadow = true;
    hullGroup.add(tower);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.1, 1.1), darkMat);
    rfBar.position.set(0, fb + 27.5, 6);
    hullGroup.add(rfBar);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.2, -18, 4.6, 17.5, 1.45, 0.22, superMat, darkMat);
  } else if (cid === 'vittorio_veneto') {
    // ===== RN VITTORIO VENETO (1940): Sleek Italian conning tower + twin raked funnels =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(18.0, 4.8, 76), superMat);
    deckhouse.position.set(0, fb + 2.4, -4);
    hullGroup.add(deckhouse);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.8, 20, 12), superMat);
    tower.position.set(0, fb + 14.2, 18);
    tower.castShadow = true;
    hullGroup.add(tower);
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.0, 1.0), darkMat);
    rfBar.position.set(0, fb + 25.0, 18);
    hullGroup.add(rfBar);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.8, -2, 4.2, 15.5, 1.35, 0.14, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.8, -24, 4.0, 14.5, 1.30, 0.14, superMat, darkMat);
  } else if (cid === 'kongo') {
    // ===== IJN KONGO (1941): Iconic Japanese Pagoda Bridge + twin funnels =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(16.8, 4.6, 74), superMat);
    deckhouse.position.set(0, fb + 2.3, -2);
    hullGroup.add(deckhouse);
    for (let lv = 0; lv < 5; lv++) {
      const w = 13.5 - lv * 1.6;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, 14 - lv * 1.4), superMat);
      tier.position.set(0, fb + 6.5 + lv * 4.4, 22 - lv * 0.4);
      tier.castShadow = true;
      hullGroup.add(tier);
    }
    const rfBar = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.0, 1.0), darkMat);
    rfBar.position.set(0, fb + 29.0, 20);
    hullGroup.add(rfBar);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.6, 2, 4.1, 16.5, 1.35, 0.12, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.6, -18, 4.0, 15.5, 1.30, 0.12, superMat, darkMat);
  } else if (cid === 'iron_duke') {
    // ===== HMS IRON DUKE (1914): WWI Super-Dreadnought Tripod Mast & Twin Funnels =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.0, 62), superMat);
    deckhouse.position.set(0, fb + 2.0, 2);
    hullGroup.add(deckhouse);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(10.8, 9.2, 13), superMat);
    bridge.position.set(0, fb + 8.4, 22);
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 22, 8), darkMat);
    mast.position.set(0, fb + 21.5, 19);
    hullGroup.add(mast);
    const spottingTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 3.8), superMat);
    spottingTop.position.set(0, fb + 26.5, 19);
    hullGroup.add(spottingTop);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.0, 10, 3.8, 15.0, 1.3, 0.04, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 4.0, -18, 3.8, 14.5, 1.3, 0.04, superMat, darkMat);
  } else if (cid === 's100') {
    // ===== KMS S-100 SCHNELLBOOT (1943): Streamlined Armored Kalotte Wheelhouse =====
    const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 9.5), superMat);
    wheelhouse.position.set(0, fb + 1.1, 1.5);
    wheelhouse.castShadow = true;
    hullGroup.add(wheelhouse);
    const kalotte = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), superMat);
    kalotte.scale.set(1.0, 0.65, 1.4);
    kalotte.position.set(0, fb + 2.2, 4.2);
    hullGroup.add(kalotte);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 6.5, 6), darkMat);
    mast.position.set(0, fb + 4.8, 0.5);
    hullGroup.add(mast);
    funnelTips.push(new THREE.Vector3(0, fb + 1.5, -14));
  } else if (cid === 'kgv') {
    // ===== HMS KING GEORGE V (1940): Iconic "Queen Anne's Mansions" Blocky Bridge + Twin Upright Funnels =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(17.8, 5.0, 66), superMat);
    deckhouse.position.set(0, fb + 2.5, -2);
    deckhouse.castShadow = true;
    hullGroup.add(deckhouse);
    const mansion = new THREE.Mesh(new THREE.BoxGeometry(14.0, 15.5, 16), superMat);
    mansion.position.set(0, fb + 12.2, 22);
    mansion.castShadow = true;
    hullGroup.add(mansion);
    const topDir = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 8.5), darkMat);
    topDir.position.set(0, fb + 22.0, 22);
    hullGroup.add(topDir);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 18, 8), darkMat);
    mast.position.set(0, fb + 32.0, 20);
    hullGroup.add(mast);
    const type273 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.2, 0.45), darkMat);
    type273.position.set(0, fb + 37.5, 20);
    hullGroup.add(type273);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.0, 4, 4.2, 15.5, 1.3, 0.03, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 5.0, -24, 4.0, 15.0, 1.25, 0.03, superMat, darkMat);
    addFloatplaneCatapult(hullGroup, 0, fb + 5.0, -10, Math.PI / 2, darkMat, planeMat);
  } else if (cid === 'atlanta') {
    // ===== USS ATLANTA (1941): Sleek AA Cruiser with Twin Upright Funnels + Dual Mk 37 Directors =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 48), superMat);
    deckhouse.position.set(0, fb + 1.8, 0);
    hullGroup.add(deckhouse);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(8.4, 9.6, 12), superMat);
    bridge.position.set(0, fb + 8.0, 16);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mk37Fwd = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 4.0), darkMat);
    mk37Fwd.position.set(0, fb + 14.0, 17);
    hullGroup.add(mk37Fwd);
    const mk37Aft = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.8), darkMat);
    mk37Aft.position.set(0, fb + 9.2, -16);
    hullGroup.add(mk37Aft);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.48, 18, 8), darkMat);
    mast.position.set(0, fb + 20.0, 13);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.6, 4, 2.5, 11.2, 1.15, 0.05, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.6, -12, 2.4, 10.6, 1.15, 0.05, superMat, darkMat);
  } else if (cid === 'tone') {
    // ===== IJN TONE (1938): Iconic All-Forward Turrets + Trunked IJN Funnel + Aft Floatplane Flight Deck =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.8, 44), superMat);
    deckhouse.position.set(0, fb + 1.9, -12);
    hullGroup.add(deckhouse);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.4, 12.8, 12), superMat);
    bridge.position.set(0, fb + 10.0, 2);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 20, 8), darkMat);
    mast.position.set(0, fb + 22.0, -2);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.8, -14, 3.9, 14.5, 1.45, 0.22, superMat, darkMat);
    // Broad aft reconnaissance floatplane deck with twin catapults!
    addFloatplaneCatapult(hullGroup, 5.2, fb + 0.6, -58, 0.28, darkMat, planeMat);
    addFloatplaneCatapult(hullGroup, -5.2, fb + 0.6, -58, -0.28, darkMat, planeMat);
  } else if (cid === 'mogami') {
    // ===== IJN MOGAMI (1935/1942): Sleek IJN Heavy Cruiser with Trunked Funnel & Midship Catapults =====
    const deckhouse = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.8, 52), superMat);
    deckhouse.position.set(0, fb + 1.9, -4);
    hullGroup.add(deckhouse);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.6, 12.2, 13), superMat);
    bridge.position.set(0, fb + 9.6, 16);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 20, 8), darkMat);
    mast.position.set(0, fb + 21.5, 12);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 3.8, -2, 3.8, 14.2, 1.45, 0.22, superMat, darkMat);
    addFloatplaneCatapult(hullGroup, 6.2, fb + 3.8, -24, 0.35, darkMat, planeMat);
    addFloatplaneCatapult(hullGroup, -6.2, fb + 3.8, -24, -0.35, darkMat, planeMat);
  } else if (cid === 'yukikaze') {
    // ===== IJN YUKIKAZE (1940): Kagero-Class Destroyer Twin Raked Funnels =====
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.8, 10.5), superMat);
    bridge.position.set(0, fb + 2.9, 20);
    bridge.castShadow = true;
    hullGroup.add(bridge);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.38, 13, 6), darkMat);
    mast.position.set(0, fb + 12.2, 18);
    hullGroup.add(mast);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, 10, 1.7, 8.2, 1.3, 0.16, superMat, darkMat);
    addDetailedFunnel(hullGroup, funnelTips, 0, fb + 1.0, -10, 1.6, 7.8, 1.2, 0.16, superMat, darkMat);
  } else if (config.category === 'CV') {
    // ===== WWII FLEET AIRCRAFT CARRIERS (USN Yorktown/Essex, RN Illustrious, IJN Akagi/Kaga/Hiryu/Soryu/Shokaku) =====
    const isUSNOrRN = config.nation === '美国' || config.nation === '英国';
    const isPortIslandIJN = cid === 'akagi' || cid === 'hiryu';
    const deckW =
      cid === 'essex'
        ? 33.4
        : cid === 'hiryu' || cid === 'soryu'
        ? 26.8
        : cid === 'shokaku'
        ? 29.6
        : cid === 'illustrious'
        ? 29.0
        : isUSNOrRN
        ? 31.0
        : 31.2;
    const deckL = config.length * 0.96;
    const deckY = fb + 1.6;

    // Armored Hangar Box beneath Flight Deck
    const hangar = new THREE.Mesh(
      new THREE.BoxGeometry(config.beam * 0.80, 6.4, config.length * 0.78),
      hullMat
    );
    hangar.position.set(0, fb - 1.6, -2);
    hangar.castShadow = true;
    hullGroup.add(hangar);

    // Full-Length Textured Flight Deck!
    const flightDeckMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: isUSNOrRN ? tex.usnFlightDeck : tex.ijnFlightDeck,
      roughness: 0.82,
      metalness: 0.1,
    });
    exteriorMaterials.push(flightDeckMat);

    const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(deckW, 1.1, deckL), darkMat);
    deckSlab.position.set(0, deckY - 0.55, 0);
    deckSlab.castShadow = true;
    deckSlab.receiveShadow = true;
    hullGroup.add(deckSlab);

    const deckSurfaceGeo = new THREE.PlaneGeometry(deckW * 0.98, deckL * 0.99);
    deckSurfaceGeo.rotateX(-Math.PI / 2);
    const deckSurface = new THREE.Mesh(deckSurfaceGeo, flightDeckMat);
    deckSurface.position.set(0, deckY + 0.05, 0);
    deckSurface.receiveShadow = true;
    hullGroup.add(deckSurface);

    // Bow & Stern Flight Deck Supporting Pillars
    for (const pz of [deckL * 0.41, -deckL * 0.42]) {
      for (const px of [-deckW * 0.34, deckW * 0.34]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 6.5, 6), darkMat);
        pillar.position.set(px, deckY - 3.6, pz);
        hullGroup.add(pillar);
      }
    }

    if (isUSNOrRN) {
      // USN Yorktown/Essex & RN Illustrious: Iconic Starboard Island with integrated Funnel + Radar Mast
      const islandX = deckW * 0.43;
      const islandLen = cid === 'essex' ? 38 : 34;
      const islandBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 12.0, islandLen), superMat);
      islandBase.position.set(islandX, deckY + 6.0, 12);
      islandBase.castShadow = true;
      hullGroup.add(islandBase);

      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.2, 13), superMat);
      bridgeTop.position.set(islandX, deckY + 14.5, 22);
      hullGroup.add(bridgeTop);

      addDetailedFunnel(hullGroup, funnelTips, islandX, deckY + 11.5, 4, 3.0, 11.5, 1.8, 0.05, superMat, darkMat);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 22, 8), darkMat);
      mast.position.set(islandX, deckY + 25.0, 21);
      hullGroup.add(mast);
      const cxam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.0, 0.45), darkMat);
      cxam.position.set(islandX, deckY + 32.5, 21.5);
      hullGroup.add(cxam);
    } else {
      // IJN Fleet Carriers:
      // - Akagi & Hiryu: Historic PORT-SIDE island!
      // - Kaga, Soryu, Shokaku: Historic compact STARBOARD island!
      // All feature IJN's unmistakable Starboard Downward-Curved Funnel!
      const islandSide = isPortIslandIJN ? -1 : 1;
      const islandX = islandSide * deckW * 0.43;
      const islandZ = cid === 'hiryu' ? 4 : cid === 'kaga' ? 28 : 22;
      const islandBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 10.8, 22), superMat);
      islandBase.position.set(islandX, deckY + 5.4, islandZ);
      islandBase.castShadow = true;
      hullGroup.add(islandBase);

      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.2, 9.5), superMat);
      bridgeTop.position.set(islandX, deckY + 12.8, islandZ + 4);
      hullGroup.add(bridgeTop);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 17, 6), darkMat);
      mast.position.set(islandX, deckY + 20.5, islandZ - 4);
      hullGroup.add(mast);

      // Iconic Downward-Curved Starboard Funnel projecting out of starboard hull!
      const funnelOut = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 17, 12), darkMat);
      funnelOut.rotation.z = Math.PI / 2 + 0.32;
      funnelOut.position.set(deckW * 0.55, deckY - 3.6, cid === 'kaga' ? -8 : 2);
      hullGroup.add(funnelOut);
      funnelTips.push(new THREE.Vector3(deckW * 0.84, deckY - 5.2, cid === 'kaga' ? -8 : 2));
    }

    // Parked Miniature Carrier Aircraft spotted on the aft flight deck!
    const parkedMat = new THREE.MeshStandardMaterial({
      color: isUSNOrRN ? 0x4b6e91 : 0x567355,
      roughness: 0.5,
      metalness: 0.35,
    });
    exteriorMaterials.push(parkedMat);
    for (let i = 0; i < 4; i++) {
      const px = (i % 2 === 0 ? -6.5 : 6.5);
      const pz = -deckL * 0.24 - Math.floor(i / 2) * 16;
      const pGroup = new THREE.Group();
      pGroup.position.set(px, deckY + 1.1, pz);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 7.6, 6), parkedMat);
      body.rotation.x = Math.PI / 2;
      pGroup.add(body);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.24, 2.0), parkedMat);
      wing.position.set(0, 0.1, 0.8);
      pGroup.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 0.9), parkedMat);
      tail.position.set(0, 0.15, -3.4);
      pGroup.add(tail);
      hullGroup.add(pGroup);
    }
  }

  // Stern Naval Ensign Flag (color-coded to Fleet side!)
  const flagScale = THREE.MathUtils.clamp(config.length / 220, 0.4, 1.0);
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * flagScale, 0.16 * flagScale, 9.5 * flagScale, 6), darkMat);
  flagPole.position.set(0, fb + 4.5 * flagScale, -config.length * 0.47);
  hullGroup.add(flagPole);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5 * flagScale, 3.2 * flagScale),
    new THREE.MeshBasicMaterial({ color: isTeamA ? 0xff6b4a : 0x38bdf8, side: THREE.DoubleSide })
  );
  flag.position.set(0, fb + 8.0 * flagScale, -config.length * 0.47 - 2.8 * flagScale);
  flag.rotation.y = Math.PI / 2;
  hullGroup.add(flag);

  // Build all Turrets (Main, Secondary, Light, Torpedo) with polygonal gunhouses & blast bags!
  const turrets: TurretRuntime[] = config.turrets.map((spec) => {
    const t = buildTurretMesh(spec, config.classId, turretMat, roofMat, barrelMat, blastBagMat);
    hullGroup.add(t.yawGroup);
    return t;
  });

  // Fire anchor points
  const fireAnchorPositions = [
    new THREE.Vector3(0, fb + 2.5, config.length * 0.28),
    new THREE.Vector3(0, fb + 8.0, 6),
    new THREE.Vector3(0, fb + 12.5, -18),
    new THREE.Vector3(0, fb + 2.5, -config.length * 0.30),
  ];

  // Weapon range rings on water (with rich metadata for hover-edge tooltip & highlighting!)
  const rangeRingsGroup = new THREE.Group();
  const rangeRings: RangeRingMeta[] = [];

  const addRing = (radius: number, color: number, opacity: number, weaponLabel: string, detail: string) => {
    if (radius <= 0) return;
    const line = createRangeRing(radius, color, opacity);
    rangeRingsGroup.add(line);
    rangeRings.push({ line, radius, weaponLabel, detail, baseOpacity: opacity, baseColor: color });
  };

  const mainTurret = config.turrets.find((t) => t.category === 'main');
  const secTurret = config.turrets.find((t) => t.category === 'secondary');
  const lightTurret = config.turrets.find((t) => t.category === 'light');
  const torpTurret = config.turrets.find((t) => t.category === 'torpedo');

  // Highest-range AA gun on ship
  let bestAATurret = null as TurretSpec | null;
  for (const t of config.turrets) {
    if (t.aaRange && (!bestAATurret || t.aaRange > (bestAATurret.aaRange ?? 0))) {
      bestAATurret = t;
    }
  }

  const fuzeCn = (f?: string) =>
    f === 'vt_proximity' ? 'VT无线电近炸引信' : f === 'timed' ? '火控定时引信' : '碰炸曳光引信';

  const accentHex = new THREE.Color(config.accentColor).getHex();
  if (mainTurret) {
    addRing(mainTurret.maxRange, accentHex, 0.24, `主炮 ${mainTurret.caliberMm}mm`, `${mainTurret.shellType} 弹 · 对海射程 ${mainTurret.maxRange} m`);
  }
  if (config.airWing) {
    addRing(
      config.airWing.strikeRange,
      accentHex,
      0.22,
      `舰载航空联队`,
      `${config.airWing.diveBomberName} / ${config.airWing.torpBomberName} · 打击半径 ${config.airWing.strikeRange} m`
    );
  }
  if (secTurret) {
    const extra = secTurret.aaFuze ? ` · 兼防空(${fuzeCn(secTurret.aaFuze)})` : '';
    addRing(secTurret.maxRange, 0xfbbf24, 0.34, `副炮 ${secTurret.caliberMm}mm`, `对海射程 ${secTurret.maxRange} m${extra}`);
  }
  if (lightTurret) {
    const extra = lightTurret.aaFuze ? ` · 防空(${fuzeCn(lightTurret.aaFuze)})` : '';
    addRing(lightTurret.maxRange, 0x4ade80, 0.36, `近防炮 ${lightTurret.caliberMm}mm`, `对海射程 ${lightTurret.maxRange} m${extra}`);
  }
  if (torpTurret) {
    addRing(torpTurret.maxRange, 0x22d3ee, 0.44, `${torpTurret.caliberMm}mm 鱼雷发射管`, `水下直航射程 ${torpTurret.maxRange} m`);
  }
  if (bestAATurret && bestAATurret.aaRange) {
    const ceilStr = bestAATurret.aaCeiling ? ` · 射高 ${bestAATurret.aaCeiling} m` : '';
    addRing(
      bestAATurret.aaRange,
      0xc084fc,
      0.34,
      `对空防空圈 (${bestAATurret.caliberMm}mm)`,
      `${fuzeCn(bestAATurret.aaFuze)} · 防空半径 ${bestAATurret.aaRange} m${ceilStr}`
    );
  }

  rangeRingsGroup.visible = false;
  root.add(rangeRingsGroup);

  const xrayGroup = new THREE.Group();
  xrayGroup.visible = false;
  hullGroup.add(xrayGroup);

  return {
    root,
    hullGroup,
    turrets,
    funnelTips,
    fireAnchorPositions,
    rangeRingsGroup,
    rangeRings,
    exteriorMaterials,
    xrayGroup,
  };
}
