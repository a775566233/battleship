import { FleetSide, ShipCategory, ShipClassId, ShipConfig, ShipCustomOverride, ShipEra, TurretSpec } from '../types';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from './battleConfig';
import { createExpandedWWIIShip, EXPANDED_WWII_CATALOG } from './wwiiExpandedShips';
import { getAircraftModel } from './aircraft';

export interface ShipCatalogMeta {
  classId: ShipClassId;
  era: ShipEra;
  category: ShipCategory;
  categoryCn: string;
  name: string;
  nameCn: string;
  shipClass: string;
  nation: string;
  year: number;
  summary: string;
}

export const SHIP_CATALOG: ShipCatalogMeta[] = [
  // ===== WWI ERA =====
  {
    classId: 'dreadnought',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战无畏舰',
    name: 'HMS Dreadnought',
    nameCn: '无畏号',
    shipClass: '无畏级战列舰 (1906)',
    nation: '英国',
    year: 1906,
    summary: '5×2 305mm(含双翼炮塔) · 21节 · 全重炮时代开山鼻祖',
  },
  {
    classId: 'derfflinger',
    era: 'WWI',
    category: 'BC',
    categoryCn: '一战战巡',
    name: 'SMS Derfflinger',
    nameCn: '德夫林格尔号',
    shipClass: '德夫林格尔级战列巡洋舰 (1914)',
    nation: '德国',
    year: 1914,
    summary: '4×2 305mm背负主炮 · 300mm厚带甲 · 日德兰海战“铁狗”',
  },
  {
    classId: 'warspite',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战超无畏',
    name: 'HMS Warspite',
    nameCn: '厌战号',
    shipClass: '伊丽莎白女王级战列舰 (1915)',
    nation: '英国',
    year: 1915,
    summary: '4×2 381mm巨炮 · 330mm厚甲 · 24节高速超无畏舰',
  },
  {
    classId: 'iron_duke',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战超无畏',
    name: 'HMS Iron Duke',
    nameCn: '铁公爵号',
    shipClass: '铁公爵级战列舰 (1914)',
    nation: '英国',
    year: 1914,
    summary: '5×2 343mm主炮 · 日德兰海战大舰队旗舰 · 152mm廓炮副炮群',
  },
  {
    classId: 'emden',
    era: 'WWI',
    category: 'CL',
    categoryCn: '一战轻巡',
    name: 'SMS Emden',
    nameCn: '埃姆登号',
    shipClass: '德累斯顿级防护轻巡洋舰 (1909)',
    nation: '德国',
    year: 1909,
    summary: '三烟囱经典构型 · 10×105mm速射炮 + 450mm鱼雷 · 24节',
  },
  {
    classId: 'v25',
    era: 'WWI',
    category: 'DD',
    categoryCn: '一战驱逐舰',
    name: 'SMS V-25',
    nameCn: 'V-25 驱逐舰',
    shipClass: 'V-25级大型鱼雷艇/驱逐舰 (1914)',
    nation: '德国',
    year: 1914,
    summary: '2×三联500mm鱼雷 · 3×88mm炮 · 33.5节公海舰队尖刀',
  },
  // ===== WWII / INTERWAR ERA =====
  {
    classId: 'bismarck',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'KMS Bismarck',
    nameCn: '俾斯麦号',
    shipClass: '俾斯麦级战列舰 (1940)',
    nation: '德国',
    year: 1940,
    summary: '4×2 380mm主炮 · 穹甲强防护 · 强力150/105mm副炮',
  },
  {
    classId: 'hood',
    era: 'WWII',
    category: 'BC',
    categoryCn: '战列巡洋舰',
    name: 'HMS Hood',
    nameCn: '胡德号',
    shipClass: '海军上将级战列巡洋舰 (1920/1941)',
    nation: '英国',
    year: 1920,
    summary: '4×2 381mm主炮 · 31.5节高速 · 水平甲板较薄',
  },
  {
    classId: 'yamato',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'IJN Yamato',
    nameCn: '大和号',
    shipClass: '大和级超级战列舰 (1941)',
    nation: '日本',
    year: 1941,
    summary: '3×3 460mm巨炮 · 410mm厚甲 · 72,800吨超级巨舰',
  },
  {
    classId: 'iowa',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'USS Iowa',
    nameCn: '衣阿华号',
    shipClass: '衣阿华级高速战列舰 (1943)',
    nation: '美国',
    year: 1943,
    summary: '3×3 406mm高精度主炮 · 33节高速 · 10×2 127mm副炮',
  },
  {
    classId: 'scharnhorst',
    era: 'WWII',
    category: 'BC',
    categoryCn: '战列巡洋舰',
    name: 'KMS Scharnhorst',
    nameCn: '沙恩霍斯特号',
    shipClass: '沙恩霍斯特级战列巡洋舰 (1939)',
    nation: '德国',
    year: 1939,
    summary: '3×3 283mm速射主炮 · 350mm重甲 · 31.5节高速',
  },
  {
    classId: 'prinz_eugen',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    name: 'KMS Prinz Eugen',
    nameCn: '欧根亲王号',
    shipClass: '希佩尔海军上将级重巡洋舰 (1940)',
    nation: '德国',
    year: 1940,
    summary: '4×2 203mm速射主炮 · 32节机动 · 6×2 105mm副炮',
  },
  {
    classId: 'fletcher',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    name: 'USS Fletcher',
    nameCn: '弗莱彻号',
    shipClass: '弗莱彻级驱逐舰 (1942)',
    nation: '美国',
    year: 1942,
    summary: '5×1 127mm速射炮 · 2×533mm鱼雷发射管 · 36.5节',
  },
  {
    classId: 's100',
    era: 'WWII',
    category: 'TB',
    categoryCn: '鱼雷艇',
    name: 'KMS S-100',
    nameCn: 'S-100 鱼雷艇',
    shipClass: 'S-100级高速鱼雷艇 (1943)',
    nation: '德国',
    year: 1943,
    summary: '2×533mm致命鱼雷 · 43节极速小目标 · 37mm近防炮',
  },
  {
    classId: 'enterprise',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    name: 'USS Enterprise',
    nameCn: '企业号航母',
    shipClass: '约克城级航空母舰 (1938/1942)',
    nation: '美国',
    year: 1938,
    summary: 'SBD俯冲轰炸机+复仇者鱼雷机(48+24架 · 8机大编队) · 32.5节 · VT防空网',
  },
  {
    classId: 'akagi',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    name: 'IJN Akagi',
    nameCn: '赤城号航母',
    shipClass: '赤城级航空母舰 (1927/1938)',
    nation: '日本',
    year: 1927,
    summary: '九九舰爆+九七舰攻(48+21架 · 9机中队) · 左舷舰岛+下弯烟囱 · 200mm副炮廓',
  },
  {
    classId: 'vittorio_veneto',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'RN Vittorio Veneto',
    nameCn: '维内托号',
    shipClass: '利托里奥级战列舰 (1940)',
    nation: '意大利',
    year: 1940,
    summary: '3×3 381mm高初速重炮 · 350mm主装 · 30节高速地中海旗舰',
  },
  {
    classId: 'richelieu',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    name: 'MN Richelieu',
    nameCn: '黎塞留号',
    shipClass: '黎塞留级战列舰 (1940)',
    nation: '法国',
    year: 1940,
    summary: '2×4 380mm全前置四联装主炮 · 32节高速 · 330mm倾斜主甲',
  },
  {
    classId: 'kongo',
    era: 'WWII',
    category: 'BC',
    categoryCn: '高速战列舰',
    name: 'IJN Kongo',
    nameCn: '金刚号',
    shipClass: '金刚级高速战列巡洋舰 (1913/1941)',
    nation: '日本',
    year: 1941,
    summary: '4×2 356mm主炮 · 经典违章塔桥 · 30.5节高速突击舰',
  },
  {
    classId: 'helena',
    era: 'WWII',
    category: 'CL',
    categoryCn: '轻巡洋舰',
    name: 'USS Helena',
    nameCn: '海伦娜号',
    shipClass: '圣路易斯级轻巡洋舰 (1939)',
    nation: '美国',
    year: 1939,
    summary: '5×3 152mm 15门速射主炮 + VT防空副炮 · 护滩与对岸炮击杀手',
  },
  {
    classId: 'shimakaze',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    name: 'IJN Shimakaze',
    nameCn: '岛风号',
    shipClass: '岛风级超高速驱逐舰 (1943)',
    nation: '日本',
    year: 1943,
    summary: '40.9节极速 · 3×5 15管610mm氧气鱼雷齐射 · 3×2 127mm炮',
  },
  {
    classId: 'illustrious',
    era: 'WWII',
    category: 'CV',
    categoryCn: '装甲航母',
    name: 'HMS Illustrious',
    nameCn: '光辉号航母',
    shipClass: '光辉级装甲飞行甲板航母 (1940)',
    nation: '英国',
    year: 1940,
    summary: '76mm装甲飞行甲板抗炸力极强 · 6机中队(30+18架) 海火/梭鱼/剑鱼',
  },
  ...EXPANDED_WWII_CATALOG,
];

// =========================================================================
// WWI HISTORICAL WARSHIPS
// =========================================================================

function makeDreadnought(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 305,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 160,
    maxRange: 1750,
    reloadTime: 15.0,
    muzzleVelocity: 410,
    dragCoeff: 0.00022,
    damage: 0.78,
    penetrationMm: 380,
    fireChance: 0.16,
    floodChance: 0.34,
    dispersionRad: 0.0215, // Early optical fire control
    traverseSpeed: 0.28,
    elevationSpeed: 0.28,
    maxElevation: 0.45,
    barrelLength: 13.8,
    turretScale: 0.84,
  };
  // Historic 5-turret Dreadnought layout: A forward, P/Q wing turrets, X mid-aft, Y stern!
  turrets.push(
    { ...mainBase, id: 'dr-a', label: 'A炮塔(305)', position: [0, 9.6, 48], restYaw: 0, arcHalfWidth: Math.PI * 0.74 },
    { ...mainBase, id: 'dr-p', label: 'P左翼(305)', position: [-9.2, 8.6, 12], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    { ...mainBase, id: 'dr-q', label: 'Q右翼(305)', position: [9.2, 8.6, 12], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    { ...mainBase, id: 'dr-x', label: 'X舯后(305)', position: [0, 8.4, -26], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.68 },
    { ...mainBase, id: 'dr-y', label: 'Y舰尾(305)', position: [0, 8.2, -52], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.74 },
  );

  // Quick-firing 76mm (12-pdr) anti-torpedo-boat secondary mounts
  const qfBase = {
    category: 'light' as const,
    caliberMm: 76,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 70,
    maxRange: 660,
    reloadTime: 2.6,
    muzzleVelocity: 335,
    dragCoeff: 0.00055,
    damage: 0.10,
    penetrationMm: 30,
    fireChance: 0.06,
    floodChance: 0.01,
    dispersionRad: 0.036,
    traverseSpeed: 1.3,
    elevationSpeed: 1.0,
    maxElevation: 0.6,
    barrelLength: 3.6,
    turretScale: 0.26,
  };
  [30, -6, -38].forEach((z, i) => {
    turrets.push(
      { ...qfBase, id: `dr-s${i}`, label: `右76mm #${i + 1}`, position: [9.8, 9.6, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...qfBase, id: `dr-p${i}`, label: `左76mm #${i + 1}`, position: [-9.8, 9.6, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    );
  });

  return {
    id: instanceId,
    classId: 'dreadnought',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战无畏舰',
    fleet,
    name: 'HMS Dreadnought',
    nameCn: '无畏号',
    shipClass: '无畏级战列舰 (1906)',
    year: 1906,
    nation: '英国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 160.6,
    beam: 25.0,
    freeboard: 7.4,
    draft: 8.1,
    displacementTons: 18400,
    reserveBuoyancyM3: 10200,
    capsizeAngleDeg: 35,
    crewTotal: 773,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 36,
    maxSpeedKnots: 21.0,
    maxSpeedUnits: 26.8,
    acceleration: 3.8,
    turnRateRad: 0.105,
    rudderShiftTime: 8.8,
    armor: {
      beltMm: 279,
      deckMm: 76,
      citadelBeltMm: 279,
      bowSternMm: 51,
      superstructureMm: 20,
      turretFaceMm: 279,
    },
    turrets,
  };
}

function makeDerfflinger(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 305,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 170,
    maxRange: 1950,
    reloadTime: 13.8,
    muzzleVelocity: 435,
    dragCoeff: 0.00020,
    damage: 0.84,
    penetrationMm: 430,
    fireChance: 0.15,
    floodChance: 0.36,
    dispersionRad: 0.0188,
    traverseSpeed: 0.32,
    elevationSpeed: 0.30,
    maxElevation: 0.48,
    barrelLength: 15.4,
    turretScale: 0.88,
  };
  turrets.push(
    { ...mainBase, id: 'df-a', label: 'A炮塔(305)', position: [0, 9.2, 62], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'df-b', label: 'B炮塔(305)', position: [0, 12.6, 40], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'df-c', label: 'C炮塔(305)', position: [0, 11.4, -38], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'df-d', label: 'D炮塔(305)', position: [0, 8.2, -62], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
  );

  // 150mm casemate battery along hull sides (6 port, 6 starboard -> 4 pairs modeled)
  const casemateBase = {
    category: 'secondary' as const,
    caliberMm: 150,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 100,
    maxRange: 1050,
    reloadTime: 5.5,
    muzzleVelocity: 385,
    dragCoeff: 0.00034,
    damage: 0.28,
    penetrationMm: 88,
    fireChance: 0.12,
    floodChance: 0.05,
    dispersionRad: 0.030,
    traverseSpeed: 0.70,
    elevationSpeed: 0.50,
    maxElevation: 0.45,
    barrelLength: 6.8,
    turretScale: 0.38,
  };
  [24, 8, -8, -22].forEach((z, i) => {
    turrets.push(
      { ...casemateBase, id: `df-s${i}`, label: `右廓150 #${i + 1}`, position: [12.8, 7.6, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
      { ...casemateBase, id: `df-p${i}`, label: `左廓150 #${i + 1}`, position: [-12.8, 7.6, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
    );
  });

  return {
    id: instanceId,
    classId: 'derfflinger',
    era: 'WWI',
    category: 'BC',
    categoryCn: '一战战巡',
    fleet,
    name: 'SMS Derfflinger',
    nameCn: '德夫林格尔号',
    shipClass: '德夫林格尔级战列巡洋舰 (1914)',
    year: 1914,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 210.4,
    beam: 29.0,
    freeboard: 8.2,
    draft: 9.2,
    displacementTons: 26600,
    reserveBuoyancyM3: 13800,
    capsizeAngleDeg: 37,
    crewTotal: 1112,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 46,
    maxSpeedKnots: 26.5,
    maxSpeedUnits: 33.4,
    acceleration: 4.5,
    turnRateRad: 0.098,
    rudderShiftTime: 9.2,
    armor: {
      beltMm: 300,
      deckMm: 80,
      citadelBeltMm: 310,
      bowSternMm: 50,
      superstructureMm: 22,
      turretFaceMm: 270,
    },
    turrets,
  };
}

function makeWarspite(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 381,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 170,
    maxRange: 2050,
    reloadTime: 15.2,
    muzzleVelocity: 425,
    dragCoeff: 0.00020,
    damage: 1.02,
    penetrationMm: 485,
    fireChance: 0.17,
    floodChance: 0.42,
    dispersionRad: 0.0178,
    traverseSpeed: 0.30,
    elevationSpeed: 0.30,
    maxElevation: 0.48,
    barrelLength: 16.5,
    turretScale: 0.94,
  };
  turrets.push(
    { ...mainBase, id: 'ws-a', label: 'A炮塔(381)', position: [0, 9.6, 56], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'ws-b', label: 'B炮塔(381)', position: [0, 13.2, 36], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'ws-x', label: 'X炮塔(381)', position: [0, 12.4, -38], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'ws-y', label: 'Y炮塔(381)', position: [0, 8.8, -58], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
  );

  // 152mm (6-inch) WWI casemate secondary battery
  const casemateBase = {
    category: 'secondary' as const,
    caliberMm: 152,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 100,
    maxRange: 1020,
    reloadTime: 5.8,
    muzzleVelocity: 380,
    dragCoeff: 0.00034,
    damage: 0.28,
    penetrationMm: 86,
    fireChance: 0.12,
    floodChance: 0.05,
    dispersionRad: 0.031,
    traverseSpeed: 0.65,
    elevationSpeed: 0.50,
    maxElevation: 0.45,
    barrelLength: 6.6,
    turretScale: 0.38,
  };
  [22, 6, -10, -24].forEach((z, i) => {
    turrets.push(
      { ...casemateBase, id: `ws-s${i}`, label: `右廓152 #${i + 1}`, position: [12.4, 7.6, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
      { ...casemateBase, id: `ws-p${i}`, label: `左廓152 #${i + 1}`, position: [-12.4, 7.6, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
    );
  });

  return {
    id: instanceId,
    classId: 'warspite',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战超无畏',
    fleet,
    name: 'HMS Warspite',
    nameCn: '厌战号',
    shipClass: '伊丽莎白女王级战列舰 (1915)',
    year: 1915,
    nation: '英国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 196.8,
    beam: 27.6,
    freeboard: 8.6,
    draft: 9.4,
    displacementTons: 33000,
    reserveBuoyancyM3: 15400,
    capsizeAngleDeg: 37,
    crewTotal: 1184,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 48,
    maxSpeedKnots: 24.0,
    maxSpeedUnits: 30.4,
    acceleration: 4.3,
    turnRateRad: 0.112, // Famous tight turning circle!
    rudderShiftTime: 8.2,
    armor: {
      beltMm: 330,
      deckMm: 95,
      citadelBeltMm: 330,
      bowSternMm: 55,
      superstructureMm: 22,
      turretFaceMm: 330,
    },
    turrets,
  };
}

function makeEmden(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const gunBase = {
    category: 'main' as const,
    caliberMm: 105,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 1220,
    reloadTime: 3.8,
    muzzleVelocity: 380,
    dragCoeff: 0.00042,
    damage: 0.18,
    penetrationMm: 48,
    fireChance: 0.11,
    floodChance: 0.04,
    dispersionRad: 0.025,
    traverseSpeed: 1.0,
    elevationSpeed: 0.85,
    maxElevation: 0.62,
    barrelLength: 4.8,
    turretScale: 0.34,
  };
  // Fore, aft, and broadside waist 105mm shielded guns
  turrets.push(
    { ...gunBase, id: 'em-f', label: '舰首105', position: [0, 6.2, 42], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...gunBase, id: 'em-a', label: '舰尾105', position: [0, 5.2, -44], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
  );
  [22, 0, -22].forEach((z, i) => {
    turrets.push(
      { ...gunBase, id: `em-s${i}`, label: `右105 #${i + 1}`, position: [5.8, 5.4, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...gunBase, id: `em-p${i}`, label: `左105 #${i + 1}`, position: [-5.8, 5.4, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    );
  });

  // 450mm broadside submerged-style torpedo tubes
  turrets.push(
    {
      id: 'em-ts',
      label: '右450鱼雷',
      category: 'torpedo',
      caliberMm: 450,
      barrels: 1,
      shellType: 'TORP',
      position: [5.5, 4.0, -8],
      restYaw: Math.PI / 2,
      arcHalfWidth: Math.PI * 0.40,
      minRange: 140,
      maxRange: 780,
      reloadTime: 28,
      muzzleVelocity: 50,
      dragCoeff: 0,
      damage: 1.55,
      penetrationMm: 999,
      fireChance: 0.04,
      floodChance: 0.90,
      dispersionRad: 0.05,
      traverseSpeed: 0.6,
      elevationSpeed: 0.4,
      maxElevation: 0.1,
      barrelLength: 4.0,
      turretScale: 0.32,
    },
    {
      id: 'em-tp',
      label: '左450鱼雷',
      category: 'torpedo',
      caliberMm: 450,
      barrels: 1,
      shellType: 'TORP',
      position: [-5.5, 4.0, -8],
      restYaw: -Math.PI / 2,
      arcHalfWidth: Math.PI * 0.40,
      minRange: 140,
      maxRange: 780,
      reloadTime: 28,
      muzzleVelocity: 50,
      dragCoeff: 0,
      damage: 1.55,
      penetrationMm: 999,
      fireChance: 0.04,
      floodChance: 0.90,
      dispersionRad: 0.05,
      traverseSpeed: 0.6,
      elevationSpeed: 0.4,
      maxElevation: 0.1,
      barrelLength: 4.0,
      turretScale: 0.32,
    },
  );

  return {
    id: instanceId,
    classId: 'emden',
    era: 'WWI',
    category: 'CL',
    categoryCn: '一战轻巡',
    fleet,
    name: 'SMS Emden',
    nameCn: '埃姆登号',
    shipClass: '德累斯顿级防护轻巡洋舰 (1909)',
    year: 1909,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 118.3,
    beam: 13.5,
    freeboard: 5.0,
    draft: 5.3,
    displacementTons: 3664,
    reserveBuoyancyM3: 2400,
    capsizeAngleDeg: 34,
    crewTotal: 361,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 20,
    maxSpeedKnots: 24.0,
    maxSpeedUnits: 31.0,
    acceleration: 7.2,
    turnRateRad: 0.185,
    rudderShiftTime: 5.0,
    armor: {
      beltMm: 35,
      deckMm: 50, // Protective deck cruiser!
      citadelBeltMm: 45,
      bowSternMm: 16,
      superstructureMm: 12,
      turretFaceMm: 30,
    },
    turrets,
  };
}

function makeV25(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    {
      id: 'v25-g1',
      label: '舰首88炮',
      category: 'main',
      caliberMm: 88,
      barrels: 1,
      shellType: 'HE',
      position: [0, 4.2, 26],
      restYaw: 0,
      arcHalfWidth: Math.PI * 0.78,
      minRange: 60,
      maxRange: 960,
      reloadTime: 3.1,
      muzzleVelocity: 355,
      dragCoeff: 0.00048,
      damage: 0.13,
      penetrationMm: 36,
      fireChance: 0.08,
      floodChance: 0.02,
      dispersionRad: 0.028,
      traverseSpeed: 1.3,
      elevationSpeed: 1.0,
      maxElevation: 0.65,
      barrelLength: 4.2,
      turretScale: 0.30,
    },
    {
      id: 'v25-g2',
      label: '舯部88炮',
      category: 'main',
      caliberMm: 88,
      barrels: 1,
      shellType: 'HE',
      position: [0, 3.8, -6],
      restYaw: Math.PI,
      arcHalfWidth: Math.PI * 0.85,
      minRange: 60,
      maxRange: 960,
      reloadTime: 3.1,
      muzzleVelocity: 355,
      dragCoeff: 0.00048,
      damage: 0.13,
      penetrationMm: 36,
      fireChance: 0.08,
      floodChance: 0.02,
      dispersionRad: 0.028,
      traverseSpeed: 1.3,
      elevationSpeed: 1.0,
      maxElevation: 0.65,
      barrelLength: 4.2,
      turretScale: 0.30,
    },
    {
      id: 'v25-g3',
      label: '舰尾88炮',
      category: 'main',
      caliberMm: 88,
      barrels: 1,
      shellType: 'HE',
      position: [0, 3.6, -28],
      restYaw: Math.PI,
      arcHalfWidth: Math.PI * 0.78,
      minRange: 60,
      maxRange: 960,
      reloadTime: 3.1,
      muzzleVelocity: 355,
      dragCoeff: 0.00048,
      damage: 0.13,
      penetrationMm: 36,
      fireChance: 0.08,
      floodChance: 0.02,
      dispersionRad: 0.028,
      traverseSpeed: 1.3,
      elevationSpeed: 1.0,
      maxElevation: 0.65,
      barrelLength: 4.2,
      turretScale: 0.30,
    },
    {
      id: 'v25-t1',
      label: '前500鱼雷管',
      category: 'torpedo',
      caliberMm: 500,
      barrels: 2,
      shellType: 'TORP',
      position: [0, 3.6, 8],
      restYaw: Math.PI / 2,
      arcHalfWidth: Math.PI * 0.85,
      minRange: 140,
      maxRange: 840,
      reloadTime: 25,
      muzzleVelocity: 52,
      dragCoeff: 0,
      damage: 1.85,
      penetrationMm: 999,
      fireChance: 0.04,
      floodChance: 0.92,
      dispersionRad: 0.055,
      traverseSpeed: 0.9,
      elevationSpeed: 0.4,
      maxElevation: 0.1,
      barrelLength: 4.5,
      turretScale: 0.34,
    },
    {
      id: 'v25-t2',
      label: '后500鱼雷管',
      category: 'torpedo',
      caliberMm: 500,
      barrels: 2,
      shellType: 'TORP',
      position: [0, 3.6, -18],
      restYaw: -Math.PI / 2,
      arcHalfWidth: Math.PI * 0.85,
      minRange: 140,
      maxRange: 840,
      reloadTime: 25,
      muzzleVelocity: 52,
      dragCoeff: 0,
      damage: 1.85,
      penetrationMm: 999,
      fireChance: 0.04,
      floodChance: 0.92,
      dispersionRad: 0.055,
      traverseSpeed: 0.9,
      elevationSpeed: 0.4,
      maxElevation: 0.1,
      barrelLength: 4.5,
      turretScale: 0.34,
    },
  ];

  return {
    id: instanceId,
    classId: 'v25',
    era: 'WWI',
    category: 'DD',
    categoryCn: '一战驱逐舰',
    fleet,
    name: 'SMS V-25',
    nameCn: 'V-25 驱逐舰',
    shipClass: 'V-25级驱逐舰 (1914)',
    year: 1914,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 84,
    beam: 8.8,
    freeboard: 3.3,
    draft: 3.2,
    displacementTons: 970,
    reserveBuoyancyM3: 920,
    capsizeAngleDeg: 33,
    crewTotal: 87,
    dcTeamCapacity: 2,
    pumpRateM3PerSec: 12,
    maxSpeedKnots: 33.5,
    maxSpeedUnits: 43.0,
    acceleration: 10.5,
    turnRateRad: 0.28,
    rudderShiftTime: 2.9,
    armor: {
      beltMm: 14,
      deckMm: 10,
      citadelBeltMm: 14,
      bowSternMm: 10,
      superstructureMm: 8,
      turretFaceMm: 12,
    },
    turrets,
  };
}

// =========================================================================
// WWII HISTORICAL WARSHIPS
// =========================================================================

function makeBismarck(instanceId: string, fleet: FleetSide, cfg: BattleConfig): ShipConfig {
  const bal = cfg.ships.bismarck;
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 380,
    barrels: 2,
    shellType: 'AP' as const,
    ...bal.weapons.main,
    elevationSpeed: 0.35,
    maxElevation: 0.56,
    barrelLength: 19.5,
    turretScale: 1.0,
  };
  turrets.push(
    { ...mainBase, id: 'a', label: 'A炮塔(380)', position: [0, 11.2, 68], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'b', label: 'B炮塔(380)', position: [0, 15.2, 46], restYaw: 0, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'c', label: 'C炮塔(380)', position: [0, 14.5, -52], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'd', label: 'D炮塔(380)', position: [0, 10.6, -74], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 150,
    barrels: 2,
    shellType: 'HE' as const,
    ...bal.weapons.secondary,
    elevationSpeed: 0.55,
    maxElevation: 0.65,
    barrelLength: 8.2,
    turretScale: 0.55,
  };
  [26, 2, -24].forEach((z, i) => {
    turrets.push(
      { ...secBase, id: `s${i + 1}`, label: `右150 #${i + 1}`, position: [13.2, 11.5, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.42 },
      { ...secBase, id: `p${i + 1}`, label: `左150 #${i + 1}`, position: [-13.2, 11.5, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.42 },
    );
  });

  const lightBase = {
    category: 'light' as const,
    caliberMm: 105,
    barrels: 2,
    shellType: 'HE' as const,
    ...bal.weapons.light,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 5.5,
    turretScale: 0.36,
  };
  [34, 15, -10, -34].forEach((z, i) => {
    turrets.push(
      { ...lightBase, id: `ls${i + 1}`, label: `右105 #${i + 1}`, position: [10.4, 15.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.46 },
      { ...lightBase, id: `lp${i + 1}`, label: `左105 #${i + 1}`, position: [-10.4, 15.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.46 },
    );
  });

  return {
    id: instanceId,
    classId: 'bismarck',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'KMS Bismarck',
    nameCn: '俾斯麦号',
    shipClass: '俾斯麦级战列舰 (1940)',
    year: 1940,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 251,
    beam: 36,
    freeboard: 9.8,
    draft: 9.3,
    displacementTons: 50300,
    reserveBuoyancyM3: bal.reserveBuoyancyM3,
    capsizeAngleDeg: bal.capsizeAngleDeg,
    crewTotal: bal.crewTotal,
    dcTeamCapacity: bal.dcTeamCapacity,
    pumpRateM3PerSec: bal.pumpRateM3PerSec,
    maxSpeedKnots: bal.maxSpeedKnots,
    maxSpeedUnits: bal.maxSpeedUnits,
    acceleration: bal.acceleration,
    turnRateRad: bal.turnRateRad,
    rudderShiftTime: bal.rudderShiftTime,
    armor: { ...bal.armor },
    turrets,
  };
}

function makeHood(instanceId: string, fleet: FleetSide, cfg: BattleConfig): ShipConfig {
  const bal = cfg.ships.hood;
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 381,
    barrels: 2,
    shellType: 'AP' as const,
    ...bal.weapons.main,
    elevationSpeed: 0.34,
    maxElevation: 0.54,
    barrelLength: 18.8,
    turretScale: 0.98,
  };
  turrets.push(
    { ...mainBase, id: 'a', label: 'A炮塔(381)', position: [0, 10.6, 74], restYaw: 0, arcHalfWidth: Math.PI * 0.79 },
    { ...mainBase, id: 'b', label: 'B炮塔(381)', position: [0, 14.6, 51], restYaw: 0, arcHalfWidth: Math.PI * 0.81 },
    { ...mainBase, id: 'x', label: 'X炮塔(381)', position: [0, 13.0, -56], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.81 },
    { ...mainBase, id: 'y', label: 'Y炮塔(381)', position: [0, 9.2, -79], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.79 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 102,
    barrels: 2,
    shellType: 'HE' as const,
    ...bal.weapons.secondary,
    elevationSpeed: 0.75,
    maxElevation: 0.82,
    barrelLength: 5.8,
    turretScale: 0.42,
  };
  [24, 0, -26].forEach((z, i) => {
    turrets.push(
      { ...secBase, id: `s${i + 1}`, label: `右102 #${i + 1}`, position: [11.6, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...secBase, id: `p${i + 1}`, label: `左102 #${i + 1}`, position: [-11.6, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    );
  });
  turrets.push({ ...secBase, id: 'saft', label: '尾102', position: [0, 15.2, -39], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.72 });

  const pomBase = {
    category: 'light' as const,
    caliberMm: 40,
    barrels: 4,
    shellType: 'HE' as const,
    ...bal.weapons.light,
    elevationSpeed: 1.2,
    maxElevation: 0.9,
    barrelLength: 3.1,
    turretScale: 0.30,
  };
  turrets.push(
    { ...pomBase, id: 'ps', label: '右40砰砰炮', position: [9.5, 16.0, 12], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
    { ...pomBase, id: 'pp', label: '左40砰砰炮', position: [-9.5, 16.0, 12], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
    { ...pomBase, id: 'pa', label: '中后40砰砰炮', position: [0, 16.8, -18], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.75 },
  );

  return {
    id: instanceId,
    classId: 'hood',
    era: 'WWII',
    category: 'BC',
    categoryCn: '战列巡洋舰',
    fleet,
    name: 'HMS Hood',
    nameCn: '胡德号',
    shipClass: '海军上将级战列巡洋舰 (1920/1941)',
    year: 1920,
    nation: '英国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 262.3,
    beam: 31.8,
    freeboard: 9.0,
    draft: 8.8,
    displacementTons: 47400,
    reserveBuoyancyM3: bal.reserveBuoyancyM3,
    capsizeAngleDeg: bal.capsizeAngleDeg,
    crewTotal: bal.crewTotal,
    dcTeamCapacity: bal.dcTeamCapacity,
    pumpRateM3PerSec: bal.pumpRateM3PerSec,
    maxSpeedKnots: bal.maxSpeedKnots,
    maxSpeedUnits: bal.maxSpeedUnits,
    acceleration: bal.acceleration,
    turnRateRad: bal.turnRateRad,
    rudderShiftTime: bal.rudderShiftTime,
    armor: { ...bal.armor },
    turrets,
  };
}

function makeYamato(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 460,
    barrels: 3,
    shellType: 'AP' as const,
    minRange: 200,
    maxRange: 2450,
    reloadTime: 16.8,
    muzzleVelocity: 455,
    dragCoeff: 0.00016,
    damage: 1.38,
    penetrationMm: 640,
    fireChance: 0.22,
    floodChance: 0.52,
    dispersionRad: 0.0168,
    traverseSpeed: 0.28,
    elevationSpeed: 0.30,
    maxElevation: 0.58,
    barrelLength: 21.5,
    turretScale: 1.15,
  };
  turrets.push(
    { ...mainBase, id: 'y1', label: '一号460三联', position: [0, 11.4, 72], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'y2', label: '二号460三联', position: [0, 15.8, 46], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'y3', label: '三号460三联', position: [0, 12.2, -64], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 155,
    barrels: 3,
    shellType: 'HE' as const,
    minRange: 120,
    maxRange: 1220,
    reloadTime: 7.2,
    muzzleVelocity: 405,
    dragCoeff: 0.00030,
    damage: 0.35,
    penetrationMm: 95,
    fireChance: 0.14,
    floodChance: 0.08,
    dispersionRad: 0.026,
    traverseSpeed: 0.55,
    elevationSpeed: 0.55,
    maxElevation: 0.65,
    barrelLength: 8.8,
    turretScale: 0.62,
  };
  turrets.push(
    { ...secBase, id: 'ys1', label: '前155三联', position: [0, 19.2, 26], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...secBase, id: 'ys2', label: '后155三联', position: [0, 16.5, -40], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
  );

  const dpBase = {
    category: 'light' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 90,
    maxRange: 840,
    reloadTime: 3.6,
    muzzleVelocity: 350,
    dragCoeff: 0.00046,
    damage: 0.17,
    penetrationMm: 52,
    fireChance: 0.10,
    floodChance: 0.02,
    dispersionRad: 0.034,
    traverseSpeed: 0.95,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 6.2,
    turretScale: 0.38,
  };
  [18, -2, -22].forEach((z, i) => {
    turrets.push(
      { ...dpBase, id: `ydps${i}`, label: `右127 #${i + 1}`, position: [14.5, 14.5, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...dpBase, id: `ydpp${i}`, label: `左127 #${i + 1}`, position: [-14.5, 14.5, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
    );
  });

  return {
    id: instanceId,
    classId: 'yamato',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'IJN Yamato',
    nameCn: '大和号',
    shipClass: '大和级超级战列舰 (1941)',
    year: 1941,
    nation: '日本',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 263,
    beam: 38.9,
    freeboard: 10.2,
    draft: 10.4,
    displacementTons: 72800,
    reserveBuoyancyM3: 23500,
    capsizeAngleDeg: 40,
    crewTotal: 2500,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 68,
    maxSpeedKnots: 27.0,
    maxSpeedUnits: 33.8,
    acceleration: 4.1,
    turnRateRad: 0.082,
    rudderShiftTime: 11.0,
    armor: {
      beltMm: 410,
      deckMm: 200,
      citadelBeltMm: 420,
      bowSternMm: 70,
      superstructureMm: 30,
      turretFaceMm: 650,
    },
    turrets,
  };
}

function makeIowa(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 406,
    barrels: 3,
    shellType: 'AP' as const,
    minRange: 190,
    maxRange: 2350,
    reloadTime: 14.8,
    muzzleVelocity: 455,
    dragCoeff: 0.00017,
    damage: 1.15,
    penetrationMm: 575,
    fireChance: 0.19,
    floodChance: 0.44,
    dispersionRad: 0.0152,
    traverseSpeed: 0.35,
    elevationSpeed: 0.36,
    maxElevation: 0.56,
    barrelLength: 20.5,
    turretScale: 1.02,
  };
  turrets.push(
    { ...mainBase, id: 'i1', label: '一号406三联', position: [0, 11.0, 76], restYaw: 0, arcHalfWidth: Math.PI * 0.79 },
    { ...mainBase, id: 'i2', label: '二号406三联', position: [0, 15.2, 50], restYaw: 0, arcHalfWidth: Math.PI * 0.81 },
    { ...mainBase, id: 'i3', label: '三号406三联', position: [0, 12.0, -68], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.81 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 127,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 100,
    maxRange: 1060,
    reloadTime: 3.7,
    muzzleVelocity: 375,
    dragCoeff: 0.00038,
    damage: 0.25,
    penetrationMm: 58,
    fireChance: 0.12,
    floodChance: 0.04,
    dispersionRad: 0.029,
    traverseSpeed: 0.90,
    elevationSpeed: 0.80,
    maxElevation: 0.85,
    barrelLength: 6.4,
    turretScale: 0.44,
  };
  [28, 10, -8, -26].forEach((z, i) => {
    turrets.push(
      { ...secBase, id: `is${i}`, label: `右127 #${i + 1}`, position: [12.4, 13.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...secBase, id: `ip${i}`, label: `左127 #${i + 1}`, position: [-12.4, 13.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
    );
  });

  return {
    id: instanceId,
    classId: 'iowa',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'USS Iowa',
    nameCn: '衣阿华号',
    shipClass: '衣阿华级高速战列舰 (1943)',
    year: 1943,
    nation: '美国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 270.4,
    beam: 33.0,
    freeboard: 10.0,
    draft: 9.6,
    displacementTons: 57500,
    reserveBuoyancyM3: 19200,
    capsizeAngleDeg: 38,
    crewTotal: 1921,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 66,
    maxSpeedKnots: 33.0,
    maxSpeedUnits: 41.2,
    acceleration: 5.5,
    turnRateRad: 0.098,
    rudderShiftTime: 8.8,
    armor: {
      beltMm: 307,
      deckMm: 152,
      citadelBeltMm: 340,
      bowSternMm: 55,
      superstructureMm: 28,
      turretFaceMm: 495,
    },
    turrets,
  };
}

function makeScharnhorst(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 283,
    barrels: 3, // Triple rapid-fire 283mm!
    shellType: 'AP' as const,
    minRange: 160,
    maxRange: 2150,
    reloadTime: 10.4,
    muzzleVelocity: 480,
    dragCoeff: 0.00019,
    damage: 0.78,
    penetrationMm: 455,
    fireChance: 0.16,
    floodChance: 0.34,
    dispersionRad: 0.0165,
    traverseSpeed: 0.42,
    elevationSpeed: 0.42,
    maxElevation: 0.58,
    barrelLength: 16.5,
    turretScale: 0.88,
  };
  turrets.push(
    { ...mainBase, id: 'sh-a', label: 'A炮塔(283三联)', position: [0, 10.2, 66], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'sh-b', label: 'B炮塔(283三联)', position: [0, 14.0, 44], restYaw: 0, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'sh-c', label: 'C炮塔(283三联)', position: [0, 10.6, -62], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 150,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 110,
    maxRange: 1150,
    reloadTime: 5.8,
    muzzleVelocity: 395,
    dragCoeff: 0.00032,
    damage: 0.30,
    penetrationMm: 92,
    fireChance: 0.14,
    floodChance: 0.08,
    dispersionRad: 0.028,
    traverseSpeed: 0.65,
    elevationSpeed: 0.55,
    maxElevation: 0.65,
    barrelLength: 7.8,
    turretScale: 0.50,
  };
  [18, -8, -30].forEach((z, i) => {
    turrets.push(
      { ...secBase, id: `sh-s${i}`, label: `右150 #${i + 1}`, position: [11.2, 11.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.42 },
      { ...secBase, id: `sh-p${i}`, label: `左150 #${i + 1}`, position: [-11.2, 11.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.42 },
    );
  });

  const lightBase = {
    category: 'light' as const,
    caliberMm: 105,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 90,
    maxRange: 780,
    reloadTime: 3.4,
    muzzleVelocity: 345,
    dragCoeff: 0.00048,
    damage: 0.14,
    penetrationMm: 45,
    fireChance: 0.09,
    floodChance: 0.02,
    dispersionRad: 0.036,
    traverseSpeed: 1.0,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 5.2,
    turretScale: 0.34,
  };
  [26, 2, -20].forEach((z, i) => {
    turrets.push(
      { ...lightBase, id: `sh-ls${i}`, label: `右105 #${i + 1}`, position: [9.0, 14.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.46 },
      { ...lightBase, id: `sh-lp${i}`, label: `左105 #${i + 1}`, position: [-9.0, 14.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.46 },
    );
  });

  return {
    id: instanceId,
    classId: 'scharnhorst',
    era: 'WWII',
    category: 'BC',
    categoryCn: '战列巡洋舰',
    fleet,
    name: 'KMS Scharnhorst',
    nameCn: '沙恩霍斯特号',
    shipClass: '沙恩霍斯特级战列巡洋舰 (1939)',
    year: 1939,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 234.9,
    beam: 30.0,
    freeboard: 9.1,
    draft: 9.0,
    displacementTons: 38100,
    reserveBuoyancyM3: 16200,
    capsizeAngleDeg: 38,
    crewTotal: 1840,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 54,
    maxSpeedKnots: 31.5,
    maxSpeedUnits: 39.6,
    acceleration: 5.3,
    turnRateRad: 0.102,
    rudderShiftTime: 8.6,
    armor: {
      beltMm: 350, // Battleship-grade belt armor!
      deckMm: 105,
      citadelBeltMm: 360,
      bowSternMm: 60,
      superstructureMm: 24,
      turretFaceMm: 360,
    },
    turrets,
  };
}

function makePrinzEugen(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 203,
    barrels: 2,
    shellType: 'AP' as const,
    minRange: 140,
    maxRange: 1750,
    reloadTime: 8.5,
    muzzleVelocity: 450,
    dragCoeff: 0.00024,
    damage: 0.56,
    penetrationMm: 265,
    fireChance: 0.16,
    floodChance: 0.22,
    dispersionRad: 0.0155,
    traverseSpeed: 0.55,
    elevationSpeed: 0.50,
    maxElevation: 0.60,
    barrelLength: 12.2,
    turretScale: 0.68,
  };
  turrets.push(
    { ...mainBase, id: 'pe-a', label: 'A炮塔(203)', position: [0, 8.2, 60], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'pe-b', label: 'B炮塔(203)', position: [0, 11.4, 42], restYaw: 0, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'pe-c', label: 'C炮塔(203)', position: [0, 10.6, -44], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'pe-d', label: 'D炮塔(203)', position: [0, 7.6, -62], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
  );

  const secBase = {
    category: 'secondary' as const,
    caliberMm: 105,
    barrels: 2,
    shellType: 'HE' as const,
    minRange: 90,
    maxRange: 880,
    reloadTime: 3.4,
    muzzleVelocity: 355,
    dragCoeff: 0.00046,
    damage: 0.16,
    penetrationMm: 46,
    fireChance: 0.10,
    floodChance: 0.02,
    dispersionRad: 0.032,
    traverseSpeed: 1.0,
    elevationSpeed: 0.85,
    maxElevation: 0.85,
    barrelLength: 5.2,
    turretScale: 0.34,
  };
  [16, -4, -24].forEach((z, i) => {
    turrets.push(
      { ...secBase, id: `pes${i}`, label: `右105 #${i + 1}`, position: [8.4, 9.5, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
      { ...secBase, id: `pep${i}`, label: `左105 #${i + 1}`, position: [-8.4, 9.5, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.45 },
    );
  });

  return {
    id: instanceId,
    classId: 'prinz_eugen',
    era: 'WWII',
    category: 'CA',
    categoryCn: '重巡洋舰',
    fleet,
    name: 'KMS Prinz Eugen',
    nameCn: '欧根亲王号',
    shipClass: '希佩尔级重巡洋舰 (1940)',
    year: 1940,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 207.7,
    beam: 21.7,
    freeboard: 7.4,
    draft: 6.4,
    displacementTons: 18700,
    reserveBuoyancyM3: 7200,
    capsizeAngleDeg: 35,
    crewTotal: 1382,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 38,
    maxSpeedKnots: 32.0,
    maxSpeedUnits: 41.0,
    acceleration: 6.8,
    turnRateRad: 0.145,
    rudderShiftTime: 6.5,
    armor: {
      beltMm: 80,
      deckMm: 50,
      citadelBeltMm: 95,
      bowSternMm: 30,
      superstructureMm: 16,
      turretFaceMm: 105,
    },
    turrets,
  };
}

function makeFletcher(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  const mainBase = {
    category: 'main' as const,
    caliberMm: 127,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 80,
    maxRange: 1260,
    reloadTime: 3.4,
    muzzleVelocity: 385,
    dragCoeff: 0.00038,
    damage: 0.20,
    penetrationMm: 55,
    fireChance: 0.12,
    floodChance: 0.04,
    dispersionRad: 0.024,
    traverseSpeed: 1.15,
    elevationSpeed: 0.95,
    maxElevation: 0.78,
    barrelLength: 6.2,
    turretScale: 0.40,
  };
  turrets.push(
    { ...mainBase, id: 'f1', label: '1号127炮', position: [0, 5.2, 36], restYaw: 0, arcHalfWidth: Math.PI * 0.78 },
    { ...mainBase, id: 'f2', label: '2号127炮', position: [0, 7.6, 24], restYaw: 0, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'f3', label: '3号127炮', position: [0, 6.8, -18], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.82 },
    { ...mainBase, id: 'f4', label: '4号127炮', position: [0, 5.8, -30], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.80 },
    { ...mainBase, id: 'f5', label: '5号127炮', position: [0, 4.8, -42], restYaw: Math.PI, arcHalfWidth: Math.PI * 0.78 },
  );

  const torpBase = {
    category: 'torpedo' as const,
    caliberMm: 533,
    barrels: 3,
    shellType: 'TORP' as const,
    minRange: 160,
    maxRange: 980,
    reloadTime: 26.0,
    muzzleVelocity: 58,
    dragCoeff: 0,
    damage: 2.2,
    penetrationMm: 999,
    fireChance: 0.05,
    floodChance: 0.95,
    dispersionRad: 0.055,
    traverseSpeed: 0.8,
    elevationSpeed: 0.5,
    maxElevation: 0.1,
    barrelLength: 5.4,
    turretScale: 0.42,
  };
  turrets.push(
    { ...torpBase, id: 'ft1', label: '前533鱼雷管', position: [0, 5.6, 4], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.85 },
    { ...torpBase, id: 'ft2', label: '后533鱼雷管', position: [0, 5.6, -10], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.85 },
  );

  return {
    id: instanceId,
    classId: 'fletcher',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    fleet,
    name: 'USS Fletcher',
    nameCn: '弗莱彻号',
    shipClass: '弗莱彻级驱逐舰 (1942)',
    year: 1942,
    nation: '美国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 114.7,
    beam: 12.1,
    freeboard: 4.5,
    draft: 4.1,
    displacementTons: 2500,
    reserveBuoyancyM3: 1650,
    capsizeAngleDeg: 34,
    crewTotal: 329,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 18,
    maxSpeedKnots: 36.5,
    maxSpeedUnits: 47.0,
    acceleration: 9.5,
    turnRateRad: 0.24,
    rudderShiftTime: 3.4,
    armor: {
      beltMm: 19,
      deckMm: 14,
      citadelBeltMm: 19,
      bowSternMm: 12,
      superstructureMm: 10,
      turretFaceMm: 16,
    },
    turrets,
  };
}

function makeS100(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    {
      id: 's100-torp',
      label: '533mm艇首鱼雷',
      category: 'torpedo',
      caliberMm: 533,
      barrels: 2,
      shellType: 'TORP',
      position: [0, 2.2, 8],
      restYaw: 0,
      arcHalfWidth: Math.PI * 0.55,
      minRange: 130,
      maxRange: 860,
      reloadTime: 22.0,
      muzzleVelocity: 62,
      dragCoeff: 0,
      damage: 2.1,
      penetrationMm: 999,
      fireChance: 0.04,
      floodChance: 0.95,
      dispersionRad: 0.048,
      traverseSpeed: 1.2,
      elevationSpeed: 0.5,
      maxElevation: 0.1,
      barrelLength: 4.5,
      turretScale: 0.28,
    },
    {
      id: 's100-gun',
      label: '37mm速射炮',
      category: 'main',
      caliberMm: 37,
      barrels: 1,
      shellType: 'HE',
      position: [0, 2.8, -8],
      restYaw: Math.PI,
      arcHalfWidth: Math.PI * 0.92,
      minRange: 50,
      maxRange: 580,
      reloadTime: 1.2,
      muzzleVelocity: 330,
      dragCoeff: 0.00065,
      damage: 0.06,
      penetrationMm: 22,
      fireChance: 0.05,
      floodChance: 0.0,
      dispersionRad: 0.038,
      traverseSpeed: 1.8,
      elevationSpeed: 1.5,
      maxElevation: 0.85,
      barrelLength: 2.8,
      turretScale: 0.22,
    },
  ];

  return {
    id: instanceId,
    classId: 's100',
    era: 'WWII',
    category: 'TB',
    categoryCn: '鱼雷艇',
    fleet,
    name: 'KMS S-100',
    nameCn: 'S-100 鱼雷艇',
    shipClass: 'S-100高速鱼雷艇 (1943)',
    year: 1943,
    nation: '德国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 42,
    beam: 6.4,
    freeboard: 2.1,
    draft: 1.9,
    displacementTons: 115,
    reserveBuoyancyM3: 260,
    capsizeAngleDeg: 32,
    crewTotal: 30,
    dcTeamCapacity: 2,
    pumpRateM3PerSec: 8,
    maxSpeedKnots: 43.0,
    maxSpeedUnits: 56.0,
    acceleration: 15.0,
    turnRateRad: 0.38,
    rudderShiftTime: 1.8,
    armor: {
      beltMm: 10,
      deckMm: 8,
      citadelBeltMm: 12,
      bowSternMm: 8,
      superstructureMm: 8,
      turretFaceMm: 10,
    },
    turrets,
  };
}

function makeEnterprise(instanceId: string, fleet: FleetSide): ShipConfig {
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
      { ...dpBase, id: `ent-s${i}`, label: `右127高平 #${i + 1}`, position: [14.8, 12.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...dpBase, id: `ent-p${i}`, label: `左127高平 #${i + 1}`, position: [-14.8, 12.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    );
  });

  const aaBase = {
    category: 'light' as const,
    caliberMm: 40,
    barrels: 4,
    shellType: 'HE' as const,
    minRange: 60,
    maxRange: 640,
    reloadTime: 1.4,
    muzzleVelocity: 320,
    dragCoeff: 0.00065,
    damage: 0.06,
    penetrationMm: 22,
    fireChance: 0.04,
    floodChance: 0,
    dispersionRad: 0.042,
    traverseSpeed: 1.5,
    elevationSpeed: 1.3,
    maxElevation: 0.92,
    barrelLength: 3.0,
    turretScale: 0.28,
  };
  [70, -70].forEach((z, i) => {
    turrets.push(
      { ...aaBase, id: `ent-aas${i}`, label: `右40博福斯 #${i + 1}`, position: [14.2, 13.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
      { ...aaBase, id: `ent-aap${i}`, label: `左40博福斯 #${i + 1}`, position: [-14.2, 13.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.48 },
    );
  });

  return {
    id: instanceId,
    classId: 'enterprise',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    fleet,
    name: 'USS Enterprise',
    nameCn: '企业号航母',
    shipClass: '约克城级航空母舰 (1938)',
    year: 1938,
    nation: '美国',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 251.4,
    beam: 33.4,
    freeboard: 14.2, // High hangar + flight deck freeboard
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
      totalAircraft: 48,
      diveBomberReserve: 30,
      torpBomberReserve: 18,
      fighterModelId: 'f6f',
      diveBomberModelId: 'sbd',
      torpBomberModelId: 'tbf',
      squadronSize: 8,
      launchCooldownSec: 23.0,
      strikeRange: 3850,
      planeSpeed: 188,
      bombDamage: 0.70,
      bombPenetrationMm: 195,
      torpDamage: 1.45,
      diveBomberName: 'SBD-3无畏俯冲轰炸机',
      torpBomberName: 'TBF复仇者鱼雷机',
      fighterName: 'F6F地狱猫战斗机',
      fighterReserve: 24,
      fighterSpeed: 248,
      fighterFirepower: 28,
      airframeStyle: 'usn_late',
    },
  };
}

function makeAkagi(instanceId: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [];
  // Historic 200mm anti-surface casemate guns along lower stern hull!
  const gun200 = {
    category: 'secondary' as const,
    caliberMm: 200,
    barrels: 1,
    shellType: 'HE' as const,
    minRange: 110,
    maxRange: 1250,
    reloadTime: 8.5,
    muzzleVelocity: 410,
    dragCoeff: 0.00028,
    damage: 0.44,
    penetrationMm: 115,
    fireChance: 0.15,
    floodChance: 0.10,
    dispersionRad: 0.026,
    traverseSpeed: 0.6,
    elevationSpeed: 0.5,
    maxElevation: 0.52,
    barrelLength: 8.5,
    turretScale: 0.42,
  };
  [-32, -56, -78].forEach((z, i) => {
    turrets.push(
      { ...gun200, id: `aka-200s${i}`, label: `右廓200 #${i + 1}`, position: [14.2, 8.2, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
      { ...gun200, id: `aka-200p${i}`, label: `左廓200 #${i + 1}`, position: [-14.2, 8.2, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.36 },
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
    barrelLength: 5.6,
    turretScale: 0.36,
  };
  [44, 14, -14].forEach((z, i) => {
    turrets.push(
      { ...aa127, id: `aka-aas${i}`, label: `右127高炮 #${i + 1}`, position: [14.6, 12.0, z], restYaw: Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
      { ...aa127, id: `aka-aap${i}`, label: `左127高炮 #${i + 1}`, position: [-14.6, 12.0, z], restYaw: -Math.PI / 2, arcHalfWidth: Math.PI * 0.44 },
    );
  });

  return {
    id: instanceId,
    classId: 'akagi',
    era: 'WWII',
    category: 'CV',
    categoryCn: '航空母舰',
    fleet,
    name: 'IJN Akagi',
    nameCn: '赤城号航母',
    shipClass: '赤城级航空母舰 (1927/1938)',
    year: 1927,
    nation: '日本',
    accentColor: fleet === 'teamA' ? '#ff6b4a' : '#38bdf8',
    length: 260.7,
    beam: 31.3,
    freeboard: 14.5,
    draft: 8.7,
    displacementTons: 41300,
    reserveBuoyancyM3: 15800,
    capsizeAngleDeg: 35,
    crewTotal: 1630,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 50,
    maxSpeedKnots: 31.2,
    maxSpeedUnits: 39.2,
    acceleration: 5.2,
    turnRateRad: 0.095,
    rudderShiftTime: 9.2,
    armor: {
      beltMm: 152, // Converted battlecruiser hull!
      deckMm: 79,
      citadelBeltMm: 152,
      bowSternMm: 36,
      superstructureMm: 20,
      turretFaceMm: 35,
    },
    turrets,
    airWing: {
      totalAircraft: 48,
      diveBomberReserve: 27,
      torpBomberReserve: 21,
      fighterModelId: 'a6m2',
      diveBomberModelId: 'd3a',
      torpBomberModelId: 'b5n',
      squadronSize: 9,
      launchCooldownSec: 22.0,
      strikeRange: 3900,
      planeSpeed: 194,
      bombDamage: 0.66,
      bombPenetrationMm: 185,
      torpDamage: 1.58, // Famous Type 91 aerial torpedo (9-plane chutai anvil attack!)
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

function fleetAccent(fleet: FleetSide): string {
  return fleet === 'teamA' ? '#ff6b4a' : '#38bdf8';
}

function makeIronDuke(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: 'A', label: 'A炮塔 343mm', z: 54, y: 11.4, rest: 0, arc: 2.45 },
      { id: 'B', label: 'B炮塔 343mm', z: 34, y: 14.8, rest: 0, arc: 2.55 },
      { id: 'Q', label: 'Q中炮塔 343mm', z: -4, y: 11.6, rest: Math.PI, arc: 2.1 },
      { id: 'X', label: 'X炮塔 343mm', z: -40, y: 14.2, rest: Math.PI, arc: 2.55 },
      { id: 'Y', label: 'Y炮塔 343mm', z: -60, y: 10.8, rest: Math.PI, arc: 2.45 },
    ].map((t) => ({
      id: `id-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 343,
      barrels: 2,
      shellType: 'AP' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 170,
      maxRange: 2050,
      reloadTime: 14.2,
      muzzleVelocity: 435,
      dragCoeff: 0.00020,
      damage: 0.94,
      penetrationMm: 455,
      fireChance: 0.16,
      floodChance: 0.36,
      dispersionRad: 0.0175,
      traverseSpeed: 0.31,
      elevationSpeed: 0.42,
      maxElevation: 0.50,
      barrelLength: 15.0,
      turretScale: 0.92,
    }))),
    ...([-1, 1] as const).flatMap((side) =>
      [24, 6, -12].map((z, idx) => ({
        id: `id-sec-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '152mm 廓炮副炮',
        category: 'secondary' as const,
        caliberMm: 152,
        barrels: 1,
        shellType: 'HE' as const,
        position: [side * 12.2, 8.2, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.05,
        minRange: 100,
        maxRange: 1120,
        reloadTime: 5.2,
        muzzleVelocity: 390,
        dragCoeff: 0.00034,
        damage: 0.25,
        penetrationMm: 78,
        fireChance: 0.14,
        floodChance: 0.08,
        dispersionRad: 0.028,
        traverseSpeed: 0.72,
        elevationSpeed: 0.7,
        maxElevation: 0.52,
        barrelLength: 7.2,
        turretScale: 0.56,
      }))
    ),
  ];

  return {
    id,
    classId: 'iron_duke',
    era: 'WWI',
    category: 'BB',
    categoryCn: '一战超无畏',
    fleet,
    name: 'HMS Iron Duke',
    nameCn: '铁公爵号',
    shipClass: '铁公爵级战列舰 (1914)',
    year: 1914,
    nation: '英国',
    accentColor: fleetAccent(fleet),
    length: 190,
    beam: 27.4,
    freeboard: 8.6,
    draft: 9.0,
    displacementTons: 29560,
    reserveBuoyancyM3: 14600,
    capsizeAngleDeg: 36,
    crewTotal: 1022,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 46,
    maxSpeedKnots: 21.2,
    maxSpeedUnits: 28.5,
    acceleration: 3.6,
    turnRateRad: 0.088,
    rudderShiftTime: 10.5,
    armor: {
      beltMm: 305,
      deckMm: 76,
      citadelBeltMm: 315,
      bowSternMm: 64,
      superstructureMm: 22,
      turretFaceMm: 279,
    },
    turrets,
  };
}

function makeVittorioVeneto(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: '1', label: '1号 381mm三联主炮', z: 68, y: 12.2, rest: 0, arc: 2.52 },
      { id: '2', label: '2号 381mm背负主炮', z: 44, y: 16.0, rest: 0, arc: 2.58 },
      { id: '3', label: '3号 381mm艉主炮', z: -64, y: 12.4, rest: Math.PI, arc: 2.52 },
    ].map((t) => ({
      id: `vv-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 381,
      barrels: 3,
      shellType: 'AP' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 180,
      maxRange: 2320,
      reloadTime: 14.5,
      muzzleVelocity: 492,
      dragCoeff: 0.00017,
      damage: 1.06,
      penetrationMm: 565,
      fireChance: 0.17,
      floodChance: 0.42,
      dispersionRad: 0.0185,
      traverseSpeed: 0.36,
      elevationSpeed: 0.45,
      maxElevation: 0.60,
      barrelLength: 19.0,
      turretScale: 1.02,
    }))),
    ...([-1, 1] as const).flatMap((side) =>
      [26, -34].map((z, idx) => ({
        id: `vv-sec-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '152mm 三联副炮',
        category: 'secondary' as const,
        caliberMm: 152,
        barrels: 3,
        shellType: 'HE' as const,
        position: [side * 12.5, 11.2, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.4,
        minRange: 120,
        maxRange: 1240,
        reloadTime: 5.8,
        muzzleVelocity: 410,
        dragCoeff: 0.00030,
        damage: 0.32,
        penetrationMm: 98,
        fireChance: 0.16,
        floodChance: 0.10,
        dispersionRad: 0.027,
        traverseSpeed: 0.68,
        elevationSpeed: 0.7,
        maxElevation: 0.58,
        barrelLength: 8.4,
        turretScale: 0.66,
      }))
    ),
    ...([-1, 1] as const).flatMap((side) =>
      [8, -10].map((z, idx) => ({
        id: `vv-aa-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '90mm 高平两用副炮',
        category: 'light' as const,
        caliberMm: 90,
        barrels: 1,
        shellType: 'HE' as const,
        position: [side * 13.5, 12.6, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.45,
        minRange: 80,
        maxRange: 820,
        reloadTime: 3.1,
        muzzleVelocity: 365,
        dragCoeff: 0.00044,
        damage: 0.14,
        penetrationMm: 42,
        fireChance: 0.09,
        floodChance: 0.03,
        dispersionRad: 0.035,
        traverseSpeed: 1.05,
        elevationSpeed: 1.0,
        maxElevation: 0.72,
        barrelLength: 4.8,
        turretScale: 0.45,
      }))
    ),
  ];

  return {
    id,
    classId: 'vittorio_veneto',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'RN Vittorio Veneto',
    nameCn: '维内托号',
    shipClass: '利托里奥级战列舰 (1940)',
    year: 1940,
    nation: '意大利',
    accentColor: fleetAccent(fleet),
    length: 238,
    beam: 32.8,
    freeboard: 9.8,
    draft: 9.6,
    displacementTons: 45750,
    reserveBuoyancyM3: 17800,
    capsizeAngleDeg: 38,
    crewTotal: 1920,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 58,
    maxSpeedKnots: 30.0,
    maxSpeedUnits: 37.8,
    acceleration: 5.0,
    turnRateRad: 0.102,
    rudderShiftTime: 8.8,
    armor: {
      beltMm: 350,
      deckMm: 140,
      citadelBeltMm: 365,
      bowSternMm: 60,
      superstructureMm: 28,
      turretFaceMm: 380,
    },
    turrets,
  };
}

function makeRichelieu(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: '1', label: '1号 380mm四联前主炮', z: 72, y: 12.2, rest: 0, arc: 2.55 },
      { id: '2', label: '2号 380mm四联背负主炮', z: 42, y: 16.2, rest: 0, arc: 2.60 },
    ].map((t) => ({
      id: `ri-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 380,
      barrels: 4,
      shellType: 'AP' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 180,
      maxRange: 2300,
      reloadTime: 14.2,
      muzzleVelocity: 482,
      dragCoeff: 0.00017,
      damage: 1.02,
      penetrationMm: 545,
      fireChance: 0.18,
      floodChance: 0.42,
      dispersionRad: 0.0172,
      traverseSpeed: 0.36,
      elevationSpeed: 0.46,
      maxElevation: 0.60,
      barrelLength: 18.2,
      turretScale: 1.06,
    }))),
    ...([
      { id: 's1', x: -9.5, z: -56, y: 12.6, rest: -Math.PI * 0.72 },
      { id: 's2', x: 9.5, z: -56, y: 12.6, rest: Math.PI * 0.72 },
      { id: 's3', x: 0, z: -76, y: 11.4, rest: Math.PI },
    ].map((s) => ({
      id: `ri-sec-${s.id}`,
      label: '152mm 三联艉副炮',
      category: 'secondary' as const,
      caliberMm: 152,
      barrels: 3,
      shellType: 'HE' as const,
      position: [s.x, s.y, s.z] as [number, number, number],
      restYaw: s.rest,
      arcHalfWidth: 1.75,
      minRange: 120,
      maxRange: 1260,
      reloadTime: 5.5,
      muzzleVelocity: 405,
      dragCoeff: 0.00030,
      damage: 0.32,
      penetrationMm: 95,
      fireChance: 0.16,
      floodChance: 0.10,
      dispersionRad: 0.026,
      traverseSpeed: 0.72,
      elevationSpeed: 0.72,
      maxElevation: 0.60,
      barrelLength: 8.2,
      turretScale: 0.68,
    }))),
    ...([-1, 1] as const).flatMap((side) =>
      [-10, -28].map((z, idx) => ({
        id: `ri-aa-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '100mm 双联高平副炮',
        category: 'light' as const,
        caliberMm: 100,
        barrels: 2,
        shellType: 'HE' as const,
        position: [side * 12.5, 13.0, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.45,
        minRange: 80,
        maxRange: 840,
        reloadTime: 3.0,
        muzzleVelocity: 365,
        dragCoeff: 0.00044,
        damage: 0.15,
        penetrationMm: 45,
        fireChance: 0.10,
        floodChance: 0.03,
        dispersionRad: 0.034,
        traverseSpeed: 1.05,
        elevationSpeed: 1.0,
        maxElevation: 0.74,
        barrelLength: 5.0,
        turretScale: 0.48,
      }))
    ),
  ];

  return {
    id,
    classId: 'richelieu',
    era: 'WWII',
    category: 'BB',
    categoryCn: '战列舰',
    fleet,
    name: 'MN Richelieu',
    nameCn: '黎塞留号',
    shipClass: '黎塞留级战列舰 (1940)',
    year: 1940,
    nation: '法国',
    accentColor: fleetAccent(fleet),
    length: 248,
    beam: 33.1,
    freeboard: 10.2,
    draft: 9.7,
    displacementTons: 47550,
    reserveBuoyancyM3: 18400,
    capsizeAngleDeg: 38,
    crewTotal: 1670,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 60,
    maxSpeedKnots: 32.0,
    maxSpeedUnits: 40.0,
    acceleration: 5.3,
    turnRateRad: 0.098,
    rudderShiftTime: 9.0,
    armor: {
      beltMm: 330,
      deckMm: 150,
      citadelBeltMm: 345,
      bowSternMm: 62,
      superstructureMm: 28,
      turretFaceMm: 430,
    },
    turrets,
  };
}

function makeKongo(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: '1', label: '1号 356mm主炮', z: 66, y: 11.4, rest: 0, arc: 2.50 },
      { id: '2', label: '2号 356mm背负主炮', z: 46, y: 14.8, rest: 0, arc: 2.55 },
      { id: '3', label: '3号 356mm后主炮', z: -42, y: 13.6, rest: Math.PI, arc: 2.50 },
      { id: '4', label: '4号 356mm艉主炮', z: -64, y: 10.8, rest: Math.PI, arc: 2.50 },
    ].map((t) => ({
      id: `kg-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 356,
      barrels: 2,
      shellType: 'AP' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 170,
      maxRange: 2180,
      reloadTime: 13.0,
      muzzleVelocity: 460,
      dragCoeff: 0.00018,
      damage: 0.96,
      penetrationMm: 475,
      fireChance: 0.18,
      floodChance: 0.38,
      dispersionRad: 0.0178,
      traverseSpeed: 0.35,
      elevationSpeed: 0.44,
      maxElevation: 0.58,
      barrelLength: 16.5,
      turretScale: 0.96,
    }))),
    ...([-1, 1] as const).flatMap((side) =>
      [18, 0, -18].map((z, idx) => ({
        id: `kg-sec-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '152mm 廓炮副炮',
        category: 'secondary' as const,
        caliberMm: 152,
        barrels: 1,
        shellType: 'HE' as const,
        position: [side * 12.6, 8.6, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.15,
        minRange: 100,
        maxRange: 1150,
        reloadTime: 5.0,
        muzzleVelocity: 392,
        dragCoeff: 0.00033,
        damage: 0.27,
        penetrationMm: 82,
        fireChance: 0.15,
        floodChance: 0.09,
        dispersionRad: 0.028,
        traverseSpeed: 0.72,
        elevationSpeed: 0.7,
        maxElevation: 0.55,
        barrelLength: 7.4,
        turretScale: 0.56,
      }))
    ),
    ...([-1, 1] as const).flatMap((side) =>
      [10, -10].map((z, idx) => ({
        id: `kg-aa-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '127mm 高平防空炮',
        category: 'light' as const,
        caliberMm: 127,
        barrels: 2,
        shellType: 'HE' as const,
        position: [side * 11.4, 13.6, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.45,
        minRange: 80,
        maxRange: 920,
        reloadTime: 3.4,
        muzzleVelocity: 375,
        dragCoeff: 0.00040,
        damage: 0.18,
        penetrationMm: 52,
        fireChance: 0.12,
        floodChance: 0.05,
        dispersionRad: 0.032,
        traverseSpeed: 0.98,
        elevationSpeed: 0.95,
        maxElevation: 0.74,
        barrelLength: 5.6,
        turretScale: 0.52,
      }))
    ),
  ];

  return {
    id,
    classId: 'kongo',
    era: 'WWII',
    category: 'BC',
    categoryCn: '高速战列舰',
    fleet,
    name: 'IJN Kongo',
    nameCn: '金刚号',
    shipClass: '金刚级高速战列巡洋舰 (1913/1941)',
    year: 1941,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 222,
    beam: 31.0,
    freeboard: 9.0,
    draft: 9.5,
    displacementTons: 36600,
    reserveBuoyancyM3: 15800,
    capsizeAngleDeg: 36,
    crewTotal: 1360,
    dcTeamCapacity: 4,
    pumpRateM3PerSec: 52,
    maxSpeedKnots: 30.5,
    maxSpeedUnits: 38.6,
    acceleration: 5.2,
    turnRateRad: 0.104,
    rudderShiftTime: 8.6,
    armor: {
      beltMm: 203,
      deckMm: 102,
      citadelBeltMm: 229,
      bowSternMm: 50,
      superstructureMm: 22,
      turretFaceMm: 254,
    },
    turrets,
  };
}

function makeHelena(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: '1', label: '1号 152mm三联主炮', z: 62, y: 8.6, rest: 0, arc: 2.52 },
      { id: '2', label: '2号 152mm背负主炮', z: 46, y: 11.4, rest: 0, arc: 2.55 },
      { id: '3', label: '3号 152mm前中主炮', z: 30, y: 8.8, rest: 0, arc: 2.25 },
      { id: '4', label: '4号 152mm后背负主炮', z: -42, y: 11.0, rest: Math.PI, arc: 2.55 },
      { id: '5', label: '5号 152mm艉主炮', z: -58, y: 8.4, rest: Math.PI, arc: 2.52 },
    ].map((t) => ({
      id: `he-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 152,
      barrels: 3,
      shellType: 'HE' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 120,
      maxRange: 1620,
      reloadTime: 4.8,
      muzzleVelocity: 435,
      dragCoeff: 0.00025,
      damage: 0.34,
      penetrationMm: 118,
      fireChance: 0.17,
      floodChance: 0.12,
      dispersionRad: 0.017,
      traverseSpeed: 0.72,
      elevationSpeed: 0.75,
      maxElevation: 0.60,
      barrelLength: 8.2,
      turretScale: 0.68,
    }))),
    ...([-1, 1] as const).flatMap((side) =>
      [10, -14].map((z, idx) => ({
        id: `he-sec-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '127mm/38 VT防空副炮',
        category: 'secondary' as const,
        caliberMm: 127,
        barrels: 2,
        shellType: 'HE' as const,
        position: [side * 7.8, 10.6, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.5,
        minRange: 80,
        maxRange: 1100,
        reloadTime: 3.1,
        muzzleVelocity: 390,
        dragCoeff: 0.00038,
        damage: 0.19,
        penetrationMm: 56,
        fireChance: 0.12,
        floodChance: 0.05,
        dispersionRad: 0.028,
        traverseSpeed: 1.1,
        elevationSpeed: 1.1,
        maxElevation: 0.78,
        barrelLength: 5.4,
        turretScale: 0.52,
      }))
    ),
  ];

  return {
    id,
    classId: 'helena',
    era: 'WWII',
    category: 'CL',
    categoryCn: '轻巡洋舰',
    fleet,
    name: 'USS Helena',
    nameCn: '海伦娜号',
    shipClass: '圣路易斯级轻巡洋舰 (1939)',
    year: 1939,
    nation: '美国',
    accentColor: fleetAccent(fleet),
    length: 185,
    beam: 18.8,
    freeboard: 7.4,
    draft: 7.3,
    displacementTons: 12200,
    reserveBuoyancyM3: 6800,
    capsizeAngleDeg: 35,
    crewTotal: 888,
    dcTeamCapacity: 3,
    pumpRateM3PerSec: 36,
    maxSpeedKnots: 32.5,
    maxSpeedUnits: 41.2,
    acceleration: 6.4,
    turnRateRad: 0.135,
    rudderShiftTime: 6.6,
    armor: {
      beltMm: 127,
      deckMm: 51,
      citadelBeltMm: 130,
      bowSternMm: 32,
      superstructureMm: 18,
      turretFaceMm: 165,
    },
    turrets,
  };
}

function makeShimakaze(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([
      { id: '1', label: '1号 127mm双联主炮', z: 42, y: 6.8, rest: 0, arc: 2.5 },
      { id: '2', label: '2号 127mm双联主炮', z: -34, y: 7.8, rest: Math.PI, arc: 2.55 },
      { id: '3', label: '3号 127mm双联主炮', z: -48, y: 6.2, rest: Math.PI, arc: 2.5 },
    ].map((t) => ({
      id: `sh-main-${t.id}`,
      label: t.label,
      category: 'main' as const,
      caliberMm: 127,
      barrels: 2,
      shellType: 'HE' as const,
      position: [0, t.y, t.z] as [number, number, number],
      restYaw: t.rest,
      arcHalfWidth: t.arc,
      minRange: 80,
      maxRange: 1320,
      reloadTime: 4.2,
      muzzleVelocity: 405,
      dragCoeff: 0.00032,
      damage: 0.21,
      penetrationMm: 55,
      fireChance: 0.13,
      floodChance: 0.06,
      dispersionRad: 0.024,
      traverseSpeed: 0.95,
      elevationSpeed: 0.95,
      maxElevation: 0.72,
      barrelLength: 5.5,
      turretScale: 0.46,
    }))),
    ...([10, -4, -18].map((z, idx) => ({
      id: `sh-torp-${idx + 1}`,
      label: `${idx + 1}号 五联装610mm氧气鱼雷`,
      category: 'torpedo' as const,
      caliberMm: 610,
      barrels: 5,
      shellType: 'TORP' as const,
      position: [0, 5.8, z] as [number, number, number],
      restYaw: idx % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      arcHalfWidth: Math.PI * 0.92,
      minRange: 140,
      maxRange: 1650,
      reloadTime: 30.0,
      muzzleVelocity: 62,
      dragCoeff: 0,
      damage: 2.85,
      penetrationMm: 999,
      fireChance: 0.02,
      floodChance: 0.98,
      dispersionRad: 0.022,
      traverseSpeed: 0.8,
      elevationSpeed: 0.5,
      maxElevation: 0.1,
      barrelLength: 7.4,
      turretScale: 0.54,
    }))),
  ];

  return {
    id,
    classId: 'shimakaze',
    era: 'WWII',
    category: 'DD',
    categoryCn: '驱逐舰',
    fleet,
    name: 'IJN Shimakaze',
    nameCn: '岛风号',
    shipClass: '岛风级超高速驱逐舰 (1943)',
    year: 1943,
    nation: '日本',
    accentColor: fleetAccent(fleet),
    length: 129.5,
    beam: 11.2,
    freeboard: 4.8,
    draft: 4.1,
    displacementTons: 3300,
    reserveBuoyancyM3: 2450,
    capsizeAngleDeg: 32,
    crewTotal: 267,
    dcTeamCapacity: 2,
    pumpRateM3PerSec: 18,
    maxSpeedKnots: 40.9,
    maxSpeedUnits: 50.5,
    acceleration: 9.2,
    turnRateRad: 0.21,
    rudderShiftTime: 4.4,
    armor: {
      beltMm: 22,
      deckMm: 16,
      citadelBeltMm: 25,
      bowSternMm: 14,
      superstructureMm: 10,
      turretFaceMm: 20,
    },
    turrets,
  };
}

function makeIllustrious(id: string, fleet: FleetSide): ShipConfig {
  const turrets: TurretSpec[] = [
    ...([-1, 1] as const).flatMap((side) =>
      [62, -62].map((z, idx) => ({
        id: `il-sec-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '114mm 双联防空副炮',
        category: 'secondary' as const,
        caliberMm: 114,
        barrels: 2,
        shellType: 'HE' as const,
        position: [side * 14.5, 11.4, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.55,
        minRange: 80,
        maxRange: 1060,
        reloadTime: 3.4,
        muzzleVelocity: 385,
        dragCoeff: 0.00038,
        damage: 0.18,
        penetrationMm: 50,
        fireChance: 0.12,
        floodChance: 0.05,
        dispersionRad: 0.030,
        traverseSpeed: 1.05,
        elevationSpeed: 1.0,
        maxElevation: 0.78,
        barrelLength: 5.2,
        turretScale: 0.50,
      }))
    ),
    ...([-1, 1] as const).flatMap((side) =>
      [20, -24].map((z, idx) => ({
        id: `il-aa-${side > 0 ? 's' : 'p'}-${idx}`,
        label: '40mm 八联砰砰防空炮',
        category: 'light' as const,
        caliberMm: 40,
        barrels: 4,
        shellType: 'HE' as const,
        position: [side * 15.2, 13.0, z] as [number, number, number],
        restYaw: side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        arcHalfWidth: 1.5,
        minRange: 60,
        maxRange: 620,
        reloadTime: 1.5,
        muzzleVelocity: 320,
        dragCoeff: 0.00062,
        damage: 0.08,
        penetrationMm: 22,
        fireChance: 0.05,
        floodChance: 0,
        dispersionRad: 0.042,
        traverseSpeed: 1.4,
        elevationSpeed: 1.3,
        maxElevation: 0.80,
        barrelLength: 3.0,
        turretScale: 0.38,
      }))
    ),
  ];

  return {
    id,
    classId: 'illustrious',
    era: 'WWII',
    category: 'CV',
    categoryCn: '装甲航母',
    fleet,
    name: 'HMS Illustrious',
    nameCn: '光辉号航母',
    shipClass: '光辉级装甲航母 (1940)',
    year: 1940,
    nation: '英国',
    accentColor: fleetAccent(fleet),
    length: 226,
    beam: 29.2,
    freeboard: 13.6,
    draft: 8.8,
    displacementTons: 28600,
    reserveBuoyancyM3: 15400,
    capsizeAngleDeg: 35,
    crewTotal: 1229,
    dcTeamCapacity: 5,
    pumpRateM3PerSec: 54,
    maxSpeedKnots: 30.5,
    maxSpeedUnits: 38.5,
    acceleration: 5.0,
    turnRateRad: 0.096,
    rudderShiftTime: 9.0,
    armor: {
      beltMm: 114,
      deckMm: 95,
      citadelBeltMm: 114,
      bowSternMm: 38,
      superstructureMm: 45,
      turretFaceMm: 38,
    },
    turrets,
    airWing: {
      totalAircraft: 30,
      diveBomberReserve: 15,
      torpBomberReserve: 15,
      fighterModelId: 'seafire',
      diveBomberModelId: 'barracuda',
      torpBomberModelId: 'swordfish',
      squadronSize: 6,
      launchCooldownSec: 21.0,
      strikeRange: 3650,
      planeSpeed: 176,
      bombDamage: 0.68,
      bombPenetrationMm: 190,
      torpDamage: 1.50,
      diveBomberName: '梭鱼式舰攻',
      torpBomberName: '剑鱼式双翼鱼雷机',
      fighterName: '海火式战斗机',
      fighterReserve: 18,
      fighterSpeed: 252,
      fighterFirepower: 28,
      airframeStyle: 'rn',
    },
  };
}

export function createShipConfig(
  classId: ShipClassId,
  fleet: FleetSide,
  indexInFleet: number,
  battleCfg: BattleConfig = DEFAULT_BATTLE_CONFIG,
  override?: ShipCustomOverride
): ShipConfig {
  const id = `${fleet}-${indexInFleet}-${classId}`;
  let cfg: ShipConfig;
  switch (classId) {
    case 'dreadnought':
      cfg = makeDreadnought(id, fleet);
      break;
    case 'derfflinger':
      cfg = makeDerfflinger(id, fleet);
      break;
    case 'warspite':
      cfg = makeWarspite(id, fleet);
      break;
    case 'emden':
      cfg = makeEmden(id, fleet);
      break;
    case 'v25':
      cfg = makeV25(id, fleet);
      break;
    case 'bismarck':
      cfg = makeBismarck(id, fleet, battleCfg);
      break;
    case 'hood':
      cfg = makeHood(id, fleet, battleCfg);
      break;
    case 'yamato':
      cfg = makeYamato(id, fleet);
      break;
    case 'iowa':
      cfg = makeIowa(id, fleet);
      break;
    case 'scharnhorst':
      cfg = makeScharnhorst(id, fleet);
      break;
    case 'prinz_eugen':
      cfg = makePrinzEugen(id, fleet);
      break;
    case 'fletcher':
      cfg = makeFletcher(id, fleet);
      break;
    case 's100':
      cfg = makeS100(id, fleet);
      break;
    case 'enterprise':
      cfg = makeEnterprise(id, fleet);
      break;
    case 'akagi':
      cfg = makeAkagi(id, fleet);
      break;
    case 'iron_duke':
      cfg = makeIronDuke(id, fleet);
      break;
    case 'vittorio_veneto':
      cfg = makeVittorioVeneto(id, fleet);
      break;
    case 'richelieu':
      cfg = makeRichelieu(id, fleet);
      break;
    case 'kongo':
      cfg = makeKongo(id, fleet);
      break;
    case 'helena':
      cfg = makeHelena(id, fleet);
      break;
    case 'shimakaze':
      cfg = makeShimakaze(id, fleet);
      break;
    case 'illustrious':
      cfg = makeIllustrious(id, fleet);
      break;
    case 'yorktown':
    case 'hornet':
    case 'essex':
    case 'kaga':
    case 'hiryu':
    case 'soryu':
    case 'shokaku':
    case 'kgv':
    case 'atlanta':
    case 'tone':
    case 'mogami':
    case 'yukikaze':
      cfg = createExpandedWWIIShip(classId, id, fleet);
      break;
  }

  // Assign historically accurate Anti-Aircraft (AA) Fuze types, effective ceilings & era accuracy!
  // - WWI warships (1906-1915): NO fire-control radar or high-angle AA directors! Only 1-2 makeshift
  //   76mm/88mm low-ceiling mounts on selected ships with very poor visual aim against fast WWII planes.
  // - WWII light autocannons (40mm Bofors/Pom-Pom, 37mm): Direct Contact Fuze, low ceiling (~300m) for close-in defense.
  // - WWII heavy DP guns (90mm-130mm):
  //   * USN 127mm/38 (Iowa, Enterprise, Helena, Fletcher): Mk 53 Radio Proximity VT Fuze + Mk 37 Radar Director
  //   * German 105mm, IJN 127mm, RN 102/114mm, Italian 90mm, French 100mm: Mechanical Clockwork Timed Fuze
  const isUSN = cfg.nation === '美国';
  const baseAARange = battleCfg.simulation.aaRange ?? 1250;
  let wwiMakeshiftAACount = 0;

  for (const t of cfg.turrets) {
    if (t.category === 'torpedo') continue;

    if (cfg.era === 'WWI') {
      // Historically, WWI 76mm/88mm mounts were primarily low-angle anti-torpedo-boat guns;
      // only 1-2 makeshift high-angle mounts existed on late-WWI refits (very low ceiling, slow manual tracking).
      const maxWwiMounts = cfg.classId === 'dreadnought' ? 2 : cfg.classId === 'v25' ? 1 : 0;
      if (t.caliberMm <= 90 && wwiMakeshiftAACount < maxWwiMounts) {
        wwiMakeshiftAACount++;
        t.aaFuze = 'contact';
        t.aaRange = Math.round(baseAARange * 0.42);
        t.aaCeiling = 215;
        t.aaDispersionMult = 2.8;
        t.aaMuzzleVelocity = 400;
        t.aaReloadTime = 3.8;
        t.aaBlastRadius = 8;
        t.aaDamage = 18;
      }
      continue;
    }

    if (t.caliberMm <= 45) {
      // WWII rapid-fire light AA autocannons (40mm Bofors / Pom-Pom / 37mm): dense tracer curtain, realistic low hit rate
      t.aaFuze = 'contact';
      t.aaRange = Math.round(baseAARange * 0.60);
      t.aaCeiling = 300;
      t.aaDispersionMult = 1.42;
      t.aaMuzzleVelocity = 550;
      t.aaReloadTime = 0.52;
      t.aaBlastRadius = 7;
      t.aaDamage = 26;
    } else if (t.caliberMm >= 90 && t.caliberMm <= 135) {
      // WWII Heavy Dual-Purpose AA Guns (Italian 90mm, French 100mm, RN 102/114/133mm, German 105mm, USN/IJN 127mm)!
      if (isUSN) {
        // Historic Mark 53 Radio Proximity VT Fuze + Mk 37 Radar AA Director!
        t.aaFuze = 'vt_proximity';
        t.aaRange = Math.round(baseAARange * 1.22);
        t.aaCeiling = 760;
        t.aaDispersionMult = 0.92;
        t.aaMuzzleVelocity = 675;
        t.aaReloadTime = 1.55;
        t.aaBlastRadius = 32;
        t.aaDamage = 48;
      } else {
        // Historic Mechanical Clockwork Timed Fuze (German 105mm, IJN 127mm, RN 102/114mm, Italian 90mm, French 100mm)!
        t.aaFuze = 'timed';
        t.aaRange = Math.round(baseAARange * 1.04);
        t.aaCeiling = 680;
        t.aaDispersionMult = 1.22;
        t.aaMuzzleVelocity = 620;
        t.aaReloadTime = 1.98;
        t.aaBlastRadius = 30;
        t.aaDamage = 44;
      }
    }
  }

  // Apply configurable global weapon range & ballistic reach scaling from battle-config.json!
  const rangeScale = Math.max(0.5, battleCfg.simulation.weaponRangeScale ?? 1.0);
  if (Math.abs(rangeScale - 1.0) > 0.001) {
    const velScale = Math.sqrt(rangeScale);
    for (const t of cfg.turrets) {
      t.maxRange = Math.round(t.maxRange * rangeScale);
      if (t.shellType === 'TORP') {
        t.muzzleVelocity = t.muzzleVelocity * Math.pow(rangeScale, 0.35);
      } else {
        t.muzzleVelocity = t.muzzleVelocity * velScale;
        t.dragCoeff = t.dragCoeff / rangeScale;
      }
    }
    if (cfg.airWing) {
      cfg.airWing = {
        ...cfg.airWing,
        strikeRange: Math.round(cfg.airWing.strikeRange * rangeScale),
        planeSpeed: Math.round(cfg.airWing.planeSpeed * Math.pow(rangeScale, 0.35)),
        fighterSpeed: Math.round(cfg.airWing.fighterSpeed * Math.pow(rangeScale, 0.35)),
      };
    }
  }

  if (override) {
    applyShipCustomOverride(cfg, override);
  }

  return cfg;
}

/**
 * Applies per-ship pre-battle custom overrides AFTER global range/AA scaling,
 * so exact numbers entered by the user in the Ship Data Configurator take direct physical effect!
 */
export function applyShipCustomOverride(cfg: ShipConfig, ov: ShipCustomOverride): void {
  if (typeof ov.maxSpeedKnots === 'number' && Number.isFinite(ov.maxSpeedKnots) && ov.maxSpeedKnots > 0) {
    const ratio = ov.maxSpeedKnots / Math.max(1, cfg.maxSpeedKnots);
    cfg.maxSpeedKnots = ov.maxSpeedKnots;
    cfg.maxSpeedUnits = Math.max(5, cfg.maxSpeedUnits * ratio);
  }
  if (typeof ov.reserveBuoyancyM3 === 'number' && Number.isFinite(ov.reserveBuoyancyM3)) {
    cfg.reserveBuoyancyM3 = Math.max(150, Math.round(ov.reserveBuoyancyM3));
  }
  if (typeof ov.crewTotal === 'number' && Number.isFinite(ov.crewTotal)) {
    cfg.crewTotal = Math.max(10, Math.round(ov.crewTotal));
  }
  if (typeof ov.dcTeamCapacity === 'number' && Number.isFinite(ov.dcTeamCapacity)) {
    cfg.dcTeamCapacity = Math.max(1, Math.min(12, Math.round(ov.dcTeamCapacity)));
  }
  if (typeof ov.pumpRateM3PerSec === 'number' && Number.isFinite(ov.pumpRateM3PerSec)) {
    cfg.pumpRateM3PerSec = Math.max(2, ov.pumpRateM3PerSec);
  }
  if (typeof ov.beltMm === 'number' && Number.isFinite(ov.beltMm)) {
    const delta = ov.beltMm - cfg.armor.beltMm;
    cfg.armor.beltMm = Math.max(5, Math.round(ov.beltMm));
    cfg.armor.citadelBeltMm = Math.max(5, Math.round(cfg.armor.citadelBeltMm + delta));
  }
  if (typeof ov.deckMm === 'number' && Number.isFinite(ov.deckMm)) {
    cfg.armor.deckMm = Math.max(5, Math.round(ov.deckMm));
  }
  if (typeof ov.turretFaceMm === 'number' && Number.isFinite(ov.turretFaceMm)) {
    cfg.armor.turretFaceMm = Math.max(5, Math.round(ov.turretFaceMm));
  }

  const gunRangeMult =
    typeof ov.gunRangeMult === 'number' && Number.isFinite(ov.gunRangeMult)
      ? Math.max(0.4, Math.min(3.0, ov.gunRangeMult))
      : 1.0;
  const mainDmgMult =
    typeof ov.mainDamageMult === 'number' && Number.isFinite(ov.mainDamageMult)
      ? Math.max(0.2, Math.min(4.0, ov.mainDamageMult))
      : 1.0;
  const aaMult =
    typeof ov.aaEffectivenessMult === 'number' && Number.isFinite(ov.aaEffectivenessMult)
      ? Math.max(0.1, Math.min(4.0, ov.aaEffectivenessMult))
      : 1.0;

  for (const t of cfg.turrets) {
    if (t.category === 'main') {
      if (typeof ov.mainReloadTime === 'number' && Number.isFinite(ov.mainReloadTime)) {
        t.reloadTime = Math.max(1.0, ov.mainReloadTime);
      }
      if (typeof ov.mainPenetrationMm === 'number' && Number.isFinite(ov.mainPenetrationMm)) {
        t.penetrationMm = Math.max(10, Math.round(ov.mainPenetrationMm));
      }
      if (mainDmgMult !== 1.0) {
        t.damage = t.damage * mainDmgMult;
      }
    }
    if (gunRangeMult !== 1.0 && t.shellType !== 'TORP') {
      t.maxRange = Math.round(t.maxRange * gunRangeMult);
      t.muzzleVelocity = t.muzzleVelocity * Math.sqrt(gunRangeMult);
      t.dragCoeff = t.dragCoeff / gunRangeMult;
    }
    if (aaMult !== 1.0 && t.aaFuze) {
      if (t.aaReloadTime) t.aaReloadTime = Math.max(0.18, t.aaReloadTime / Math.sqrt(aaMult));
      if (t.aaDamage) t.aaDamage = t.aaDamage * Math.pow(aaMult, 0.45);
      if (t.aaDispersionMult) t.aaDispersionMult = Math.max(0.35, t.aaDispersionMult / Math.pow(aaMult, 0.35));
    }
  }

  if (cfg.airWing) {
    const aw = { ...cfg.airWing };

    // Apply concrete aircraft model swaps first (updates names, default ordnance stats & visual airframe style)
    if (ov.fighterModelId) {
      const m = getAircraftModel(ov.fighterModelId);
      aw.fighterModelId = m.id;
      aw.fighterName = m.nameCn;
      aw.fighterFirepower = m.firepower ?? aw.fighterFirepower;
      aw.airframeStyle = m.style;
      if (ov.fighterSpeed === undefined) {
        aw.fighterSpeed = Math.round(m.speed * 1.15);
      }
    }
    if (ov.diveBomberModelId) {
      const m = getAircraftModel(ov.diveBomberModelId);
      aw.diveBomberModelId = m.id;
      aw.diveBomberName = m.nameCn;
      if (ov.bombDamage === undefined && m.bombDamage) aw.bombDamage = m.bombDamage;
      if (m.bombPenetrationMm) aw.bombPenetrationMm = m.bombPenetrationMm;
    }
    if (ov.torpBomberModelId) {
      const m = getAircraftModel(ov.torpBomberModelId);
      aw.torpBomberModelId = m.id;
      aw.torpBomberName = m.nameCn;
      if (ov.torpDamage === undefined && m.torpDamage) aw.torpDamage = m.torpDamage;
    }

    // Separate per-model reserves (dive bomber, torpedo bomber, fighter)
    const defaultDive = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
    const defaultTorp = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - defaultDive);
    let diveCount = defaultDive;
    let torpCount = defaultTorp;

    if (typeof ov.diveBomberReserve === 'number' && Number.isFinite(ov.diveBomberReserve)) {
      diveCount = Math.max(0, Math.min(200, Math.round(ov.diveBomberReserve)));
    }
    if (typeof ov.torpBomberReserve === 'number' && Number.isFinite(ov.torpBomberReserve)) {
      torpCount = Math.max(0, Math.min(200, Math.round(ov.torpBomberReserve)));
    }
    // Legacy totalAircraft override fallback (only when separate dive/torp weren't explicitly provided)
    if (
      ov.diveBomberReserve === undefined &&
      ov.torpBomberReserve === undefined &&
      typeof ov.totalAircraft === 'number' &&
      Number.isFinite(ov.totalAircraft)
    ) {
      const tot = Math.max(0, Math.min(250, Math.round(ov.totalAircraft)));
      diveCount = Math.ceil(tot * 0.55);
      torpCount = Math.max(0, tot - diveCount);
    }
    aw.diveBomberReserve = diveCount;
    aw.torpBomberReserve = torpCount;
    aw.totalAircraft = diveCount + torpCount;

    if (typeof ov.fighterReserve === 'number' && Number.isFinite(ov.fighterReserve)) {
      aw.fighterReserve = Math.max(0, Math.min(180, Math.round(ov.fighterReserve)));
    }
    if (typeof ov.squadronSize === 'number' && Number.isFinite(ov.squadronSize)) {
      aw.squadronSize = Math.max(1, Math.min(16, Math.round(ov.squadronSize)));
    }
    if (typeof ov.launchCooldownSec === 'number' && Number.isFinite(ov.launchCooldownSec)) {
      aw.launchCooldownSec = Math.max(4, Math.min(90, ov.launchCooldownSec));
    }
    if (typeof ov.strikeRange === 'number' && Number.isFinite(ov.strikeRange)) {
      aw.strikeRange = Math.max(1200, Math.min(10000, Math.round(ov.strikeRange)));
    }
    if (typeof ov.planeSpeed === 'number' && Number.isFinite(ov.planeSpeed)) {
      aw.planeSpeed = Math.max(80, Math.min(450, Math.round(ov.planeSpeed)));
    }
    if (typeof ov.fighterSpeed === 'number' && Number.isFinite(ov.fighterSpeed)) {
      aw.fighterSpeed = Math.max(100, Math.min(520, Math.round(ov.fighterSpeed)));
    }
    if (typeof ov.bombDamage === 'number' && Number.isFinite(ov.bombDamage)) {
      aw.bombDamage = Math.max(0.1, Math.min(3.5, ov.bombDamage));
    }
    if (typeof ov.torpDamage === 'number' && Number.isFinite(ov.torpDamage)) {
      aw.torpDamage = Math.max(0.2, Math.min(5.0, ov.torpDamage));
    }
    cfg.airWing = aw;
  }
}
