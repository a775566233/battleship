import { FleetSide, ShipConfig, TurretSpec } from '../types';
import { ShipCatalogMeta } from './ships';

function fleetAccent(fleet: FleetSide): string {
  return fleet === 'teamA' ? '#ff6b4a' : '#38bdf8';
}

export const EXPANDED_WWII_CATALOG: ShipCatalogMeta[] = [
  // ===== WWII FLEET CARRIERS (MIDWAY & PACIFIC) =====
  {
    classId: 'yorktown',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    name: 'USS Yorktown',
    nameCn: '约克城号航母',
    shipClass: '约克城级航空母舰 (1937/1942)',
    nation: '美国',
    year: 1942,
    summary: '中途岛TF-17旗舰 · F4F野猫+SBD-3无畏+TBD-1毁灭者(45+25架) · 32.5节',
  },
  {
    classId: 'hornet',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    name: 'USS Hornet',
    nameCn: '大黄蜂号航母',
    shipClass: '约克城级航空母舰 (1941/1942)',
    nation: '美国',
    year: 1942,
    summary: '杜立特空袭与中途岛TF-16主力 · F4F野猫+SBD-3+TBD-1(45+25架) · 32.5节',
  },
  {
    classId: 'essex',
    era: 'WWII',
    category: 'CV',
    categoryCn: '大型航母',
    name: 'USS Essex',
    nameCn: '埃塞克斯号航母',
    shipClass: '埃塞克斯级舰队航母 (1942/1944)',
    nation: '美国',
    year: 1944,
    summary: '二战后期王者 · F4U倒鸥翼海盗+SB2C地狱俯冲者+TBF(54+28架 · 9机大编队) · 超强VT防空',
  },
  {
    classId: 'kaga',
    era: 'WWII',
    category: 'CV',
    categoryCn: '重型航母',
    name: 'IJN Kaga',
    nameCn: '加贺号航母',
    shipClass: '加贺级重型航空母舰 (1928/1938)',
    nation: '日本',
    year: 1938,
    summary: '中途岛一航战巨舰 · 零战+九九舰爆+九七舰攻(54+21架 · 9机中队) · 战列舰改装厚体量',
  },
  {
    classId: 'hiryu',
    era: 'WWII',
    category: 'CV',
    categoryCn: '高速航母',
    name: 'IJN Hiryu',
    nameCn: '飞龙号航母',
    shipClass: '飞龙级中型航空母舰 (1939)',
    nation: '日本',
    year: 1939,
    summary: '中途岛二航战孤胆旗舰 · 左舷中置舰岛 · 34.3节高速 · 零战+九九+九七(42+21架)',
  },
  {
    classId: 'soryu',
    era: 'WWII',
    category: 'CV',
    categoryCn: '高速航母',
    name: 'IJN Soryu',
    nameCn: '苍龙号航母',
    shipClass: '苍龙级中型航空母舰 (1937)',
    nation: '日本',
    year: 1937,
    summary: '中途岛二航战主力 · 34.5节极速航母 · 零战+九九舰爆+九七舰攻(42+21架)',
  },
  {
    classId: 'shokaku',
    era: 'WWII',
    category: 'CV',
    categoryCn: '大型航母',
    name: 'IJN Shokaku',
    nameCn: '翔鹤号航母',
    shipClass: '翔鹤级大型航空母舰 (1941)',
    nation: '日本',
    year: 1941,
    summary: '五航战精锐 · 零战五二型+D4Y彗星高速舰爆+B6N天山舰攻(51+24架) · 34.2节',
  },
  // ===== WWII BATTLESHIPS, CRUISERS & DESTROYERS =====
  {
    classId: 'kgv',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'HMS King George V',
    nameCn: '乔治五世号',
    shipClass: '英王乔治五世级战列舰 (1940)',
    nation: '英国',
    year: 1940,
    summary: '围歼俾斯麦旗舰 · 2×4+1×2 356mm主炮 · 381mm超厚带甲 + 133mm高平与砰砰防空',
  },
  {
    classId: 'atlanta',
    era: 'WWII',
    category: 'CL',
    categoryCn: '防空轻巡',
    name: 'USS Atlanta',
    nameCn: '亚特兰大号',
    shipClass: '亚特兰大级防空轻巡洋舰 (1941)',
    nation: '美国',
    year: 1941,
    summary: '中途岛TF-16防空核心 · 7×2 14门127mm/38 VT高平速射炮 + 533mm鱼雷 · 32.5节',
  },
  {
    classId: 'tone',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    name: 'IJN Tone',
    nameCn: '利根号',
    shipClass: '利根级航空重巡洋舰 (1938)',
    nation: '日本',
    year: 1938,
    summary: '中途岛南云舰队侦察尖兵 · 4×2 203mm全前置主炮 + 610mm氧气鱼雷 · 35节极速',
  },
  {
    classId: 'mogami',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    name: 'IJN Mogami',
    nameCn: '最上号',
    shipClass: '最上级重巡洋舰 (1935/1942)',
    nation: '日本',
    year: 1942,
    summary: '中途岛支援编队主力 · 5×2 10门203mm重炮 + 610mm氧气鱼雷 · 35节高速',
  },
  {
    classId: 'yukikaze',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    name: 'IJN Yukikaze',
    nameCn: '雪风号',
    shipClass: '阳炎级驱逐舰 (1940)',
    nation: '日本',
    year: 1940,
    summary: '中途岛护航传奇祥瑞驱逐舰 · 3×2 127mm炮 + 2×4 610mm氧气鱼雷 · 35.5节高机动',
  },
];

function makeYorktownClass(
  id: string,
  fleet: FleetSide,
  classId: 'yorktown' | 'hornet',
  name: string,
  nameCn: string,
  shipClass: string,
  year: number
): ShipConfig {
  const turrets: TurretSpec[] = [];
  const dpBase = {
    category: 'secondary' as const,
    caliberMm: 127,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 90,
    maxRange: 980,
    reloadTime: 3.8,
    muzzleVelocity: 375,
    dragCoeff: 0.00038,
    damage: 0.22,
    penetrationMm: 52,
    fireChance: 0.11,
    floodChance: 0.03,
    dispersionRad: 0.030,
    traverseSpeed: 1.0,
    elevationSpeed: 0.9,
    maxElevation: 0.85,
    barrelLength: 5.8,
    turretScale: 0.36,
  };
  [52, 24, -22, -52].forEach((z, i) => {
    turrets.push(
      { ...dpBase, id: `${classId}-s${i}`, label: `右127高平 #${i + 1}`, position: [14.8, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...dpBase, id: `${classId}-p${i}`, label: `左127高平 #${i + 1}`, position: [-14.8, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 }
    );
  });

  const aaBase = {
    category: 'light' as const,
    caliberMm: 28,
    barrels: 4,
    shellType: 'HE' as const,
    minRange: 60,
    maxRange: 610,
    reloadTime: 1.5,
    muzzleVelocity: 315,
    dragCoeff: 0.00066,
    damage: 0.06,
    penetrationMm: 20,
    fireChance: 0.04,
    floodChance: 0,
    dispersionRad: 0.044,
    traverseSpeed: 1.5,
    elevationSpeed: 1.3,
    maxElevation: 0.92,
    barrelLength: 2.8,
    turretScale: 0.26,
  };
  [68, -68].forEach((z, i) => {
    turrets.push(
      { ...aaBase, id: `${classId}-aas${i}`, label: `右28四联芝加哥钢琴 #${i + 1}`, position: [14.2, 13.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
      { ...aaBase, id: `${classId}-aap${i}`, label: `左28四联芝加哥钢琴 #${i + 1}`, position: [-14.2, 13.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 }
    );
  });

  return {
    id,
    classId,
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    fleet,
    name,
    nameCn,
    shipClass,
    year,
    nation: '美国',
    accentColor: fleetAccent(fleet),
    length: 251.4,
    beam: 33.4,
    freeboard: 14.2,
    draft: 7.9,
    displacementTons: 25500,
    reserveBuoyancyM3: 13200,
    capsizeAngleDeg: 34,
    crewTotal: 2217,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 52,
    maxSpeedKnots: 32.5,
    maxSpeedUnits: 40.5,
    acceleration: 5.8,
    turnRateRad: 0.102,
    rudderShiftTime: 8.6,
    armor: {
      beltMm: 102,
      deckMm: 76,
      citadelBeltMm: 110,
      bowSternMm: 32,
      superstructureMm: 22,
      turretFaceMm: 30,
    },
    turrets,
    airWing: {
      totalAircraft: 45,
      diveBomberReserve: 30,
      torpBomberReserve: 15,
      fighterModelId: 'f4f',
      diveBomberModelId: 'sbd',
      torpBomberModelId: 'tbd',
      squadronSize: 8,
      launchCooldownSec: 23.0,
      strikeRange: 3850,
      planeSpeed: 182,
      bombDamage: 0.70,
      bombPenetrationMm: 195,
      torpDamage: 1.40,
      diveBomberName: 'SBD-3无畏俯冲轰炸机',
      torpBomberName: 'TBD-1毁灭者鱼雷机',
      fighterName: 'F4F-4野猫战斗机',
      fighterReserve: 25,
      fighterSpeed: 232,
      fighterFirepower: 27,
      airframeStyle: 'usn_midway',
    },
  };
}

function makeEssex(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const dpTwin = {
    category: 'secondary' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 90,
    maxRange: 1060,
    reloadTime: 3.4,
    muzzleVelocity: 385,
    dragCoeff: 0.00036,
    damage: 0.24,
    penetrationMm: 56,
    fireChance: 0.12,
    floodChance: 0.04,
    dispersionRad: 0.028,
    traverseSpeed: 1.1,
    elevationSpeed: 1.0,
    maxElevation: 0.85,
    barrelLength: 6.0,
    turretScale: 0.42,
  };
  // Historic 4x twin 127mm/38 deck-edge turrets flanking the starboard island + 2x port mounts
  [48, 30, -18, -36].forEach((z, i) => {
    turrets.push({
      ...dpTwin,
      id: `esx-s${i}`,
      label: `右127双联高平 #${i + 1}`,
      position: [15.4, 13.8, z],
      restYaw: Math.PI / 2,
      arcHalfWidth: Math.PI * 0.46,
    });
  });
  [36, -34].forEach((z, i) => {
    turrets.push({
      ...dpTwin,
      id: `esx-p${i}`,
      label: `左127双联高平 #${i + 1}`,
      position: [-15.4, 12.6, z],
      restYaw: -Math.PI / 2,
      arcHalfWidth: Math.PI * 0.46,
    });
  });

  const bofors = {
    category: 'light' as const,
    caliberMm: 40,
    barrels: 4,
    shellType: 'HE' as const,
    minRange: 60,
    maxRange: 660,
    reloadTime: 1.35,
    muzzleVelocity: 330,
    dragCoeff: 0.00062,
    damage: 0.07,
    penetrationMm: 22,
    fireChance: 0.04,
    floodChance: 0,
    dispersionRad: 0.040,
    traverseSpeed: 1.55,
    elevationSpeed: 1.35,
    maxElevation: 0.92,
    barrelLength: 3.1,
    turretScale: 0.30,
  };
  [82, 4, -80].forEach((z, i) => {
    turrets.push(
      { ...bofors, id: `esx-bs${i}`, label: `右40四联博福斯 #${i + 1}`, position: [15.2, 13.4, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
      { ...bofors, id: `esx-bp${i}`, label: `左40四联博福斯 #${i + 1}`, position: [-15.2, 13.4, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 }
    );
  });

  return {
    id,
    classId: 'essex',
    era: 'WWII',
    category: 'CV',
    categoryCn: '大型航母',
    fleet,
    name: 'USS Essex',
    nameCn: '埃塞克斯号航母',
    shipClass: '埃塞克斯级舰队航母 (1942/1944)',
    year: 1944,
    nation: '美国',
    accentColor: fleetAccent(fleet),
    length: 265.8,
    beam: 35.2,
    freeboard: 15.0,
    draft: 8.7,
    displacementTons: 34800,
    reserveBuoyancyM3: 16400,
    capsizeAngleDeg: 35,
    crewTotal: 2600,
    dcTeamCapacity: 6,
    pumpRateM3PerSec: 60,
    maxSpeedKnots: 33.0,
    maxSpeedUnits: 41.2,
    acceleration: 5.9,
    turnRateRad: 0.100,
    rudderShiftTime: 8.6,
    armor: {
      beltMm: 102,
      deckMm: 89,
      citadelBeltMm: 102,
      bowSternMm: 38,
      superstructureMm: 28,
      turretFaceMm: 38,
    },
    turrets,
    airWing: {
      totalAircraft: 54,
      diveBomberReserve: 36,
      torpBomberReserve: 18,
      fighterModelId: 'f4u',
      diveBomberModelId: 'sb2c',
      torpBomberModelId: 'tbf',
      squadronSize: 9,
      launchCooldownSec: 21.0,
      strikeRange: 4000,
      planeSpeed: 196,
      bombDamage: 0.74,
      bombPenetrationMm: 205,
      torpDamage: 1.50,
      diveBomberName: 'SB2C地狱俯冲者',
      torpBomberName: 'TBF复仇者鱼雷机',
      fighterName: 'F4U海盗战斗机',
      fighterReserve: 28,
      fighterSpeed: 264,
      fighterFirepower: 32,
      airframeStyle: 'usn_corsair',
    },
  };
}

function makeKaga(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const gun200 = {
    category: 'secondary' as const,
    caliberMm: 200,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 110,
    maxRange: 1240,
    reloadTime: 8.5,
    muzzleVelocity: 405,
    dragCoeff: 0.00028,
    damage: 0.42,
    penetrationMm: 112,
    fireChance: 0.15,
    floodChance: 0.09,
    dispersionRad: 0.027,
    traverseSpeed: 0.6,
    elevationSpeed: 0.5,
    maxElevation: 0.52,
    barrelLength: 8.2,
    turretScale: 0.40,
  };
  [-28, -52, -74].forEach((z, i) => {
    turrets.push(
      { ...gun200, id: `kag-200s${i}`, label: `右廓200 #${i + 1}`, position: [14.8, 8.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
      { ...gun200, id: `kag-200p${i}`, label: `左廓200 #${i + 1}`, position: [-14.8, 8.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.36 }
    );
  });

  const aa127 = {
    category: 'light' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 860,
    reloadTime: 3.8,
    muzzleVelocity: 350,
    dragCoeff: 0.00045,
    damage: 0.16,
    penetrationMm: 48,
    fireChance: 0.09,
    floodChance: 0.02,
    dispersionRad: 0.036,
    traverseSpeed: 1.0,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 5.5,
    turretScale: 0.36,
  };
  [54, 20, -14, -46].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `kag-aas${i}`, label: `右127高炮 #${i + 1}`, position: [15.0, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...aa127, id: `kag-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-15.0, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 }
    );
  });

  return {
    id,
    classId: 'kaga',
    era: 'WWII',
    category: 'CV',
    categoryCn: '重型航母',
    fleet,
    name: 'IJN Kaga',
    nameCn: '加贺号航母',
    shipClass: '加贺级重型航空母舰 (1928/1938)',
    year: 1938,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 247.6,
    beam: 32.5,
    freeboard: 14.8,
    draft: 9.5,
    displacementTons: 43650,
    reserveBuoyancyM3: 17200,
    capsizeAngleDeg: 35,
    crewTotal: 1708,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 52,
    maxSpeedKnots: 28.3,
    maxSpeedUnits: 35.6,
    acceleration: 4.7,
    turnRateRad: 0.092,
    rudderShiftTime: 9.6,
    armor: {
      beltMm: 152,
      deckMm: 79,
      citadelBeltMm: 152,
      bowSternMm: 38,
      superstructureMm: 20,
      turretFaceMm: 35,
    },
    turrets,
    airWing: {
      totalAircraft: 54,
      diveBomberReserve: 27,
      torpBomberReserve: 27,
      fighterModelId: 'a6m2',
      diveBomberModelId: 'd3a',
      torpBomberModelId: 'b5n',
      squadronSize: 9,
      launchCooldownSec: 21.5,
      strikeRange: 3900,
      planeSpeed: 192,
      bombDamage: 0.66,
      bombPenetrationMm: 185,
      torpDamage: 1.58,
      diveBomberName: 'D3A1九九式舰爆',
      torpBomberName: 'B5N2九七式舰攻',
      fighterName: 'A6M2零式战斗机',
      fighterReserve: 21,
      fighterSpeed: 256,
      fighterFirepower: 26,
      airframeStyle: 'ijn_midway',
    },
  };
}

function makeHiryuSoryu(
  id: string,
  fleet: FleetSide,
  classId: 'hiryu' | 'soryu',
  name: string,
  nameCn: string,
  shipClass: string,
  year: number,
  maxKnots: number,
  dispTons: number
): ShipConfig {
  const turrets: TurretSpec[] = [];
  const aa127 = {
    category: 'light' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 860,
    reloadTime: 3.7,
    muzzleVelocity: 355,
    dragCoeff: 0.00044,
    damage: 0.16,
    penetrationMm: 48,
    fireChance: 0.09,
    floodChance: 0.02,
    dispersionRad: 0.036,
    traverseSpeed: 1.0,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 5.5,
    turretScale: 0.35,
  };
  [44, 2, -40].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `${classId}-aas${i}`, label: `右127高炮 #${i + 1}`, position: [12.4, 11.4, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...aa127, id: `${classId}-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-12.4, 11.4, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 }
    );
  });

  return {
    id,
    classId,
    era: 'WWII',
    category: 'CV',
    categoryCn: '高速航母',
    fleet,
    name,
    nameCn,
    shipClass,
    year,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 227.4,
    beam: 25.0,
    freeboard: 13.4,
    draft: 7.8,
    displacementTons: dispTons,
    reserveBuoyancyM3: 11200,
    capsizeAngleDeg: 34,
    crewTotal: 1103,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 44,
    maxSpeedKnots: maxKnots,
    maxSpeedUnits: maxKnots * 1.255,
    acceleration: 6.0,
    turnRateRad: 0.112,
    rudderShiftTime: 7.8,
    armor: {
      beltMm: 90,
      deckMm: 55,
      citadelBeltMm: 100,
      bowSternMm: 25,
      superstructureMm: 18,
      turretFaceMm: 25,
    },
    turrets,
    airWing: {
      totalAircraft: 42,
      diveBomberReserve: 21,
      torpBomberReserve: 21,
      fighterModelId: 'a6m2',
      diveBomberModelId: 'd3a',
      torpBomberModelId: 'b5n',
      squadronSize: 9,
      launchCooldownSec: 21.0,
      strikeRange: 3850,
      planeSpeed: 195,
      bombDamage: 0.66,
      bombPenetrationMm: 185,
      torpDamage: 1.56,
      diveBomberName: 'D3A1九九式舰爆',
      torpBomberName: 'B5N2九七式舰攻',
      fighterName: 'A6M2零式战斗机',
      fighterReserve: 21,
      fighterSpeed: 258,
      fighterFirepower: 26,
      airframeStyle: 'ijn_midway',
    },
  };
}

function makeShokaku(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const aa127 = {
    category: 'light' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 900,
    reloadTime: 3.5,
    muzzleVelocity: 365,
    dragCoeff: 0.00042,
    damage: 0.17,
    penetrationMm: 50,
    fireChance: 0.10,
    floodChance: 0.02,
    dispersionRad: 0.034,
    traverseSpeed: 1.05,
    elevationSpeed: 0.9,
    maxElevation: 0.85,
    barrelLength: 5.6,
    turretScale: 0.36,
  };
  [58, 22, -16, -54].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `shk-aas${i}`, label: `右127高炮 #${i + 1}`, position: [14.2, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...aa127, id: `shk-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-14.2, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 }
    );
  });

  return {
    id,
    classId: 'shokaku',
    era: 'WWII',
    category: 'CV',
    categoryCn: '大型航母',
    fleet,
    name: 'IJN Shokaku',
    nameCn: '翔鹤号航母',
    shipClass: '翔鹤级大型航空母舰 (1941)',
    year: 1941,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 257.5,
    beam: 29.0,
    freeboard: 14.2,
    draft: 8.9,
    displacementTons: 32105,
    reserveBuoyancyM3: 15200,
    capsizeAngleDeg: 35,
    crewTotal: 1660,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 52,
    maxSpeedKnots: 34.2,
    maxSpeedUnits: 42.8,
    acceleration: 6.0,
    turnRateRad: 0.104,
    rudderShiftTime: 8.2,
    armor: {
      beltMm: 165,
      deckMm: 84,
      citadelBeltMm: 170,
      bowSternMm: 35,
      superstructureMm: 22,
      turretFaceMm: 30,
    },
    turrets,
    airWing: {
      totalAircraft: 51,
      diveBomberReserve: 27,
      torpBomberReserve: 24,
      fighterModelId: 'a6m5',
      diveBomberModelId: 'd4y',
      torpBomberModelId: 'b6n',
      squadronSize: 9,
      launchCooldownSec: 21.0,
      strikeRange: 4000,
      planeSpeed: 206,
      bombDamage: 0.70,
      bombPenetrationMm: 192,
      torpDamage: 1.62,
      diveBomberName: 'D4Y彗星高速舰爆',
      torpBomberName: 'B6N天山高速舰攻',
      fighterName: 'A6M5零战五二型',
      fighterReserve: 24,
      fighterSpeed: 262,
      fighterFirepower: 28,
      airframeStyle: 'ijn_late',
    },
  };
}

function makeKingGeorgeV(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 356,
    shellType: 'AP' as const,
    minRange: 175,
    maxRange: 2220,
    reloadTime: 14.0,
    muzzleVelocity: 455,
    dragCoeff: 0.00018,
    damage: 0.94,
    penetrationMm: 495,
    fireChance: 0.18,
    floodChance: 0.40,
    dispersionRad: 0.0168,
    traverseSpeed: 0.34,
    elevationSpeed: 0.40,
    maxElevation: 0.58,
    barrelLength: 16.2,
    turretScale: 1.0,
  };
  // Historic 2x Quad + 1x Twin superfiring 356mm turrets (10 guns)
  turrets.push(
    { ...mainBase, barrels: 4, id: 'kgv-a', label: 'A炮塔(356四联)', position: [0, 10.6, 62], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, barrels: 2, turretScale: 0.88, id: 'kgv-b', label: 'B炮塔(356双联)', position: [0, 14.4, 42], restYaw: 0, arcHalfWidth: Math.PI * 0.81 },
    { ...mainBase, barrels: 4, id: 'kgv-y', label: 'Y炮塔(356四联)', position: [0, 10.2, -62], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 }
  );

  const dp133 = {
    category: 'secondary' as const,
    caliberMm: 133,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 95,
    maxRange: 1120,
    reloadTime: 4.1,
    muzzleVelocity: 390,
    dragCoeff: 0.00035,
    damage: 0.25,
    penetrationMm: 62,
    fireChance: 0.14,
    floodChance: 0.06,
    dispersionRad: 0.028,
    traverseSpeed: 0.95,
    elevationSpeed: 0.90,
    maxElevation: 0.80,
    barrelLength: 6.4,
    turretScale: 0.46,
  };
  [26, 8, -10, -28].forEach((z, i) => {
    turrets.push(
      { ...dp133, id: `kgv-s${i}`, label: `右133双联高平 #${i + 1}`, position: [12.0, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...dp133, id: `kgv-p${i}`, label: `左133双联高平 #${i + 1}`, position: [-12.0, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 }
    );
  });

  const pom = {
    category: 'light' as const,
    caliberMm: 40,
    barrels: 4,
    shellType: 'HE' as const,
    minRange: 65,
    maxRange: 620,
    reloadTime: 1.4,
    muzzleVelocity: 315,
    dragCoeff: 0.00065,
    damage: 0.07,
    penetrationMm: 22,
    fireChance: 0.04,
    floodChance: 0,
    dispersionRad: 0.042,
    traverseSpeed: 1.45,
    elevationSpeed: 1.3,
    maxElevation: 0.90,
    barrelLength: 3.0,
    turretScale: 0.30,
  };
  [18, -20].forEach((z, i) => {
    turrets.push(
      { ...pom, id: `kgv-ps${i}`, label: `右40八联砰砰 #${i + 1}`, position: [9.2, 16.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
      { ...pom, id: `kgv-pp${i}`, label: `左40八联砰砰 #${i + 1}`, position: [-9.2, 16.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 }
    );
  });

  return {
    id,
    classId: 'kgv',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'HMS King George V',
    nameCn: '乔治五世号',
    shipClass: '英王乔治五世级战列舰 (1940)',
    year: 1940,
    nation: '英国',
    accentColor: fleetAccent(fleet),
    length: 227.1,
    beam: 31.4,
    freeboard: 9.2,
    draft: 9.9,
    displacementTons: 42200,
    reserveBuoyancyM3: 18200,
    capsizeAngleDeg: 38,
    crewTotal: 1422,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 58,
    maxSpeedKnots: 28.3,
    maxSpeedUnits: 35.6,
    acceleration: 4.7,
    turnRateRad: 0.102,
    rudderShiftTime: 9.0,
    armor: {
      beltMm: 381,
      deckMm: 152,
      citadelBeltMm: 381,
      bowSternMm: 64,
      superstructureMm: 28,
      turretFaceMm: 324,
    },
    turrets,
  };
}

function makeAtlanta(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const dp127 = {
    category: 'main' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 75,
    maxRange: 1360,
    reloadTime: 3.1,
    muzzleVelocity: 395,
    dragCoeff: 0.00035,
    damage: 0.21,
    penetrationMm: 56,
    fireChance: 0.13,
    floodChance: 0.04,
    dispersionRad: 0.022,
    traverseSpeed: 1.25,
    elevationSpeed: 1.15,
    maxElevation: 0.85,
    barrelLength: 5.8,
    turretScale: 0.44,
  };
  // Historic Atlanta AA Cruiser layout: 3 superfiring bow + 3 superfiring stern + 2 wing twin 127mm/38 mounts!
  turrets.push(
    { ...dp127, id: 'atl-1', label: '1号127双联VT', position: [0, 6.8, 54], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...dp127, id: 'atl-2', label: '2号127双联VT', position: [0, 9.2, 42], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...dp127, id: 'atl-3', label: '3号127双联VT', position: [0, 11.4, 30], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...dp127, id: 'atl-4', label: '4号127双联VT', position: [0, 10.6, -28], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
    { ...dp127, id: 'atl-5', label: '5号127双联VT', position: [0, 8.6, -40], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
    { ...dp127, id: 'atl-6', label: '6号127双联VT', position: [0, 6.4, -52], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
    { ...dp127, id: 'atl-ws', label: '右翼127双联VT', position: [6.4, 7.6, -18], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
    { ...dp127, id: 'atl-wp', label: '左翼127双联VT', position: [-6.4, 7.6, -18], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 }
  );

  const torpBase = {
    category: 'torpedo' as const,
    caliberMm: 533,
    barrels: 4,
    shellType: 'TORP' as const,
    minRange: 150,
    maxRange: 1020,
    reloadTime: 28,
    muzzleVelocity: 58,
    dragCoeff: 0,
    damage: 2.2,
    penetrationMm: 999,
    fireChance: 0.04,
    floodChance: 0.94,
    dispersionRad: 0.05,
    traverseSpeed: 0.8,
    elevationSpeed: 0.4,
    maxElevation: 0.1,
    barrelLength: 5.4,
    turretScale: 0.40,
  };
  turrets.push(
    { ...torpBase, id: 'atl-ts', label: '右四联533鱼雷', position: [6.6, 5.4, -4], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.42 },
    { ...torpBase, id: 'atl-tp', label: '左四联533鱼雷', position: [-6.6, 5.4, -4], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.42 }
  );

  return {
    id,
    classId: 'atlanta',
    era: 'WWII',
    category: 'CL',
    categoryCn: '防空轻巡',
    fleet,
    name: 'USS Atlanta',
    nameCn: '亚特兰大号',
    shipClass: '亚特兰大级防空轻巡洋舰 (1941)',
    year: 1941,
    nation: '美国',
    accentColor: fleetAccent(fleet),
    length: 165.1,
    beam: 16.2,
    freeboard: 6.4,
    draft: 6.2,
    displacementTons: 8340,
    reserveBuoyancyM3: 4800,
    capsizeAngleDeg: 34,
    crewTotal: 673,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 28,
    maxSpeedKnots: 32.5,
    maxSpeedUnits: 41.4,
    acceleration: 7.4,
    turnRateRad: 0.165,
    rudderShiftTime: 5.6,
    armor: {
      beltMm: 95,
      deckMm: 32,
      citadelBeltMm: 95,
      bowSternMm: 22,
      superstructureMm: 14,
      turretFaceMm: 32,
    },
    turrets,
  };
}

function makeTone(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 203,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 135,
    maxRange: 1760,
    reloadTime: 9.2,
    muzzleVelocity: 455,
    dragCoeff: 0.00023,
    damage: 0.56,
    penetrationMm: 265,
    fireChance: 0.17,
    floodChance: 0.22,
    dispersionRad: 0.0165,
    traverseSpeed: 0.52,
    elevationSpeed: 0.50,
    maxElevation: 0.62,
    barrelLength: 11.8,
    turretScale: 0.66,
  };
  // Iconic ALL-FORWARD 4-turret heavy cruiser arrangement leaving aft deck for floatplanes!
  turrets.push(
    { ...mainBase, id: 'tn-1', label: '1号203双联', position: [0, 7.6, 68], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'tn-2', label: '2号203背负', position: [0, 10.6, 52], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'tn-3', label: '3号203前中', position: [0, 7.8, 34], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.68 },
    { ...mainBase, id: 'tn-4', label: '4号203前舯', position: [0, 7.8, 18], restYaw: 0, arcHalfWidth: Math.PI * 0.68 }
  );

  const aa127 = {
    category: 'secondary' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 900,
    reloadTime: 3.6,
    muzzleVelocity: 365,
    dragCoeff: 0.00042,
    damage: 0.17,
    penetrationMm: 50,
    fireChance: 0.10,
    floodChance: 0.03,
    dispersionRad: 0.034,
    traverseSpeed: 1.0,
    elevationSpeed: 0.9,
    maxElevation: 0.85,
    barrelLength: 5.5,
    turretScale: 0.36,
  };
  [-8, -28].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `tn-aas${i}`, label: `右127高炮 #${i + 1}`, position: [8.0, 9.6, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...aa127, id: `tn-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-8.0, 9.6, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 }
    );
  });

  const torpBase = {
    category: 'torpedo' as const,
    caliberMm: 610,
    barrels: 3,
    shellType: 'TORP' as const,
    minRange: 150,
    maxRange: 1480,
    reloadTime: 30,
    muzzleVelocity: 62,
    dragCoeff: 0,
    damage: 2.75,
    penetrationMm: 999,
    fireChance: 0.02,
    floodChance: 0.96,
    dispersionRad: 0.03,
    traverseSpeed: 0.75,
    elevationSpeed: 0.4,
    maxElevation: 0.1,
    barrelLength: 6.8,
    turretScale: 0.44,
  };
  turrets.push(
    { ...torpBase, id: 'tn-ts', label: '右610氧气鱼雷', position: [8.2, 6.2, -44], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.40 },
    { ...torpBase, id: 'tn-tp', label: '左610氧气鱼雷', position: [-8.2, 6.2, -44], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.40 }
  );

  return {
    id,
    classId: 'tone',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    fleet,
    name: 'IJN Tone',
    nameCn: '利根号',
    shipClass: '利根级航空重巡洋舰 (1938)',
    year: 1938,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 201.6,
    beam: 19.4,
    freeboard: 6.8,
    draft: 6.2,
    displacementTons: 15200,
    reserveBuoyancyM3: 6400,
    capsizeAngleDeg: 35,
    crewTotal: 874,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 34,
    maxSpeedKnots: 35.0,
    maxSpeedUnits: 44.2,
    acceleration: 7.4,
    turnRateRad: 0.155,
    rudderShiftTime: 6.0,
    armor: {
      beltMm: 145,
      deckMm: 65,
      citadelBeltMm: 145,
      bowSternMm: 30,
      superstructureMm: 16,
      turretFaceMm: 32,
    },
    turrets,
  };
}

function makeMogami(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 203,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 135,
    maxRange: 1750,
    reloadTime: 9.0,
    muzzleVelocity: 455,
    dragCoeff: 0.00023,
    damage: 0.56,
    penetrationMm: 262,
    fireChance: 0.17,
    floodChance: 0.22,
    dispersionRad: 0.0168,
    traverseSpeed: 0.52,
    elevationSpeed: 0.50,
    maxElevation: 0.62,
    barrelLength: 11.6,
    turretScale: 0.64,
  };
  // Historic 5x twin 203mm layout (3 forward, 2 aft)
  turrets.push(
    { ...mainBase, id: 'mg-1', label: '1号203双联', position: [0, 7.6, 66], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'mg-2', label: '2号203背负', position: [0, 10.6, 50], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'mg-3', label: '3号203前中', position: [0, 7.8, 34], restYaw: 0, arcHalfWidth: Math.PI * 0.66 },
    { ...mainBase, id: 'mg-4', label: '4号203后背负', position: [0, 10.0, -44], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'mg-5', label: '5号203艉主炮', position: [0, 7.4, -62], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 }
  );

  const aa127 = {
    category: 'secondary' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 900,
    reloadTime: 3.6,
    muzzleVelocity: 365,
    dragCoeff: 0.00042,
    damage: 0.17,
    penetrationMm: 50,
    fireChance: 0.10,
    floodChance: 0.03,
    dispersionRad: 0.034,
    traverseSpeed: 1.0,
    elevationSpeed: 0.9,
    maxElevation: 0.85,
    barrelLength: 5.5,
    turretScale: 0.36,
  };
  [0, -22].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `mg-aas${i}`, label: `右127高炮 #${i + 1}`, position: [8.2, 9.4, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...aa127, id: `mg-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-8.2, 9.4, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 }
    );
  });

  const torpBase = {
    category: 'torpedo' as const,
    caliberMm: 610,
    barrels: 3,
    shellType: 'TORP' as const,
    minRange: 150,
    maxRange: 1480,
    reloadTime: 30,
    muzzleVelocity: 62,
    dragCoeff: 0,
    damage: 2.75,
    penetrationMm: 999,
    fireChance: 0.02,
    floodChance: 0.96,
    dispersionRad: 0.03,
    traverseSpeed: 0.75,
    elevationSpeed: 0.4,
    maxElevation: 0.1,
    barrelLength: 6.8,
    turretScale: 0.44,
  };
  turrets.push(
    { ...torpBase, id: 'mg-ts', label: '右610氧气鱼雷', position: [8.4, 6.0, -14], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.40 },
    { ...torpBase, id: 'mg-tp', label: '左610氧气鱼雷', position: [-8.4, 6.0, -14], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.40 }
  );

  return {
    id,
    classId: 'mogami',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    fleet,
    name: 'IJN Mogami',
    nameCn: '最上号',
    shipClass: '最上级重巡洋舰 (1935/1942)',
    year: 1942,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 200.6,
    beam: 20.2,
    freeboard: 6.8,
    draft: 5.9,
    displacementTons: 13670,
    reserveBuoyancyM3: 6100,
    capsizeAngleDeg: 34,
    crewTotal: 850,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 33,
    maxSpeedKnots: 35.0,
    maxSpeedUnits: 44.0,
    acceleration: 7.4,
    turnRateRad: 0.155,
    rudderShiftTime: 6.0,
    armor: {
      beltMm: 100,
      deckMm: 60,
      citadelBeltMm: 140,
      bowSternMm: 28,
      superstructureMm: 15,
      turretFaceMm: 30,
    },
    turrets,
  };
}

function makeYukikaze(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...[
      { id: '1', label: '1号127双联', z: 36, y: 6.2, rest: 0, arc: 2.5 },
      { id: '2', label: '2号127背负', z: -28, y: 7.2, rest: Math.PI, arc: 2.55 },
      { id: '3', label: '3号127艉炮', z: -42, y: 5.8, rest: Math.PI, arc: 2.5 },
    ].map((t) => ({
      id: `yk-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 127,
      barrels: 2,
      shellType: 'HE' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 80,
      maxRange: 1280,
      reloadTime: 4.3,
      muzzleVelocity: 400,
      dragCoeff: 0.00033,
      damage: 0.21,
      penetrationMm: 54,
      fireChance: 0.13,
      floodChance: 0.05,
      dispersionRad: 0.025,
      traverseSpeed: 0.98,
      elevationSpeed: 0.95,
      maxElevation: 0.75,
      barrelLength: 5.4,
      turretScale: 0.44,
    })),
    ...[8, -12].map((z, idx) => ({
      id: `yk-torp-${idx + 1}`,
      label: `${idx + 1}号 四联610氧气鱼雷`,
      category: 'torpedo' as const,
      caliberMm: 610,
      barrels: 4,
      shellType: 'TORP' as const,
      position: [0, 5.4, z] as [number, number, number],
      restYaw: idx % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      arcHalfWidth: Math.PI * 0.90,
      minRange: 140,
      maxRange: 1580,
      reloadTime: 28,
      muzzleVelocity: 62,
      dragCoeff: 0,
      damage: 2.80,
      penetrationMm: 999,
      fireChance: 0.02,
      floodChance: 0.97,
      dispersionRad: 0.024,
      traverseSpeed: 0.85,
      elevationSpeed: 0.5,
      maxElevation: 0.1,
      barrelLength: 7.0,
      turretScale: 0.50,
    })),
  ];

  return {
    id,
    classId: 'yukikaze',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    fleet,
    name: 'IJN Yukikaze',
    nameCn: '雪风号',
    shipClass: '阳炎级驱逐舰 (1940)',
    year: 1940,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 118.5,
    beam: 10.8,
    freeboard: 4.6,
    draft: 3.8,
    displacementTons: 2490,
    reserveBuoyancyM3: 1950,
    capsizeAngleDeg: 33,
    crewTotal: 239,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 18,
    maxSpeedKnots: 35.5,
    maxSpeedUnits: 45.2,
    acceleration: 9.4,
    turnRateRad: 0.245,
    rudderShiftTime: 3.8,
    armor: {
      beltMm: 20,
      deckMm: 14,
      citadelBeltMm: 22,
      bowSternMm: 12,
      superstructureMm: 10,
      turretFaceMm: 18,
    },
    turrets,
  };
}

export function createExpandedWWIIShip(
  classId:
    | 'yorktown'
    | 'hornet'
    | 'essex'
    | 'kaga'
    | 'hiryu'
    | 'soryu'
    | 'shokaku'
    | 'kgv'
    | 'atlanta'
    | 'tone'
    | 'mogami'
    | 'yukikaze',
  id: string,
  fleet: FleetSide
): ShipConfig {
  switch (classId) {
    case 'yorktown':
      return makeYorktownClass(id, fleet, 'yorktown', 'USS Yorktown', '约克城号航母', '约克城级航空母舰 (1937/1942)', 1942);
    case 'hornet':
      return makeYorktownClass(id, fleet, 'hornet', 'USS Hornet', '大黄蜂号航母', '约克城级航空母舰 (1941/1942)', 1942);
    case 'essex':
      return makeEssex(id, fleet);
    case 'kaga':
      return makeKaga(id, fleet);
    case 'hiryu':
      return makeHiryuSoryu(id, fleet, 'hiryu', 'IJN Hiryu', '飞龙号航母', '飞龙级中型航空母舰 (1939)', 1939, 34.3, 20250);
    case 'soryu':
      return makeHiryuSoryu(id, fleet, 'soryu', 'IJN Soryu', '苍龙号航母', '苍龙级中型航空母舰 (1937)', 1937, 34.5, 19500);
    case 'shokaku':
      return makeShokaku(id, fleet);
    case 'kgv':
      return makeKingGeorgeV(id, fleet);
    case 'atlanta':
      return makeAtlanta(id, fleet);
    case 'tone':
      return makeTone(id, fleet);
    case 'mogami':
      return makeMogami(id, fleet);
    case 'yukikaze':
      return makeYukikaze(id, fleet);
  }
}
